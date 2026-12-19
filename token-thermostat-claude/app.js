import { snapshot, loadBenchmarks } from './data.js';
import { capabilityLadder, rank } from './rank.js';
import { renderCurve } from './curve.js';
import { buildMatrix } from './matrix.js';
import { activities, levels, estimateTask, searchActivities, suggestTasks } from './estimate.js';

const element = (id) => document.getElementById(id);
const setText = (id, text) => { element(id).textContent = text; };
const benchmarkNames = {
  score: { title: 'Artificial Analysis', units: 'AA points', heading: 'AA pts' },
  bl: { title: 'BenchLeader', units: 'BenchLeader points', heading: 'BL pts' },
};
const efforts = { low: 'Low', medium: 'Medium', high: 'High', xhigh: 'Extra high', max: 'Max' };
const stateLabels = { live: 'Live', saved: 'Saved', snapshot: 'Snapshot', partial: 'Partial' };
const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 20 });
const digits = new Intl.NumberFormat('en-US', { maximumFractionDigits: 20 });
const targetInput = element('target');
const slider = element('targetRange');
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
const svg = 'http://www.w3.org/2000/svg';

let rows = snapshot;
const snapshotDate = '2026-12-15';
let sourceStatus = { aa: { state: 'snapshot', date: snapshotDate }, bl: { state: 'snapshot', date: snapshotDate } };
let metric = 'score';
let difficulty = levels.find(({ level }) => level === 3);
let aaTarget = difficulty.target;
let blTarget = null;
let aaOrigin = 'Difficulty preset';
let appliedDescription = '';
let suggestions = [];
let highlightedSuggestion = -1;
let selectedCategory = '';
let compareAllSettings = false;
let matrixMode = 'cost';

const groupPriority = (group) => {
  if (/coding|software engineering|programming/i.test(group)) return 0;
  if (/human resources|people operations|\bhr\b/i.test(group)) return 1;
  if (/intuition|intuitive|judgment calls/i.test(group)) return 2;
  return 3;
};
const activityGroups = [...new Set(activities.map(({ group }) => group))].sort((a, b) =>
  groupPriority(a) - groupPriority(b) || a.localeCompare(b),
);
const levelsByNumber = new Map(levels.map((level) => [level.level, level]));
const activityByName = new Map(activities.map((activity) => [activity.name, activity]));

setText('browseCount', digits.format(activities.length));
setText('libraryCoverage', `${digits.format(activities.length)} tasks · ${digits.format(activityGroups.length)} categories`);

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
document.addEventListener('keydown', (event) => {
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
  button.addEventListener('pointerenter', (event) => {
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
  return metric === 'score' ? aaTarget : blTarget;
}

function formatEffort(row) {
  return efforts[row.effort] || row.effort;
}

function decimalPlaces(value) {
  const [coefficient, exponent = '0'] = String(value).split('e');
  return Math.max(0, (coefficient.split('.')[1] || '').length - Number(exponent));
}

function premiumText(row, best) {
  if (!row.inefficient) return currency.format(0);
  const precision = Math.max(decimalPlaces(row.cost), decimalPlaces(best.cost));
  const difference = Number(row.premium.toFixed(Math.min(precision, 100)));
  return '+' + currency.format(difference);
}

function svgNode(tag, attributes = {}) {
  const node = document.createElementNS(svg, tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  return node;
}

function dialPoint(value, radius) {
  const angle = (135 + value * 2.7) * Math.PI / 180;
  return { x: 180 + Math.cos(angle) * radius, y: 153 + Math.sin(angle) * radius };
}

function dialArc(start, end, radius) {
  const a = dialPoint(start, radius);
  const b = dialPoint(end, radius);
  return `M ${a.x} ${a.y} A ${radius} ${radius} 0 ${end - start > 200 / 3 ? 1 : 0} 1 ${b.x} ${b.y}`;
}

const spectrum = [
  [0, [79, 187, 188]],
  [42, [199, 221, 202]],
  [70, [243, 145, 32]],
  [100, [236, 70, 36]],
];

function spectrumColor(value) {
  const next = spectrum.findIndex(([position]) => position > value);
  const [start, from] = spectrum[next - 1];
  const [end, to] = spectrum[next];
  const progress = (value - start) / (end - start);
  return 'rgb(' + from.map((channel, i) => Math.round(channel + (to[i] - channel) * progress)).join(', ') + ')';
}

function buildDial() {
  const track = element('dialTrack');
  track.append(svgNode('path', { d: dialArc(0, 100, 112), fill: 'none', stroke: '#59615c', 'stroke-width': 13, 'stroke-linecap': 'round' }));
  for (let i = 0; i < 100; i++) {
    track.append(svgNode('path', {
      d: dialArc(i, Math.min(i + 1.24, 100), 112),
      fill: 'none', stroke: spectrumColor(i + .5), 'stroke-width': 7,
      'stroke-linecap': i === 0 || i === 99 ? 'round' : 'butt',
    }));
  }
  const ticks = element('dialTicks');
  for (let i = 0; i <= 100; i += 2.5) {
    const major = i % 25 === 0;
    const inner = dialPoint(i, 99);
    const outer = dialPoint(i, major ? 90 : 94);
    ticks.append(svgNode('line', {
      x1: inner.x, y1: inner.y, x2: outer.x, y2: outer.y, class: major ? 'dial-tick major' : 'dial-tick',
    }));
    if (major) {
      const point = dialPoint(i, 79);
      const label = svgNode('text', {
        x: point.x, y: point.y, 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 'dial-scale',
      });
      label.textContent = String(i);
      ticks.append(label);
    }
  }
  track.append(svgNode('path', { d: dialArc(0, 100, 86), fill: 'none', stroke: '#484f4b', 'stroke-width': 1 }));
}

function updateDial(value, preserveEntry) {
  const { title, units } = benchmarkNames[metric];
  setText('dialUnit', units);
  setText('targetLabel', 'Minimum ' + title + ' points');
  updateTargetOrigin();
  slider.setAttribute('aria-label', 'Adjust minimum ' + title + ' points');
  slider.setAttribute('aria-valuetext', value === null ? 'No target set' : digits.format(value) + ' ' + units);
  slider.value = value ?? 0;
  slider.style.setProperty('--position', (value ?? 0) + '%');
  slider.classList.toggle('empty', value === null);
  if (!preserveEntry) targetInput.value = value ?? '';
  element('dialPointer').toggleAttribute('hidden', value === null);
  if (value === null) return;
  const center = dialPoint(value, 112);
  for (const id of ['pointerDot', 'pointerHalo']) {
    element(id).setAttribute('cx', center.x);
    element(id).setAttribute('cy', center.y);
  }
  const inner = dialPoint(value, 120);
  const outer = dialPoint(value, 128);
  element('pointerNotch').setAttribute('d', `M ${inner.x} ${inner.y} L ${outer.x} ${outer.y}`);
}

function renderRecommendation(ladder, target, emptyMessage, emptyDetail) {
  const best = target === null ? null : ladder[0];
  const runnerUp = best ? ladder[1] : null;
  const { units } = benchmarkNames[metric];
  element('mainRecommendation').hidden = !best;
  element('recommendationState').hidden = Boolean(best);
  element('recommendationDetail').hidden = Boolean(best);
  element('runnerNumbers').hidden = !runnerUp;
  element('runnerEffort').hidden = !runnerUp;
  document.querySelector('.recommendation-panel').classList.toggle('is-empty', !best);
  setText('recommendationLabel', best ? 'Lowest cost that meets the target' : 'Model recommendation');
  if (best) {
    setText('bestName', best.name);
    setText('bestEffort', formatEffort(best));
    setText('bestPoints', digits.format(best.points) + ' ' + units);
    setText('bestCost', currency.format(best.cost));
  } else {
    setText('recommendationState', emptyMessage);
    setText('recommendationDetail', emptyDetail);
  }

  if (runnerUp) {
    setText('runnerName', runnerUp.name);
    setText('runnerEffort', formatEffort(runnerUp));
    setText('runnerSpec', digits.format(runnerUp.points) + ' ' + units);
    setText('runnerCost', currency.format(runnerUp.cost) + ' / task');
    setText('runnerPremium', premiumText(runnerUp, best) + ' premium');
  } else {
    setText('runnerName', best ? 'Highest available score' : '—');
    setText('runnerSpec', '');
  }

  const announcement = best
    ? `For ${digits.format(target)} ${units}, ${best.name} at ${formatEffort(best)} effort costs ${currency.format(best.cost)} per task.`
    : emptyMessage;
  if (element('recommendationAnnounce').textContent !== announcement) setText('recommendationAnnounce', announcement);
}

const pins = new Set();
const usage = new Map();
const panel = element('comparison');
const setting = row => row.name + ' · ' + formatEffort(row);
const money = value => currency.format(+value.toFixed(6));
let comparison;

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

function renderSpectrum(target, best) {
  const groups = [...new Set(rows.map(row => row.name))].map(name => ({
    name, rows: rows.filter(row => row.name === name).map(row => ({
      id: row.id, effort: row.effort, score: row[metric],
      selectable: Number.isFinite(row.cost) && row.cost > 0,
    })),
  }));
  const units = benchmarkNames[metric].units;
  globalThis.ThermostatSpectrum.render(element('claudeSpectrum'), {
    groups, target, max: 100, bestId: target === null ? null : best?.id,
    selectedIds: pins, units,
  });
  setText('spectrumMetric', benchmarkNames[metric].title + ' · Low to Max');
  setText('spectrumLegend', (target === null ? 'No target set.' : 'Reference line · ' + digits.format(target) + ' ' + units + ' minimum.') + ' Select a bar to compare settings.');
}

element('claudeSpectrum').addEventListener('click', event => {
  const button = event.target.closest('button[data-meter]');
  if (button && !button.disabled) togglePin(button.dataset.meter);
});

const matrixTable = element('matrixTable');
const matrixTarget = element('matrixTarget');
const modelIdentity = ['#e2dac2', '#4fbbbc', '#f39120', '#ff7950'];

function makeMatrixNode(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function syncMatrixPins() {
  for (const btn of matrixTable.querySelectorAll('[data-matrix-id]')) {
    const selected = pins.has(btn.dataset.matrixId);
    btn.setAttribute('aria-pressed', String(selected));
    btn.closest('.matrix-cell').dataset.selected = String(selected);
    btn.querySelector('.matrix-marker').textContent = selected ? '✓' :
      btn.closest('.matrix-cell').dataset.recommended === 'true' ? '★' : '';
  }
}

function renderMatrix() {
  const target = activeTarget();
  const best = target === null ? null : rank(rows, target, metric).best;
  const units = benchmarkNames[metric].units;
  const data = buildMatrix(rows, metric, target, best?.id, usage, matrixMode);
  element('matrixMetric').value = metric;
  if (document.activeElement !== matrixTarget) matrixTarget.value = target ?? '';
  for (const button of document.querySelectorAll('[data-matrix-mode]')) {
    button.setAttribute('aria-pressed', String(button.dataset.matrixMode === matrixMode));
  }
  setText('matrixSummary', best ? 'Recommended · ' + setting(best) + ' · ' + digits.format(best[metric]) + ' ' + units + ' · ' + currency.format(best.cost) + ' / benchmark task' :
    target === null ? 'No minimum selected · All measured configurations shown' : 'No setting qualifies at ' + digits.format(target) + ' ' + units);
  const head = makeMatrixNode('thead');
  const header = makeMatrixNode('tr');
  const effortHead = makeMatrixNode('th', 'Effort'); effortHead.scope = 'col'; header.append(effortHead);
  for (const [i, name] of data.models.entries()) {
    const th = makeMatrixNode('th'); th.scope = 'col';
    const dot = makeMatrixNode('i', undefined, 'matrix-model-dot');
    dot.style.setProperty('--identity', modelIdentity[i % modelIdentity.length]);
    dot.setAttribute('aria-hidden', 'true');
    th.append(dot, name); header.append(th);
  }
  head.append(header);
  const body = makeMatrixNode('tbody');
  for (const group of data.cells) {
    const tr = makeMatrixNode('tr');
    const th = makeMatrixNode('th', group.label); th.scope = 'row'; tr.append(th);
    for (const cell of group.cells) {
      const td = makeMatrixNode('td');
      const card = makeMatrixNode('div', undefined, 'matrix-cell');
      td.append(card); tr.append(td);
      if (cell.missing) {
        card.dataset.missing = 'true';
        card.textContent = 'Not available';
        continue;
      }
      if (cell.color !== null) card.dataset.color = cell.color;
      card.dataset.below = String(cell.below);
      card.dataset.recommended = String(cell.recommended);
      const btn = makeMatrixNode('button', undefined, 'matrix-select');
      btn.type = 'button'; btn.dataset.matrixId = cell.id;
      const resource = cell.value === null ? 'Not recorded' : matrixMode === 'cost' ? currency.format(cell.value) : digits.format(cell.value) + ' tokens';
      btn.setAttribute('aria-label', setting(cell) + ', ' + digits.format(cell.points) + ' ' + units + ', ' + resource +
        (cell.below ? ', below target' : cell.recommended ? ', recommended by cost' : '') + '. Select to compare.');
      const marker = makeMatrixNode('span', '', 'matrix-marker'); marker.setAttribute('aria-hidden', 'true');
      btn.append(marker, makeMatrixNode('strong', digits.format(cell.points)), makeMatrixNode('small', resource));
      card.append(btn);
      if (cell.alternative) {
        const link = makeMatrixNode('button', 'Use ' + cell.alternative.name.split(' ')[0] + ' · ' + formatEffort(cell.alternative), 'matrix-switch');
        link.type = 'button'; link.dataset.matrixSwitch = cell.alternative.id;
        link.setAttribute('aria-label', 'Compare cheaper equal-or-higher capability: ' + setting(cell.alternative));
        card.append(link);
      }
    }
    body.append(tr);
  }
  matrixTable.replaceChildren(head, body);
  setText('matrixNote', matrixMode === 'cost'
    ? 'Larger numbers are ' + units + '; smaller numbers are Artificial Analysis USD per benchmark task. Colors represent relative cost on a logarithmic scale. “Use” identifies a lower-cost setting with equal or higher capability. Select a cell to compare.'
    : 'Output tokens are your own measurements for this task, not estimates from the benchmark feed. Select a setting and enter the observed output tokens in the comparison panel. No value is invented for an unmeasured setting.');
  element('matrixRamp').hidden = matrixMode === 'tokens' && ![...usage.values()].some(n => n > 0);
  syncMatrixPins();
}

matrixTable.addEventListener('click', event => {
  const btn = event.target.closest('button[data-matrix-id],button[data-matrix-switch]');
  if (btn) togglePin(btn.dataset.matrixId || btn.dataset.matrixSwitch);
});
document.querySelectorAll('[data-matrix-mode]').forEach(btn => btn.addEventListener('click', () => {
  matrixMode = btn.dataset.matrixMode;
  renderMatrix();
}));
element('matrixMetric').addEventListener('change', event => {
  const radio = [...document.querySelectorAll('input[name="metric"]')].find(input => input.value === event.target.value);
  if (radio) { radio.checked = true; radio.dispatchEvent(new Event('change')); }
});
matrixTarget.addEventListener('change', () => {
  if (matrixTarget.validity.valid && !matrixTarget.validity.badInput) {
    applyManual(matrixTarget.value === '' ? null : matrixTarget.valueAsNumber, false);
  } else matrixTarget.value = activeTarget() ?? '';
});
element('matrixRefresh').addEventListener('click', () => { void reload('refresh'); });

function syncView() {
  const matrix = location.hash === '#matrix';
  element('guideView').hidden = matrix;
  element('matrixView').hidden = !matrix;
  for (const [id, active] of [['guideLink', !matrix], ['matrixLink', matrix]]) {
    if (active) element(id).setAttribute('aria-current', 'page');
    else element(id).removeAttribute('aria-current');
  }
  if (matrix) renderMatrix();
}
window.addEventListener('hashchange', syncView);

function drawComparison() {
  const { all, best, target, next } = comparison;
  for (const button of element('claudeSpectrum').querySelectorAll('[data-meter]')) {
    button.setAttribute('aria-pressed', String(pins.has(button.dataset.meter)));
  }
  for (const row of document.querySelectorAll('[data-pick]')) {
    row.querySelector('input').checked = pins.has(row.dataset.pick);
  }
  for (const button of document.querySelectorAll('.utility-levels button')) {
    button.classList.toggle('pinned', pins.has(button.dataset.id));
  }
  syncMatrixPins();
  panel.hidden = !pins.size;
  if (!pins.size) return;
  const base = best ?? all[0];
  const choices = [base, ...Array.from(pins, id => all.find(r => r.id === id)).filter(r => r.id !== base.id)];
  element('compareTitle').textContent = 'Compare · ' + pins.size + '/3 · ' + (target === null ? 'Full ladder' : target + ' pt target');
  const grid = element('compareGrid');
  grid.replaceChildren();
  const ceiling = Math.max(target || 0, ...all.map(r => r.points), 1);
  for (const row of choices) {
    const card = document.createElement('article');
    const gap = +(row.points - base.points).toFixed(2);
    const delta = +(row.cost - base.cost).toFixed(6);
    const better = all.find(r => r.cost < row.cost && r.points >= row.points);
    const advice = row === base
      ? !best ? 'Lowest cost. No setting meets this target.' : target === null ? 'Lowest cost' : 'Recommended · Lowest qualifying cost'
      : row.points < target ? digits.format(+(target - row.points).toFixed(2)) + ' pts short. Use only for a simpler task.'
      : better ? setting(better) + ' scores as well or better for less.'
      : gap <= 0 ? 'No capability gain.'
      : row.id === next?.id ? 'Next step if the task is harder than expected.'
      : 'Step up only if you need more than ' + Math.max(...all.filter(r => r.cost < row.cost).map(r => r.points), base.points) + ' pts.';
    card.innerHTML = '<strong></strong><div class="scale"><i></i></div><b></b><small></small><p></p><label>Output tokens <input type="number" min="1" step="1" placeholder="Measured"></label><output></output>';
    card.querySelector('strong').textContent = setting(row);
    card.querySelector('i').style.width = row.points / ceiling * 100 + '%';
    if (target !== null) card.querySelector('.scale').style.setProperty('--mark', target / ceiling * 100 + '%');
    card.querySelector('b').textContent = row.points + ' pts · ' + money(row.cost);
    card.querySelector('small').textContent = row === base ? 'Reference' : (gap > 0 ? '+' : '') + gap + (Math.abs(gap) === 1 ? ' pt · ' : ' pts · ') + (delta < 0 ? 'Save ' : '+') + money(Math.abs(delta)) + ' (' + Math.abs(delta / base.cost * 100).toFixed(1) + '%)';
    card.querySelector('p').textContent = advice;
    const input = card.querySelector('input');
    input.value = usage.get(row.id) ?? '';
    input.setAttribute('aria-label', setting(row) + ' measured output tokens');
    input.oninput = () => {
      if (Number.isSafeInteger(input.valueAsNumber) && input.valueAsNumber > 0) usage.set(row.id, input.valueAsNumber);
      else usage.delete(row.id);
      showUsage();
      if (matrixMode === 'tokens') renderMatrix();
    };
    if (pins.has(row.id)) {
      const remove = document.createElement('button');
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
      out.textContent = !i || !ref || !count ? '' : Math.abs(count-ref).toLocaleString() + ' tokens ' + (count < ref ? 'saved' : 'extra') + ' (' + Math.abs(100*(count-ref)/ref).toFixed(1) + '%)';
    });
  }
  showUsage();
}
element('clearCompare').onclick = () => { pins.clear(); usage.clear(); drawComparison(); renderMatrix(); };
new ResizeObserver(() => {
  document.body.style.paddingBottom = panel.offsetHeight + 'px';
  document.documentElement.style.scrollPaddingBottom = panel.offsetHeight + 'px';
}).observe(panel);

function renderRanking(result, ladder, target, emptyDetail) {
  const all = rank(rows, 0, metric).qualified;
  const base = result.best ?? all[0];
  const list = compareAllSettings ? all.map(row => ({ ...row, premium: row.cost - base.cost, inefficient: row.cost > base.cost })) : ladder;
  updateComparison(all, result.best, target, ladder[1]);
  const missingCount = result.missing.length;
  const stepCount = list.length;
  setText('pointsHead', benchmarkNames[metric].heading);
  const count = compareAllSettings
    ? stepCount + ' settings · Select up to 3'
    : stepCount + (stepCount === 1 ? ' step' : ' steps') + (target === null ? ' · Full ladder' : ' · Select up to 3');
  setText('rankingSummary', count + (missingCount ? ` · ${missingCount} missing a score or cost` : ''));
  setText('rankingView', compareAllSettings ? 'Show capability ladder' : 'Compare all settings');
  element('rankingView').hidden = all.length === 0;
  element('rankingTable').hidden = list.length === 0;
  element('emptyTable').hidden = list.length !== 0;
  setText('emptyTable', emptyDetail);
  const template = element('rankingRow');
  const maxPremium = list[list.length - 1]?.premium || 0;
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
    node.querySelector('.model-name').textContent = row.name;
    node.querySelector('.row-effort').textContent = formatEffort(row) + ' effort';
    node.querySelector('.points-col').textContent = digits.format(row.points);
    node.querySelector('.cost-col').textContent = currency.format(row.cost);
    node.querySelector('.row-premium').textContent = row.premium < 0 ? '−' + money(-row.premium) : premiumText(row, base);
    const relativePremium = maxPremium ? Math.max(0, row.premium) / maxPremium * 100 : 0;
    node.querySelector('.relative-bar').style.setProperty('--bar-width', relativePremium + '%');
    const label = row.points < target ? 'Below target' : row.id === result.best?.id ? (target === null ? 'Lowest cost' : 'Recommended')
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
  const highest = Math.max(...result.below.map((row) => row[metric]));
  return ['No qualifying setting', `Highest score with a cost: ${digits.format(highest)}. Split the task or lower the target.`];
}

function render({ preserveEntry = false } = {}) {
  const value = activeTarget();
  const result = rank(rows, value ?? 0, metric);
  const ladder = capabilityLadder(result);
  const [emptyMessage, emptyDetail] = value === null && result.best
    ? ['No target selected', 'Choose a target or explore the full capability ladder below.']
    : emptyResult(result);
  element('taskControls').hidden = metric === 'bl';
  for (const button of difficultyLevels.children) {
    button.setAttribute('aria-pressed', String(Number(button.dataset.level) === difficulty?.level));
  }
  setText('difficultyExample', difficulty?.examples.join(' · ') || 'Adjust the minimum on the dial or choose a level.');
  updateDial(value, preserveEntry);
  renderRecommendation(ladder, value, emptyMessage, emptyDetail);
  renderRanking(result, ladder, value, emptyDetail);
  renderSpectrum(value, result.best);
  renderMatrix();
  renderCurve(utility, rows, value, metric, togglePin, pins);
}

function showValidity(invalid) {
  targetInput.setAttribute('aria-invalid', String(invalid));
  element('targetError').hidden = !invalid;
}

function applyManual(value, preserveEntry) {
  if (metric === 'score') {
    aaTarget = value;
    difficulty = null;
    aaOrigin = 'Manual target';
    appliedDescription = '';
    setEstimateFeedback('');
  } else {
    blTarget = value;
  }
  showValidity(false);
  render({ preserveEntry });
}

function updateTargetOrigin() {
  const pending = appliedDescription && appliedDescription !== taskDescription.value.trim();
  setText('targetOrigin', activeTarget() === null ? 'No target' :
    metric === 'bl' ? 'Manual target' : pending ? 'Previous task estimate' : aaOrigin);
  element('clearTarget').hidden = activeTarget() === null;
}

function selectDifficulty(level, origin) {
  usage.clear();
  difficulty = level;
  aaTarget = level.target;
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
  highlightedSuggestion = index;
  for (const [position, option] of Array.from(taskSuggestions.children).entries()) {
    option.setAttribute('aria-selected', String(index === position));
  }
  if (index < 0) {
    taskDescription.removeAttribute('aria-activedescendant');
    return;
  }
  const option = taskSuggestions.children[index];
  taskDescription.setAttribute('aria-activedescendant', option.id);
  option.scrollIntoView({ block: 'nearest' });
}

function hideSuggestions() {
  highlightSuggestion(-1);
  taskSuggestions.hidden = true;
  taskDescription.setAttribute('aria-expanded', 'false');
}

function applyDescription(description) {
  hideSuggestions();
  const assessment = estimateTask(description);
  if (!assessment) {
    setEstimateFeedback('Enter a task description.', true);
    taskDescription.focus();
    return;
  }
  selectDifficulty(assessment, 'Task estimate');
  setEstimateFeedback('Estimated level ' + assessment.level + ' · ' + assessment.name);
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
  setEstimateFeedback('Level ' + level.level + ' · ' + level.name);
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
    option.addEventListener('pointerdown', (event) => event.preventDefault());
    option.addEventListener('click', () => applyCatalogTask(task));
    taskSuggestions.append(option);
  }
  taskSuggestions.hidden = false;
  taskDescription.setAttribute('aria-expanded', 'true');
}

function groupCount(matches) {
  const counts = new Map(activityGroups.map((group) => [group, 0]));
  for (const { group } of matches) counts.set(group, counts.get(group) + 1);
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
    applyCatalogTask(activity);
    taskPicker.close();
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
  for (const [key, label] of [['aa', 'Artificial Analysis'], ['bl', 'BenchLeader']]) {
    const source = sourceStatus[key];
    const state = stateLabels[source?.state];
    const date = new Date(source?.date + 'T00:00:00Z');
    const item = document.createElement('span');
    const dot = document.createElement('span');
    dot.setAttribute('aria-hidden', 'true');
    item.className = 'source-item ' + (state ? source.state : '');
    item.append(dot, label + ' · ' + (state || 'Unavailable') + (Number.isNaN(date.valueOf()) ? '' : ' · ' + dateFormat.format(date)));
    status.append(item);
  }
  setText('matrixSource', [...status.children].map(item => item.textContent).join('  ·  '));
}

async function reload(action) {
  const refresh = element('refresh');
  refresh.disabled = true;
  element('matrixRefresh').disabled = true;
  setText('refreshLabel', action === 'refresh' ? 'Refreshing…' : 'Checking…');
  try {
    const loaded = await loadBenchmarks(action);
    rows = loaded.rows;
    sourceStatus = { aa: loaded.aa, bl: loaded.bl };
    render({ preserveEntry: document.activeElement === targetInput });
    updateSourceStatus();
  } finally {
    refresh.disabled = false;
    element('matrixRefresh').disabled = false;
    setText('refreshLabel', 'Refresh data');
  }
}

document.querySelectorAll('input[name="metric"]').forEach((input) => input.addEventListener('change', () => {
  metric = input.value;
  showValidity(false);
  render();
}));

taskDescription.addEventListener('input', () => {
  setEstimateFeedback('');
  updateTargetOrigin();
  showSuggestions();
});
taskDescription.addEventListener('keydown', (event) => {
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
    const next = highlightedSuggestion < 0 && offset < 0 ? suggestions.length - 1 :
      (highlightedSuggestion + offset + suggestions.length) % suggestions.length;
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
taskPicker.addEventListener('close', () => browseTasks.focus({ preventScroll: true }));
taskPicker.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  event.preventDefault();
  taskPicker.close();
});
librarySearch.addEventListener('input', renderLibrary);
librarySearch.addEventListener('keydown', (event) => {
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
libraryCategories.addEventListener('keydown', (event) => moveWithin(event, [...libraryCategories.children], true));
libraryResults.addEventListener('keydown', (event) => moveWithin(event, [...libraryResults.querySelectorAll('button')]));
element('taskSearch').addEventListener('submit', (event) => {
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
    showValidity(false);
  } else if (targetInput.validity.valid && Number.isFinite(targetInput.valueAsNumber)) {
    applyManual(targetInput.valueAsNumber, true);
  } else {
    showValidity(true);
  }
});
targetInput.addEventListener('blur', () => {
  showValidity(false);
  updateDial(activeTarget(), false);
});
element('refresh').addEventListener('click', () => { void reload('refresh'); });
buildDial();
render();
syncView();
updateSourceStatus();
void reload('check');
