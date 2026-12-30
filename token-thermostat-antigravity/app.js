import { activities, levels, estimateTask, searchActivities, suggestTasks } from '/token-thermostat-claude/estimate.js';
import {
  snapshot,
  snapshotDate,
  snapshotVersion,
  effortNames,
  benchmarkMeasures,
  planScopes,
  modelCatalog,
  loadBenchmarks,
} from './data.js';
import { filterByScope, rank, capabilityLadder, discouragedSettings, orchestratorAdvice } from './rank.js';
import {
  drawRotaryDial,
  drawTradeoff,
  drawUsageGauges,
  drawOrchestratorCard,
  drawSpectrum,
  drawSpeedometer,
} from './gauges.js';
import { buildMatrix } from './matrix.js';
import { renderCurve } from './curve.js';
import { installPages } from './pages.js';

const element = id => document.getElementById(id);
const setText = (id, text) => { const el = element(id); if (el) el.textContent = text; };

const stateLabels = { live: 'Live', saved: 'Saved', snapshot: 'Snapshot', partial: 'Partial' };
const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 4 });
const digits = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

const targetInput = element('target');
const slider = element('targetRange');
const scopeSelect = element('planScope');
const metricSelect = element('benchmarkMetric');
const difficultyLevels = element('difficultyLevels');
const difficultyChoices = element('difficultyChoices');
const difficultyPreview = element('difficultyPreview');
const taskDescription = element('taskDescription');
const taskSuggestions = element('taskSuggestions');
const browseTasks = element('browseTasks');
const taskPicker = element('taskPicker');
const librarySearch = element('librarySearch');
const libraryCategory = element('libraryCategory');
const libraryCategories = element('libraryCategories');
const libraryResults = element('libraryResults');
const utility = element('utility');
const matrixTable = element('matrixTable');
const matrixTarget = element('matrixTarget');

let allRows = snapshot;
let planScope = 'pro';
let metric = 'score';
let sourceStatus = { aa: { state: 'snapshot', date: snapshotDate, version: snapshotVersion, notice: '' } };
let difficulty = levels.find(({ level }) => level === 3);
let band = globalThis.ThermoV2.profile('', 3);
let aaTarget = band.opt;
let pendingTimer;
let aaOrigin = 'Difficulty preset';
let appliedDescription = '';
let suggestions = [];
let highlightedSuggestion = -1;
let selectedCategory = '';
let compareAllSettings = false;
let matrixMode = 'cost';
let inspectedMatrixId = 'gemini-4-neon@high';

function activeRows() {
  return filterByScope(allRows, planScope);
}

const groupPriority = group => {
  if (/coding|software engineering|programming|ai/i.test(group)) return 0;
  if (/legal|research|judgment/i.test(group)) return 1;
  if (/human resources|people operations|\bhr\b/i.test(group)) return 2;
  return 3;
};
const activityGroups = [...new Set(activities.map(({ group }) => group))].sort((a, b) =>
  groupPriority(a) - groupPriority(b) || a.localeCompare(b),
);
const levelsByNumber = new Map(levels.map(level => [level.level, level]));
const activityByName = new Map(activities.map(activity => [activity.name, activity]));

setText('browseCount', digits.format(activities.length));
setText('libraryCoverage', `${digits.format(activities.length)} tasks · ${digits.format(activityGroups.length)} categories`);

// Safari progressive enhancement fallback for <dialog closedby="any">
if (taskPicker && !('closedBy' in HTMLDialogElement.prototype)) {
  const outside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressedOutside = false;
  taskPicker.addEventListener('pointerdown', e => { pressedOutside = outside(e, taskPicker); });
  taskPicker.addEventListener('pointerup', e => { if (pressedOutside && outside(e, taskPicker)) taskPicker.close(); });
}

function previewDifficulty(level) {
  difficultyPreview.textContent = level.examples.join(' · ');
  difficultyPreview.hidden = false;
}
function hideDifficultyPreview() {
  difficultyPreview.hidden = true;
}

difficultyChoices.addEventListener('pointerleave', () => {
  const focused = document.activeElement;
  if (focused?.matches('.difficulty-levels button:focus-visible')) {
    previewDifficulty(levelsByNumber.get(Number(focused.dataset.level)));
  } else {
    hideDifficultyPreview();
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') hideDifficultyPreview();
});

for (const level of levels) {
  const button = document.createElement('button');
  const number = document.createElement('span');
  button.type = 'button';
  button.dataset.level = level.level;
  button.setAttribute('aria-pressed', 'false');
  number.className = 'difficulty-number';
  number.textContent = level.level;
  button.append(number, ' ', level.name);
  const description = document.createElement('span');
  description.id = 'difficulty-description-' + level.level;
  description.hidden = true;
  description.textContent = level.examples.join('. ');
  difficultyChoices.append(description);
  button.setAttribute('aria-describedby', description.id);
  button.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') previewDifficulty(level);
  });
  button.addEventListener('focus', () => {
    if (button.matches(':focus-visible')) previewDifficulty(level);
  });
  button.addEventListener('blur', () => {
    if (!difficultyChoices.matches(':hover')) hideDifficultyPreview();
  });
  button.addEventListener('click', () => {
    hideSuggestions();
    setEstimateFeedback('');
    hideDifficultyPreview();
    selectDifficulty(level, 'Difficulty preset');
  });
  difficultyLevels.append(button);
}

function activeTarget() {
  return aaTarget;
}
function formatEffort(row) {
  return effortNames[row.effort] || row.effort;
}
const setting = row => `${row.name} · ${formatEffort(row)}`;
const money = value => currency.format(+value.toFixed(6));

function premiumText(row, best) {
  if (!row.inefficient) return currency.format(0);
  const difference = +(row.cost - best.cost).toFixed(4);
  return '+' + currency.format(difference);
}

function syncSliderVars(val) {
  const v = val ?? 0;
  slider.value = v;
  slider.style.setProperty('--position', v + '%');
  slider.style.setProperty('--attr-min', '0');
  slider.style.setProperty('--attr-max', '100');
  slider.style.setProperty('--control-value', String(v));
  slider.classList.toggle('empty', val === null);
}

function updateDialInputs(value, preserveEntry) {
  const { title, units, short } = benchmarkMeasures[metric];
  setText('dialUnit', short);
  setText('targetLabel', `Optimal ${title} points`);
  setText('metricCaption', `${title} · ${benchmarkMeasures[metric].description}`);
  updateTargetOrigin();
  slider.setAttribute('aria-label', `Adjust optimal ${title} points`);
  slider.setAttribute('aria-valuetext', value === null ? 'No target set' : `${digits.format(value)} ${units}`);
  syncSliderVars(value);
  if (!preserveEntry) targetInput.value = value ?? '';
}

function renderRecommendation(ladder, target, emptyMessage, emptyDetail) {
  const best = target === null ? null : ladder[0];
  const runnerUp = best ? ladder[1] : null;
  const { units, short } = benchmarkMeasures[metric];
  element('mainRecommendation').hidden = !best;
  element('recommendationState').hidden = Boolean(best);
  element('recommendationDetail').hidden = Boolean(best);
  element('runnerNumbers').hidden = !runnerUp;
  element('runnerEffort').hidden = !runnerUp;
  document.querySelector('.recommendation-panel').classList.toggle('is-empty', !best);
  setText('recommendationLabel', best ? 'Lowest cost in plan scope that meets the target' : 'Gemini model recommendation');

  if (best) {
    setText('bestName', best.name);
    setText('bestEffort', formatEffort(best));
    setText('bestPoints', `${digits.format(best.points)} ${short} · ${best.minutes} min (${best.tps} tok/s)`);
    setText('bestCost', currency.format(best.cost));
  } else {
    setText('recommendationState', emptyMessage);
    setText('recommendationDetail', emptyDetail);
  }

  if (runnerUp) {
    setText('runnerName', runnerUp.name);
    setText('runnerEffort', formatEffort(runnerUp));
    setText('runnerSpec', `${digits.format(runnerUp.points)} ${short} · ${runnerUp.minutes} min`);
    setText('runnerCost', currency.format(runnerUp.cost) + ' / task');
    setText('runnerPremium', premiumText(runnerUp, best) + ' premium');
  } else {
    setText('runnerName', best ? 'Highest score in plan scope' : '—');
    setText('runnerSpec', '');
  }

  const announcement = best
    ? `For ${digits.format(target)} ${units}, ${best.name} at ${formatEffort(best)} thinking costs ${currency.format(best.cost)} per benchmark task.`
    : emptyMessage;
  if (element('recommendationAnnounce').textContent !== announcement) {
    setText('recommendationAnnounce', announcement);
  }
}

const pins = new Set();
const usage = new Map();
const panel = element('comparison');
let comparison = { all: [], best: null, target: null, next: null };

function togglePin(id) {
  if (!comparison.all.some(row => row.id === id)) return;
  if (!pins.delete(id)) {
    if (pins.size === 3) {
      drawComparison();
      panel.open = true;
      element('compareTitle').textContent = '3 selected · Remove one to switch';
      return;
    }
    pins.add(id);
  }
  panel.open = true;
  drawComparison();
  const grid = element('compareGrid');
  if (pins.has(id)) grid.scrollLeft = comparison.best?.id === id ? 0 : grid.scrollWidth;
}

function updateComparison(all, best, target, next) {
  for (const id of pins) if (!all.some(row => row.id === id)) pins.delete(id);
  comparison = { all, best, target, next };
  drawComparison();
}

function renderSpectrumSection(target, best) {
  const rows = activeRows();
  const modelIds = [...new Set(rows.map(r => r.modelId))];
  const groups = modelIds.map(id => ({
    id,
    name: modelCatalog[id]?.name || id,
    color: modelCatalog[id]?.color || '#749bff',
    rows: rows.filter(r => r.modelId === id).map(r => ({
      id: r.id,
      effort: r.effort,
      score: r[metric],
      cost: r.cost,
    })),
  }));
  const efforts = planScope === 'api'
    ? ['minimal', 'low', 'medium', 'high', 'xhigh']
    : ['low', 'medium', 'high', 'xhigh'];
  const { title, short } = benchmarkMeasures[metric];
  drawSpectrum(element('geminiSpectrum'), {
    groups,
    efforts,
    target,
    max: 100,
    bestId: target === null ? null : best?.id,
    selectedIds: pins,
    units: short,
  });
  setText('spectrumMetric', `${title} · ${planScope === 'api' ? 'Minimal to Extra' : 'Low to Extra'}`);
  setText('spectrumLegend', (target === null ? 'No target set.' : `Reference line · ${digits.format(target)} ${short} minimum.`) + ' Select any bar to compare settings.');
}

element('geminiSpectrum').addEventListener('click', event => {
  const button = event.target.closest('button[data-meter]');
  if (button && !button.disabled) togglePin(button.dataset.meter);
});

function renderSkipList() {
  const rows = activeRows();
  const dominated = discouragedSettings(rows, metric);
  const container = element('skipList');
  const summary = element('skipSummary');
  const shortUnit = benchmarkMeasures[metric].short;
  summary.textContent = dominated.length
    ? `Settings to skip on ${benchmarkMeasures[metric].title} (${dominated.length} dominated)`
    : `All ${rows.length} settings in this view sit on the Pareto frontier`;
  if (!dominated.length) {
    container.innerHTML = '<p class="skip-empty">Every setting in this scope offers a distinct cost-for-capability step.</p>';
    return;
  }
  container.innerHTML = dominated.map(({ row, better, savedPct, gain }) => `
    <div class="skip-item">
      <div class="skip-left">
        <strong>${setting(row)}</strong>
        <span>${row[metric]} ${shortUnit} · ${currency.format(row.cost)} · ${row.minutes} min</span>
      </div>
      <div class="skip-right">
        <button type="button" class="skip-jump" data-pin="${better.id}">Use ${better.shortName} · ${formatEffort(better)}</button>
        <small>${savedPct}% cheaper (${currency.format(better.cost)})${gain > 0 ? ` · +${gain} ${shortUnit}` : ' · Same score'}</small>
      </div>
    </div>
  `).join('');
}

element('skipList').addEventListener('click', event => {
  const btn = event.target.closest('[data-pin]');
  if (btn) togglePin(btn.dataset.pin);
});

function makeMatrixNode(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function syncMatrixPins() {
  for (const btn of matrixTable.querySelectorAll('[data-matrix-id]')) {
    const id = btn.dataset.matrixId;
    const selected = pins.has(id);
    const inspected = id === inspectedMatrixId;
    btn.setAttribute('aria-pressed', String(selected));
    const cell = btn.closest('.matrix-cell');
    cell.dataset.selected = String(selected);
    cell.dataset.inspected = String(inspected);
    btn.querySelector('.matrix-marker').textContent = selected ? '✓' :
      cell.dataset.recommended === 'true' ? '★' : '';
  }
}

function renderMatrixInspector(rows, best) {
  const deck = element('matrixGauges');
  if (!deck) return;
  let current = rows.find(r => r.id === inspectedMatrixId) || best || rows[0];
  if (!current) {
    deck.replaceChildren();
    return;
  }
  inspectedMatrixId = current.id;
  const shortUnit = benchmarkMeasures[metric].short;
  const cheaperBetter = rows
    .filter(r => r.id !== current.id && r[metric] >= current[metric] && r.cost < current.cost)
    .sort((a, b) => a.cost - b.cost || b[metric] - a[metric])[0];
  const nextStronger = rows
    .filter(r => r[metric] > current[metric])
    .sort((a, b) => a.cost - b.cost || b[metric] - a[metric])[0];

  const maxCost = Math.max(12, ...rows.map(r => r.cost));
  const maxMinutes = Math.max(35, ...rows.map(r => r.minutes));
  const costSpeedo = drawSpeedometer(current.cost, maxCost, 'Cost / task gauge', currency.format(current.cost), `Scale $0–$${Math.ceil(maxCost)}`);
  const timeSpeedo = drawSpeedometer(current.minutes, maxMinutes, 'Runtime gauge', `${current.minutes} min`, `${current.tps} tok/s output`);

  let advisorHtml = '';
  if (cheaperBetter) {
    const savePct = Math.round((1 - cheaperBetter.cost / current.cost) * 100);
    const gain = +(cheaperBetter[metric] - current[metric]).toFixed(1);
    advisorHtml = `
      <span class="advisor-kicker advisor-warn">Efficiency switch available</span>
      <h3>Switch to ${setting(cheaperBetter)}</h3>
      <p class="advisor-lead"><strong>${savePct}% lower cost</strong> (${currency.format(cheaperBetter.cost)} vs. ${currency.format(current.cost)})${gain > 0 ? ` and <strong>+${gain} ${shortUnit}</strong>` : ` for the same ${current[metric]} ${shortUnit}`} · ${cheaperBetter.minutes} min (${cheaperBetter.tps} tok/s).</p>
      <div class="advisor-actions">
        <button type="button" class="action-btn" data-inspect="${cheaperBetter.id}">Inspect ${cheaperBetter.shortName} · ${formatEffort(cheaperBetter)}</button>
        <button type="button" class="action-btn secondary" data-compare-pair="${current.id}|${cheaperBetter.id}">Pin both to compare</button>
      </div>`;
  } else {
    advisorHtml = `
      <span class="advisor-kicker advisor-ok">Pareto-efficient setting</span>
      <h3>${setting(current)} · ${current[metric]} ${shortUnit}</h3>
      <p class="advisor-lead">${current.roleTag}. No lower-cost Gemini setting in this scope matches or beats ${current[metric]} ${shortUnit}.</p>
      ${nextStronger
        ? `<p class="advisor-sub">Next capability step: <strong>${setting(nextStronger)}</strong> (${nextStronger[metric]} ${shortUnit}, ${currency.format(nextStronger.cost)}, +${currency.format(nextStronger.cost - current.cost)}).</p>`
        : '<p class="advisor-sub">This setting achieves the highest score in the active scope.</p>'}
      <div class="advisor-actions">
        <button type="button" class="action-btn secondary" data-pin-one="${current.id}">${pins.has(current.id) ? 'Unpin from drawer' : 'Pin to compare drawer'}</button>
        ${nextStronger ? `<button type="button" class="action-btn" data-inspect="${nextStronger.id}">Inspect next step →</button>` : ''}
      </div>`;
  }

  deck.innerHTML = `
    <div class="speedo-pair">
      ${costSpeedo}
      ${timeSpeedo}
    </div>
    <div class="matrix-advisor">
      ${advisorHtml}
      <div class="domain-mini-bars" aria-label="Domain benchmark breakdown for ${setting(current)}">
        ${Object.entries(benchmarkMeasures).map(([k, m]) => `
          <div class="mini-domain ${k === metric ? 'is-active' : ''}">
            <span>${m.title.replace('AA ', '')}</span>
            <b>${current[k]}</b>
            <i aria-hidden="true"><span style="width:${current[k]}%"></span></i>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

element('matrixGauges').addEventListener('click', event => {
  const inspectBtn = event.target.closest('[data-inspect]');
  if (inspectBtn) {
    inspectedMatrixId = inspectBtn.dataset.inspect;
    renderMatrix();
    return;
  }
  const pairBtn = event.target.closest('[data-compare-pair]');
  if (pairBtn) {
    const [a, b] = pairBtn.dataset.comparePair.split('|');
    if (!pins.has(a)) togglePin(a);
    if (!pins.has(b)) togglePin(b);
    return;
  }
  const pinBtn = event.target.closest('[data-pin-one]');
  if (pinBtn) {
    togglePin(pinBtn.dataset.pinOne);
    renderMatrix();
  }
});

function renderMatrix() {
  const rows = activeRows();
  const target = activeTarget();
  const best = target === null ? null : rank(rows, target, metric).best;
  const { short, units } = benchmarkMeasures[metric];
  const data = buildMatrix(rows, metric, target, best?.id, usage, matrixMode, planScope);
  if (document.activeElement !== matrixTarget) matrixTarget.value = target ?? '';
  for (const button of document.querySelectorAll('[data-matrix-mode]')) {
    button.setAttribute('aria-pressed', String(button.dataset.matrixMode === matrixMode));
  }
  setText('matrixSummary', best
    ? `Recommended · ${setting(best)} · ${digits.format(best[metric])} ${short} · ${currency.format(best.cost)} / task · ${best.minutes} min`
    : target === null
      ? `No minimum selected · Showing all ${rows.length} configurations in ${planScopes[planScope].shortLabel}`
      : `No setting in ${planScopes[planScope].shortLabel} reaches ${digits.format(target)} ${short}`);

  renderMatrixInspector(rows, best);

  const head = makeMatrixNode('thead');
  const header = makeMatrixNode('tr');
  const effortHead = makeMatrixNode('th', 'Thinking');
  effortHead.scope = 'col';
  header.append(effortHead);
  for (const model of data.models) {
    const th = makeMatrixNode('th');
    th.scope = 'col';
    const dot = makeMatrixNode('i', undefined, 'matrix-model-dot');
    dot.style.setProperty('--identity', model.color);
    dot.setAttribute('aria-hidden', 'true');
    const rateHint = makeMatrixNode('small', model.outputRate ? `$${model.outputRate}/1M out` : '', 'matrix-rate-hint');
    th.append(dot, model.name, rateHint);
    header.append(th);
  }
  head.append(header);

  const body = makeMatrixNode('tbody');
  for (const group of data.cells) {
    const tr = makeMatrixNode('tr');
    const th = makeMatrixNode('th', group.label);
    th.scope = 'row';
    tr.append(th);
    for (const cell of group.cells) {
      const td = makeMatrixNode('td');
      const card = makeMatrixNode('div', undefined, 'matrix-cell');
      td.append(card);
      tr.append(td);
      if (cell.missing) {
        card.dataset.missing = 'true';
        card.textContent = 'Not offered';
        continue;
      }
      if (cell.color !== null) card.dataset.color = cell.color;
      card.dataset.below = String(cell.below);
      card.dataset.recommended = String(cell.recommended);
      const btn = makeMatrixNode('button', undefined, 'matrix-select');
      btn.type = 'button';
      btn.dataset.matrixId = cell.id;
      const resource = cell.value === null
        ? 'Not recorded'
        : matrixMode === 'cost'
          ? `${currency.format(cell.value)} · ${cell.minutes}m`
          : `${digits.format(cell.value)} tokens`;
      btn.setAttribute('aria-label', `${setting(cell)}, ${digits.format(cell.points)} ${units}, ${resource}${cell.below ? ', below target' : cell.recommended ? ', recommended by cost' : ''}. Inspect gauges and compare.`);
      const marker = makeMatrixNode('span', '', 'matrix-marker');
      marker.setAttribute('aria-hidden', 'true');
      btn.append(marker, makeMatrixNode('strong', digits.format(cell.points)), makeMatrixNode('small', resource));
      card.append(btn);
      if (cell.alternative) {
        const link = makeMatrixNode('button', `Use ${cell.alternative.shortName} · ${formatEffort(cell.alternative)}`, 'matrix-switch');
        link.type = 'button';
        link.dataset.matrixSwitch = cell.alternative.id;
        link.setAttribute('aria-label', `Switch to lower-cost equal-or-higher setting: ${setting(cell.alternative)}`);
        card.append(link);
      }
    }
    body.append(tr);
  }
  matrixTable.replaceChildren(head, body);
  setText('matrixNote', matrixMode === 'cost'
    ? `Larger numbers are ${short}; smaller numbers show Artificial Analysis USD and minutes per benchmark task. Click any cell to load its dual speedometer gauges above and pin it for comparison. “Use” jumps to a lower-cost setting with equal or higher capability.`
    : 'Observed output tokens come from your own Antigravity / Gemini API measurements entered in the comparison drawer—no unmeasured token count is invented.');
  element('matrixRamp').hidden = matrixMode === 'tokens' && ![...usage.values()].some(n => n > 0);
  syncMatrixPins();
}

matrixTable.addEventListener('click', event => {
  const btn = event.target.closest('button[data-matrix-id],button[data-matrix-switch]');
  if (!btn) return;
  const id = btn.dataset.matrixId || btn.dataset.matrixSwitch;
  inspectedMatrixId = id;
  if (btn.dataset.matrixId) togglePin(id);
  renderMatrix();
});
document.querySelectorAll('[data-matrix-mode]').forEach(btn => btn.addEventListener('click', () => {
  matrixMode = btn.dataset.matrixMode;
  renderMatrix();
}));
matrixTarget.addEventListener('change', () => {
  if (matrixTarget.validity.valid && !matrixTarget.validity.badInput) {
    applyManual(matrixTarget.value === '' ? null : matrixTarget.valueAsNumber, false);
  } else {
    matrixTarget.value = activeTarget() ?? '';
  }
});

function syncView() {
  const route = location.hash.slice(1).split('-')[0];
  const extra = ['tasks', 'compare', 'sources'].includes(route);
  const active = extra || route === 'matrix' ? route : 'guide';
  element('guideView').hidden = active !== 'guide';
  element('matrixView').hidden = active !== 'matrix';
  element('cxRoot').hidden = !extra;
  for (const id of ['guide', 'matrix', 'tasks', 'compare', 'sources']) {
    const a = element(id + 'Link');
    if (id === active) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  if (active === 'matrix') renderMatrix();
  if (extra) updatePages();
}
window.addEventListener('hashchange', syncView);

function drawComparison() {
  const { all, best, target, next } = comparison;
  const spectrum = element('geminiSpectrum');
  if (spectrum) {
    for (const button of spectrum.querySelectorAll('[data-meter]')) {
      button.setAttribute('aria-pressed', String(pins.has(button.dataset.meter)));
    }
  }
  for (const row of document.querySelectorAll('[data-pick]')) {
    const input = row.querySelector('input');
    if (input) input.checked = pins.has(row.dataset.pick);
  }
  for (const button of document.querySelectorAll('.utility-levels button')) {
    button.classList.toggle('pinned', pins.has(button.dataset.id));
  }
  syncMatrixPins();
  panel.hidden = !pins.size;
  if (!pins.size || !all.length) return;

  const shortUnit = benchmarkMeasures[metric].short;
  const base = best ?? all[0];
  const choices = [base, ...Array.from(pins, id => all.find(r => r.id === id)).filter(r => r && r.id !== base.id)];
  element('compareTitle').textContent = `Compare · ${pins.size}/3 · ${target === null ? 'Full ladder' : `${target} ${shortUnit} target`}`;
  const grid = element('compareGrid');
  grid.replaceChildren();
  const ceiling = Math.max(target || 0, ...all.map(r => r.points), 1);

  for (const row of choices) {
    const card = document.createElement('article');
    const gap = +(row.points - base.points).toFixed(2);
    const delta = +(row.cost - base.cost).toFixed(6);
    const better = all.find(r => r.cost < row.cost && r.points >= row.points);
    const advice = row === base
      ? (!best ? 'Lowest cost. No setting meets this target.' : target === null ? 'Lowest cost' : 'Recommended · Lowest qualifying cost')
      : (target !== null && row.points < target) ? `${digits.format(+(target - row.points).toFixed(2))} ${shortUnit} short. Use only for simpler work.`
      : better ? `${setting(better)} scores at least as high for less.`
      : gap <= 0 ? 'No capability gain on this benchmark.'
      : row.id === next?.id ? 'Next capability step if the task proves harder.'
      : `Step up only if you need > ${Math.max(...all.filter(r => r.cost < row.cost).map(r => r.points), base.points)} ${shortUnit}.`;

    card.innerHTML = '<strong></strong><div class="scale"><i></i></div><b></b><small></small><p></p><label>Output tokens <input type="number" min="1" step="1" placeholder="Measured"></label><output></output>';
    card.querySelector('strong').textContent = setting(row);
    card.querySelector('i').style.width = (row.points / ceiling * 100) + '%';
    if (target !== null) card.querySelector('.scale').style.setProperty('--mark', (target / ceiling * 100) + '%');
    card.querySelector('b').textContent = `${row.points} ${shortUnit} · ${money(row.cost)} · ${row.minutes}m`;
    card.querySelector('small').textContent = row === base
      ? 'Reference'
      : `${gap > 0 ? '+' : ''}${gap} ${shortUnit} · ${delta < 0 ? 'Save ' : '+'}${money(Math.abs(delta))} (${Math.abs(delta / base.cost * 100).toFixed(1)}%)`;
    card.querySelector('p').textContent = advice;
    const input = card.querySelector('input');
    input.value = usage.get(row.id) ?? '';
    input.setAttribute('aria-label', `${setting(row)} measured output tokens`);
    input.oninput = () => {
      if (Number.isSafeInteger(input.valueAsNumber) && input.valueAsNumber > 0) usage.set(row.id, input.valueAsNumber);
      else usage.delete(row.id);
      showUsage();
      if (matrixMode === 'tokens') renderMatrix();
    };
    if (pins.has(row.id)) {
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = '×';
      remove.setAttribute('aria-label', 'Remove ' + setting(row));
      remove.onclick = () => togglePin(row.id);
      card.append(remove);
    }
    grid.append(card);
  }
  function showUsage() {
    const ref = usage.get(base.id);
    grid.querySelectorAll('output').forEach((out, i) => {
      const count = usage.get(choices[i].id);
      out.textContent = !i || !ref || !count
        ? ''
        : `${Math.abs(count - ref).toLocaleString()} tokens ${count < ref ? 'saved' : 'extra'} (${Math.abs(100 * (count - ref) / ref).toFixed(1)}%)`;
    });
  }
  showUsage();
}

element('clearCompare').onclick = () => {
  pins.clear();
  usage.clear();
  drawComparison();
  renderMatrix();
};
new ResizeObserver(() => {
  document.body.style.paddingBottom = panel.offsetHeight + 'px';
  document.documentElement.style.scrollPaddingBottom = panel.offsetHeight + 'px';
}).observe(panel);

function renderRanking(result, ladder, target, emptyDetail) {
  const rows = activeRows();
  const all = rank(rows, 0, metric).qualified;
  const base = result.best ?? all[0];
  const list = compareAllSettings
    ? all.map(row => ({ ...row, premium: row.cost - base.cost, inefficient: row.cost > base.cost }))
    : ladder;
  updateComparison(all, result.best, target, ladder[1]);
  const missingCount = result.missing.length;
  const stepCount = list.length;
  setText('pointsHead', benchmarkMeasures[metric].short);
  const count = compareAllSettings
    ? `${stepCount} settings in ${planScopes[planScope].shortLabel} · Select up to 3`
    : `${stepCount} efficient ${stepCount === 1 ? 'step' : 'steps'} · Select up to 3`;
  setText('rankingSummary', count + (missingCount ? ` · ${missingCount} missing data` : ''));
  setText('rankingView', compareAllSettings ? 'Show efficient ladder' : `Compare all ${all.length} settings`);
  element('rankingView').hidden = all.length === 0;
  element('rankingTable').hidden = list.length === 0;
  element('emptyTable').hidden = list.length !== 0;
  setText('emptyTable', emptyDetail);

  const template = element('rankingRow');
  const maxPremium = Math.max(0, ...list.map(r => r.premium || 0));
  const fragment = document.createDocumentFragment();

  for (const [index, row] of list.entries()) {
    const node = template.content.firstElementChild.cloneNode(true);
    node.classList.toggle('is-best', row.id === result.best?.id);
    node.classList.toggle('is-runner', index === 1 && !compareAllSettings);
    node.classList.toggle('is-inefficient', row.inefficient);
    node.dataset.pick = row.id;

    const check = document.createElement('input');
    check.type = 'checkbox';
    check.checked = pins.has(row.id);
    check.setAttribute('aria-label', 'Compare ' + setting(row));
    node.querySelector('.rank-col').append(check);
    node.onclick = () => togglePin(row.id);

    const dot = node.querySelector('.model-dot');
    dot.style.setProperty('--identity', modelCatalog[row.modelId]?.color || '#749bff');
    node.querySelector('.model-name').textContent = row.name;
    node.querySelector('.row-effort').textContent = `${formatEffort(row)} thinking · ${row.roleTag}`;
    node.querySelector('.points-col').textContent = digits.format(row.points);
    node.querySelector('.time-col').textContent = `${row.minutes}m · ${row.tps} t/s`;
    node.querySelector('.cost-col').textContent = currency.format(row.cost);
    node.querySelector('.row-premium').textContent = row.premium < 0 ? '−' + money(-row.premium) : premiumText(row, base);
    const relativePremium = maxPremium ? Math.max(0, row.premium) / maxPremium * 100 : 0;
    node.querySelector('.relative-bar').style.setProperty('--bar-width', relativePremium + '%');

    const label = (target !== null && row.points < target) ? 'Below target'
      : row.id === result.best?.id ? (target === null ? 'Lowest cost' : 'Recommended')
      : compareAllSettings ? ''
      : index === 1 ? 'Next step'
      : index === list.length - 1 ? 'Highest score' : '';
    const tag = node.querySelector('.row-tag');
    tag.textContent = label;
    tag.hidden = !label;
    fragment.append(node);
  }
  element('rankingRows').replaceChildren(fragment);
}

function emptyResult(result) {
  if (result.best) return ['', ''];
  if (!result.below.length) return ['No benchmark data', 'No setting currently has both a score and a cost for this index.'];
  const highest = Math.max(...result.below.map(row => row.points));
  const shortUnit = benchmarkMeasures[metric].short;
  const scopeHint = planScope === 'starter'
    ? ' Switch Plan scope to Paid Pro / Ultra / Team to unlock Gemini Neon (up to 59 AA / 68 Ops), or decompose the task with /plan.'
    : ' Use Antigravity Orchestrator (Neon Extra planner + Helium High executor) with /plan to split the work into verifiable stages.';
  return ['Above single-pass ceiling', `Highest in ${planScopes[planScope].shortLabel}: ${digits.format(highest)} ${shortUnit}.${scopeHint}`];
}

function render({ preserveEntry = false } = {}) {
  const rows = activeRows();
  const value = activeTarget();
  const result = rank(rows, value ?? 0, metric);
  const ladder = capabilityLadder(result);
  const [emptyMessage, emptyDetail] = value === null && result.best
    ? ['No target selected', 'Choose a difficulty preset, describe a task, or explore the full Gemini capability ladder below.']
    : emptyResult(result);

  for (const button of difficultyLevels.children) {
    button.setAttribute('aria-pressed', String(Number(button.dataset.level) === difficulty?.level));
  }
  setText('difficultyExample', difficulty?.examples.join(' · ') || 'Adjust the optimal target on the dial or choose a difficulty preset.');
  setText('scopeNote', planScopes[planScope].note);

  drawRotaryDial(element('rangeInfo'), band, value === null ? null : result.best, rows, metric);
  const bounds = drawTradeoff(element('efficiencyCompare'), band, value === null ? null : result.best, rows, metric);
  drawUsageGauges(element('usageGauges'), value === null ? ladder[0] : result.best, value, rows, metric, planScope);
  drawOrchestratorCard(element('orchestratorCard'), orchestratorAdvice(value, value === null ? ladder[0] : result.best, rows, metric, planScope));

  element('runner').hidden = Boolean(ladder[1] && bounds.high && ladder[1].id === bounds.high.id);
  updateDialInputs(value, preserveEntry);
  renderRecommendation(ladder, value, emptyMessage, emptyDetail);
  renderSpectrumSection(value, result.best);
  renderSkipList();
  renderRanking(result, ladder, value, emptyDetail);
  renderMatrix();
  renderCurve(utility, rows, value, metric, togglePin, pins, band, planScope);
}

function showValidity(invalid) {
  targetInput.setAttribute('aria-invalid', String(invalid));
  element('targetError').hidden = !invalid;
}

function applyManual(value, preserveEntry) {
  clearTimeout(pendingTimer);
  hideSuggestions();
  taskDescription.value = '';
  band = value === null ? null : globalThis.ThermoV2.profile('', 3, value);
  aaTarget = value;
  difficulty = null;
  aaOrigin = 'Manual target';
  appliedDescription = '';
  setEstimateFeedback('');
  showValidity(false);
  render({ preserveEntry });
}

function updateTargetOrigin() {
  const pending = taskDescription.value.trim() !== appliedDescription;
  setText('targetOrigin', activeTarget() === null ? 'No target' : pending ? 'Updating estimate · previous shown' : aaOrigin);
  element('clearTarget').hidden = activeTarget() === null;
}

function selectDifficulty(level, origin) {
  usage.clear();
  difficulty = level;
  clearTimeout(pendingTimer);
  if (origin === 'Difficulty preset') taskDescription.value = '';
  band = globalThis.ThermoV2.profile(taskDescription.value, level.level);
  if (origin === 'Task estimate') difficulty = levelsByNumber.get(band.level ?? level.level) || level;
  aaTarget = band.opt;
  aaOrigin = origin;
  appliedDescription = origin === 'Difficulty preset' ? '' : taskDescription.value.trim();
  showValidity(false);
  render();
}

function setEstimateFeedback(message, invalid = false) {
  taskDescription.setAttribute('aria-invalid', String(invalid));
  setText('estimateFeedback', message);
}

function highlightSuggestion(index) {
  highlightedSuggestion = index < 0 || !taskSuggestions.children[index] ? -1 : index;
  for (const [position, option] of Array.from(taskSuggestions.children).entries()) {
    option.setAttribute('aria-selected', String(highlightedSuggestion === position));
  }
  if (highlightedSuggestion < 0) {
    taskDescription.removeAttribute('aria-activedescendant');
    return;
  }
  const option = taskSuggestions.children[highlightedSuggestion];
  taskDescription.setAttribute('aria-activedescendant', option.id);
  option.scrollIntoView({ block: 'nearest' });
}

function hideSuggestions() {
  highlightSuggestion(-1);
  taskSuggestions.hidden = true;
  taskDescription.setAttribute('aria-expanded', 'false');
}

function assessmentFeedback() {
  const confidence = band?.confidence ?? (/broad estimate|unknown|add details/i.test(band?.reason || '') ? 'low' : 'provisional');
  return `Estimated level ${difficulty.level} · ${difficulty.name}. ` +
    (/low|unknown/i.test(confidence) ? 'Low confidence; clarify the action, scope or stakes. ' : 'Provisional estimate. ') +
    (band?.reason || 'No specific activity matched.');
}

function applyDescription(description, hide = true) {
  if (hide) hideSuggestions();
  if (!description) {
    selectDifficulty(levels[2], 'Difficulty preset');
    setEstimateFeedback('Description cleared; choose a level or describe a task.');
    return;
  }
  const assessment = estimateTask(description);
  if (!assessment) {
    selectDifficulty(levels[2], 'Difficulty preset');
    setEstimateFeedback('Enter a task description.', true);
    return;
  }
  selectDifficulty(assessment, 'Task estimate');
  setEstimateFeedback(assessmentFeedback());
}

function applyCatalogTask(task) {
  taskDescription.value = task.name;
  const activity = levelsByNumber.has(task.level) ? task : activityByName.get(task.name);
  const level = levelsByNumber.get(activity?.level);
  if (!level) {
    applyDescription(task.name);
    return;
  }
  hideSuggestions();
  selectDifficulty(level, 'Catalog task');
  setEstimateFeedback(`Manually selected activity · Level ${level.level} · ${level.name}`);
}

function showSuggestions() {
  suggestions = suggestTasks(taskDescription.value.trim());
  taskSuggestions.replaceChildren();
  hideSuggestions();
  if (!suggestions.length) return;
  for (const task of suggestions) {
    const option = document.createElement('li');
    option.id = 'task-suggestion-' + task.id;
    option.setAttribute('role', 'option');
    option.setAttribute('aria-selected', 'false');
    option.textContent = task.name;
    option.addEventListener('pointerdown', event => event.preventDefault());
    option.addEventListener('click', () => applyCatalogTask(task));
    taskSuggestions.append(option);
  }
  taskSuggestions.hidden = false;
  taskDescription.setAttribute('aria-expanded', 'true');
}

function groupCount(matches) {
  const counts = new Map(activityGroups.map(group => [group, 0]));
  for (const { group } of matches) counts.set(group, (counts.get(group) || 0) + 1);
  return counts;
}

function selectLibraryCategory(category, focusCategory = false) {
  selectedCategory = category;
  renderLibrary();
  if (focusCategory) libraryCategories.querySelector('[aria-pressed="true"]')?.focus();
}

function renderCategoryFilters(counts, allCount) {
  const buttons = document.createDocumentFragment();
  const options = document.createDocumentFragment();
  for (const category of ['', ...activityGroups]) {
    const count = category ? counts.get(category) : allCount;
    const title = category || 'All categories';
    const number = document.createElement('span');
    number.textContent = digits.format(count);
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.category = category;
    button.tabIndex = category === selectedCategory ? 0 : -1;
    button.setAttribute('aria-pressed', String(category === selectedCategory));
    button.append(document.createTextNode(title), number);
    button.addEventListener('click', () => selectLibraryCategory(category, true));
    buttons.append(button);
    options.append(new Option(`${title} (${digits.format(count)})`, category));
  }
  libraryCategories.replaceChildren(buttons);
  libraryCategory.replaceChildren(options);
  libraryCategory.value = selectedCategory;
}

function buildActivityRow(activity, first, showCategory = false) {
  const level = levelsByNumber.get(activity.level);
  const button = document.createElement('button');
  const label = document.createElement('span');
  const name = document.createElement('span');
  const badge = document.createElement('span');
  button.type = 'button';
  button.dataset.activityId = activity.id;
  button.tabIndex = first ? 0 : -1;
  name.className = 'activity-title';
  name.textContent = activity.name;
  label.append(name);
  if (showCategory) {
    const category = document.createElement('span');
    category.className = 'activity-category';
    category.textContent = activity.group;
    label.append(category);
  }
  badge.className = 'activity-level';
  badge.textContent = `Level ${level.level} · ${level.name}`;
  button.append(label, badge);
  button.addEventListener('click', () => {
    taskPicker.close();
    applyCatalogTask(activity);
  });
  return button;
}

function renderLibrary() {
  const query = librarySearch.value.trim();
  const matches = searchActivities(query);
  const counts = groupCount(matches);
  const total = selectedCategory ? counts.get(selectedCategory) : matches.length;
  const fragment = document.createDocumentFragment();
  let first = true;
  renderCategoryFilters(counts, matches.length);
  setText('libraryGroupHeading', selectedCategory || 'All tasks');
  setText('librarySummary', `${digits.format(total)} ${total === 1 ? 'task' : 'tasks'}`);

  if (query || selectedCategory) {
    const matchingRows = selectedCategory ? matches.filter(({ group }) => group === selectedCategory) : matches;
    for (const activity of matchingRows) {
      fragment.append(buildActivityRow(activity, first, !selectedCategory));
      first = false;
    }
  } else {
    for (const category of activityGroups) {
      const section = document.createElement('section');
      const heading = document.createElement('h4');
      const count = document.createElement('span');
      count.textContent = counts.get(category);
      heading.append(document.createTextNode(category), count);
      section.append(heading);
      for (const activity of matches.filter(({ group }) => group === category)) {
        section.append(buildActivityRow(activity, first));
        first = false;
      }
      fragment.append(section);
    }
  }
  if (!total) {
    const empty = document.createElement('p');
    empty.className = 'library-empty';
    empty.textContent = 'No matching tasks. Try a different keyword or choose another category.';
    fragment.append(empty);
  }
  libraryResults.replaceChildren(fragment);
  libraryResults.scrollTop = 0;
}

function moveWithin(event, buttons, activate = false) {
  const current = buttons.indexOf(event.target.closest('button'));
  if (current < 0) return;
  const last = buttons.length - 1;
  const positions = {
    ArrowDown: Math.min(last, current + 1),
    ArrowUp: Math.max(0, current - 1),
    Home: 0,
    End: last,
  };
  const index = positions[event.key];
  if (index === undefined) return;
  event.preventDefault();
  if (activate) {
    buttons[index].click();
  } else {
    buttons[current].tabIndex = -1;
    buttons[index].tabIndex = 0;
    buttons[index].focus();
  }
}

function updateSourceStatus() {
  const status = element('sourceStatus');
  status.replaceChildren();
  const source = sourceStatus.aa;
  const state = stateLabels[source?.state] || 'Snapshot';
  const date = new Date((source?.date || snapshotDate) + 'T00:00:00Z');
  const item = document.createElement('span');
  const dot = document.createElement('span');
  dot.setAttribute('aria-hidden', 'true');
  item.className = 'source-item ' + (source?.state || 'snapshot');
  item.append(
    dot,
    `Artificial Analysis v${source?.version || snapshotVersion} · ${state}` +
      (Number.isNaN(date.valueOf()) ? '' : ' · ' + dateFormat.format(date)) +
      ` · ${activeRows().length} Gemini settings`
  );
  status.append(item);
}

async function reload(action) {
  const refresh = element('refresh');
  refresh.disabled = true;
  refresh.setAttribute('aria-busy', 'true');
  setText('refreshLabel', action === 'refresh' ? 'Refreshing…' : 'Checking…');
  try {
    const loaded = await loadBenchmarks(action);
    allRows = loaded.rows;
    sourceStatus = { aa: loaded.aa };
    render({ preserveEntry: document.activeElement === targetInput });
    updateSourceStatus();
    if (!element('cxRoot').hidden) updatePages();
  } finally {
    refresh.disabled = false;
    refresh.setAttribute('aria-busy', 'false');
    setText('refreshLabel', 'Refresh');
  }
}

scopeSelect.addEventListener('change', () => {
  planScope = scopeSelect.value;
  render();
  updateSourceStatus();
  if (!element('cxRoot').hidden) updatePages();
});
metricSelect.addEventListener('change', () => {
  metric = metricSelect.value;
  render();
  if (!element('cxRoot').hidden) updatePages();
});

function queueTaskEstimate(event) {
  clearTimeout(pendingTimer);
  hideSuggestions();
  if (event?.isComposing) return;
  const query = taskDescription.value.trim();
  if (!query) {
    applyDescription('');
    return;
  }
  setEstimateFeedback('Updating estimate… Previous recommendation shown.');
  updateTargetOrigin();
  pendingTimer = setTimeout(() => {
    applyDescription(query, false);
    if (document.activeElement === taskDescription) showSuggestions();
  }, 120);
}
taskDescription.addEventListener('input', queueTaskEstimate);
taskDescription.addEventListener('compositionend', queueTaskEstimate);
taskDescription.addEventListener('keydown', event => {
  if (event.isComposing) return;
  if (event.key === 'Enter' && highlightedSuggestion >= 0 && !taskSuggestions.hidden) {
    event.preventDefault();
    applyCatalogTask(suggestions[highlightedSuggestion]);
  } else if (event.key === 'Escape' && !taskSuggestions.hidden) {
    event.preventDefault();
    hideSuggestions();
  } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    if (taskSuggestions.hidden) showSuggestions();
    if (!suggestions.length) return;
    event.preventDefault();
    const offset = event.key === 'ArrowDown' ? 1 : -1;
    const next = highlightedSuggestion < 0 && offset < 0
      ? suggestions.length - 1
      : (highlightedSuggestion + offset + suggestions.length) % suggestions.length;
    highlightSuggestion(next);
  }
});
taskDescription.addEventListener('blur', hideSuggestions);

browseTasks.addEventListener('click', () => {
  hideSuggestions();
  renderLibrary();
  taskPicker.showModal();
  if (window.matchMedia('(pointer: fine)').matches) librarySearch.focus();
});
element('closeTaskPicker').addEventListener('click', () => taskPicker.close());
librarySearch.addEventListener('input', renderLibrary);
librarySearch.addEventListener('keydown', event => {
  if (event.key !== 'ArrowDown' && event.key !== 'Enter') return;
  const firstResult = libraryResults.querySelector('button');
  if (firstResult) {
    event.preventDefault();
    const previous = libraryResults.querySelector('[tabindex="0"]');
    if (previous) previous.tabIndex = -1;
    firstResult.tabIndex = 0;
    firstResult.focus();
  }
});
libraryCategory.addEventListener('change', () => selectLibraryCategory(libraryCategory.value));
libraryCategories.addEventListener('keydown', event => moveWithin(event, [...libraryCategories.children], true));
libraryResults.addEventListener('keydown', event => moveWithin(event, [...libraryResults.querySelectorAll('button')]));
element('taskSearch').addEventListener('submit', event => {
  event.preventDefault();
  applyDescription(taskDescription.value.trim());
});

element('clearTarget').addEventListener('click', () => {
  compareAllSettings = false;
  applyManual(null, false);
  targetInput.focus({ preventScroll: true });
});
element('rankingView').addEventListener('click', () => {
  compareAllSettings = !compareAllSettings;
  render();
});
slider.addEventListener('input', () => applyManual(slider.valueAsNumber, false));
targetInput.addEventListener('input', () => {
  if (targetInput.value === '' && !targetInput.validity.badInput) {
    applyManual(null, true);
  } else if (targetInput.validity.valid && Number.isFinite(targetInput.valueAsNumber)) {
    applyManual(targetInput.valueAsNumber, true);
  } else {
    showValidity(true);
  }
});
targetInput.addEventListener('blur', () => {
  showValidity(false);
  updateDialInputs(activeTarget(), false);
});
element('refresh').addEventListener('click', () => { void reload('refresh'); });

const updatePages = installPages(() => activeRows(), () => metric, () => reload('refresh'), () => element('sourceStatus').textContent);
render();
syncView();
updateSourceStatus();
void reload('check');
