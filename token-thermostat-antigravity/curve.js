import { rank } from './rank.js';
import { effortNames, benchmarkMeasures, modelCatalog, unavailableModels } from './data.js';

function rangeLayer(band, left, right, y, colors) {
  if (!band || right <= left) return '';
  const top = y(band.max), bottom = y(band.min);
  const edge = (v, color, dash) => `<path d="M${left} ${v}H${right}" style="stroke:${color};stroke-width:1.4;stroke-dasharray:${dash};fill:none"/>`;
  return `<g class="aa-range" pointer-events="none"><rect x="${left}" y="${top}" width="${right - left}" height="${Math.max(0, bottom - top)}" style="fill:${colors[1]};fill-opacity:.09;stroke:none"/>${edge(bottom, colors[0], '3 4')}${edge(top, colors[2], '9 4')}</g>`;
}

function rangeCaption(b, shortUnit) {
  return `Min ${b.min} · Optimal ${b.opt} · Max ${b.max}${b.open ? '+' : ''} ${shortUnit}`;
}

const views = new WeakMap();
const compareCost = (a, b) => a.cost - b.cost;
const validTarget = target => Number.isFinite(target) && target >= 0;
const digits = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
const formatTarget = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 17 });
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 4 });
const fmt = value => digits.format(value);
const cost = value => value < 0.0001 || value >= 10000 ? '$' + value.toExponential(2) : money.format(value);
const label = row => `${row.name} · ${effortNames[row.effort] ?? row.effort}`;
const modelId = row => row.modelId || row.id.split('@')[0];
const escape = value => String(value).replace(/[&<>"']/g, ch => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[ch]);

function observations(rows, target, metric) {
  const result = rank(rows, target, metric);
  return {
    best: result.best,
    points: [...result.qualified, ...result.below].sort(compareCost),
  };
}

function steps(points, target) {
  const frontier = [];
  for (const row of points) {
    const available = Math.min(row.points, target);
    const previous = frontier.at(-1);
    if (!previous || available > previous.points) {
      if (previous?.cost === row.cost) previous.points = available;
      else frontier.push({ cost: row.cost, points: available });
    }
    if (available === target) break;
  }
  return frontier;
}

function pointStatus(row, best, target) {
  if (row.id === best?.id) return 'First to qualify';
  if (validTarget(target)) return row.points >= target ? 'Qualifies' : 'Below target';
  return '';
}

function describe(row, metric) {
  const title = benchmarkMeasures[metric]?.title || 'AA Intelligence';
  return `${label(row)}, ${title} ${fmt(row.points)} points, ${cost(row.cost)} per task, ${row.minutes} min`;
}

function budgetTicks(points, count) {
  const first = points[0].cost;
  const last = points.at(-1).cost;
  const rounded = [];
  for (let power = Math.floor(Math.log10(first)); power <= Math.floor(Math.log10(last)); power++) {
    for (const unit of [1, 2, 5]) {
      const tick = unit * 10 ** power;
      if (tick >= first && tick <= last) rounded.push(tick);
    }
  }
  if (first === last) return [first];
  if (rounded.length < 2) return [first, last];
  if (rounded.length <= count) return rounded;
  return Array.from({ length: count }, (_, i) => rounded[Math.round(i * (rounded.length - 1) / (count - 1))]);
}

function activeEffortEntries(scope) {
  const entries = [
    ['low', 'Low'],
    ['medium', 'Medium'],
    ['high', 'High'],
    ['xhigh', 'Extra'],
  ];
  return scope === 'api' ? [['minimal', 'Minimal'], ...entries] : entries;
}

function plot(view) {
  const { points, frontier, target, best, metric, models, expanded, scope } = view;
  const svg = view.el('plot');
  const width = svg.clientWidth;
  if (!width || !points.length) {
    svg.replaceChildren();
    paintSelection(view);
    return;
  }

  const compact = width < 540;
  const height = expanded ? (compact ? 260 : 322) : (compact ? 216 : 268);
  const left = compact ? 38 : 50;
  const right = width - (expanded ? (compact ? 82 : 118) : 14);
  const top = expanded ? 58 : 16;
  const bottom = height - 42;
  const logMin = Math.log(points[0].cost);
  const logMax = Math.log(Math.max(points[0].cost * 1.1, points.at(-1).cost));
  const pad = Math.max((logMax - logMin) * 0.05, 0.09);
  const x = value => left + (right - left) * ((Math.log(value) - logMin + pad) / (logMax - logMin + 2 * pad));

  const plottedValues = expanded || !validTarget(target) ? points.map(row => row.points) : points.map(row => Math.min(row.points, target));
  if (validTarget(target)) plottedValues.push(target);
  if (view.band) plottedValues.push(view.band.min, view.band.max);
  const low = Math.max(0, Math.floor((Math.min(...plottedValues) - 3) / 5) * 5);
  const high = Math.max(low + 10, Math.ceil((Math.max(...plottedValues) + 3) / 5) * 5);
  const y = value => bottom - (bottom - top) * ((value - low) / (high - low));
  const text = (u, v, value, anchor = 'start') => `<text x="${u}" y="${v}" text-anchor="${anchor}">${value}</text>`;
  const measure = benchmarkMeasures[metric] || benchmarkMeasures.score;

  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.setAttribute('height', height);
  svg.setAttribute('aria-label', `${measure.title} points by cost per task${view.band ? ', ' + rangeCaption(view.band, measure.short) : ''}${expanded ? ', with raw Gemini model lines' : ''}`);

  const scale = [low, (high + low) / 2, high];
  const guides = scale.map(n => `<path class="utility-gridline" d="M${left} ${y(n)}H${right}"/>${text(left - 7, y(n) + 4, fmt(n), 'end')}`).join('');
  const prices = budgetTicks(points, compact ? 3 : 7);
  const priceLabels = [...new Set(prices.map(cost))];
  const priceTicks = prices.map((price, i) => {
    const marks = `<path class="utility-gridline" d="M${x(price)} ${bottom}v4"/>`;
    const alignment = prices.length === 1 ? 'middle' : i === 0 ? 'start' : i === prices.length - 1 ? 'end' : 'middle';
    return marks + (priceLabels.length === prices.length || i === 0 ? text(x(price), bottom + 19, cost(price), alignment) : '');
  }).join('');

  const goldLine = best ? `<path class="utility-winner-guide" d="M${x(best.cost)} ${y(expanded ? best.points : target)}V${bottom}"/>` : '';
  const targetLine = validTarget(target) ? `<path class="utility-target" d="M${left} ${y(target)}H${right}"/>` : '';
  const path = frontier.reduce((result, pt, i) => result + (i ? `H${x(pt.cost)}V${y(pt.points)}` : `M${x(pt.cost)} ${y(pt.points)}`), '') + `H${right}`;
  const shade = `${path}V${bottom}H${x(frontier[0].cost)}Z`;

  const traceModels = Array.from(models.entries(), ([key, group]) => {
    const trace = group.levels
      .map(row => points.find(pt => pt.id === row.id))
      .filter(Boolean)
      .sort(compareCost);
    return { key, group, trace };
  }).filter(m => m.trace.length);

  const traces = expanded ? traceModels.map(({ key, group, trace }) => {
    const tracePath = trace.map((row, i) => `${i ? 'L' : 'M'}${x(row.cost)} ${y(row.points)}`).join('');
    return `<path class="utility-raw" data-trace="${escape(key)}" stroke="${group.color}" d="${tracePath}"/>`;
  }).join('') : '';

  const effortCols = activeEffortEntries(scope);
  const leaders = expanded ? effortCols.map(([effort, name], i) => {
    const group = models.get(view.model);
    if (!group) return '';
    const row = points.find(item => item.effort === effort && modelId(item) === view.model);
    if (!row) return '';
    const labelLeft = compact ? 2 : left;
    const labelRight = compact ? width - 2 : right;
    const slot = (labelRight - labelLeft) / effortCols.length;
    const start = labelLeft + slot * (i + 0.5);
    const endpoint = y(row.points) - 7;
    return `<g class="utility-leader" data-id="${escape(row.id)}" tabindex="0" role="button" aria-label="${escape(describe(row, metric))}" style="--utility-model:${group.color}">
      <path d="M${start} 34L${x(row.cost)} 46V${endpoint}"/>
      <rect x="${start - slot / 2 + 1}" y="2" width="${slot - 2}" height="31" rx="7"/>
      <text x="${start}" y="22" text-anchor="middle">${name}</text>
    </g>`;
  }).join('') : '';

  const endLabels = expanded ? traceModels
    .map(({ key, group, trace }) => ({ key, group, anchor: trace.at(-1) }))
    .sort((a, b) => b.anchor.points - a.anchor.points) : [];
  for (const [i, entry] of endLabels.entries()) {
    entry.labelY = Math.max(y(entry.anchor.points), (endLabels[i - 1]?.labelY ?? top - 16) + 16);
  }
  for (let i = endLabels.length - 1; i >= 0; i--) {
    endLabels[i].labelY = Math.min(endLabels[i].labelY, (endLabels[i + 1]?.labelY ?? bottom + 16) - 16);
  }
  const tags = endLabels.map(({ key, group, anchor, labelY }) =>
    `<g class="utility-endname" tabindex="0" role="button" data-model="${escape(key)}" aria-label="Inspect ${escape(group.name)}" style="--utility-model:${group.color}">
      <path d="M${x(anchor.cost) + 6} ${y(anchor.points)}L${right + 5} ${labelY}"/>
      <rect x="${right + 5}" y="${labelY - 8}" width="${Math.max(0, width - right - 5)}" height="16" fill="transparent"/>
      <text x="${right + 9}" y="${labelY + 4}">${escape(group.shortName)}</text>
    </g>`).join('');

  const dots = [...points].sort((a, b) => Number(a.id === best?.id) - Number(b.id === best?.id)).map(row => {
    const color = models.get(modelId(row))?.color || '#749bff';
    const displayed = expanded || !validTarget(target) ? row.points : Math.min(row.points, target);
    return `<g class="utility-dot${row.id === best?.id ? ' utility-winner' : ''}" role="button" tabindex="0" data-id="${escape(row.id)}" aria-label="${escape(describe(row, metric))}" transform="translate(${x(row.cost)} ${y(displayed)})">
      <circle r="11" fill="transparent"/><circle class="utility-ring" r="8"/><circle class="utility-mark" r="4.5" fill="${color}"/>
    </g>`;
  }).join('');

  const plateauMark = best && expanded && best.points > target ? `<circle class="utility-cap-mark" cx="${x(best.cost)}" cy="${y(target)}" r="4.8"/>` : '';
  const efficient = steps(points, Infinity).map((step, i) => `${i ? 'L' : 'M'}${x(step.cost)} ${y(step.points)}`).join('');
  const utilityPath = expanded
    ? `<path class="utility-step utility-efficient" d="${efficient}"/>`
    : `<path class="utility-area" d="${shade}"/><path class="utility-step" d="${path}"/>`;

  svg.innerHTML = `${rangeLayer(view.band, left, right, y, ['#749bff', '#5fd4c4', '#ff7a66'])}${guides}${priceTicks}${text((left + right) / 2, height - 4, 'USD / benchmark task · log scale', 'middle')}
    ${targetLine}${goldLine}${traces}${utilityPath}${leaders}${plateauMark}${dots}${tags}`;

  for (const dot of svg.querySelectorAll('[data-id]')) {
    dot.onpointerenter = () => paintSelection(view, dot.dataset.id);
    dot.onpointerleave = () => paintSelection(view);
    dot.onfocus = () => paintSelection(view, dot.dataset.id);
    dot.onblur = () => paintSelection(view);
    dot.onclick = () => pick(view, dot.dataset.id);
    dot.onkeydown = event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      pick(view, dot.dataset.id);
    };
  }
  for (const tag of svg.querySelectorAll('[data-model]')) {
    const changeModel = () => {
      selectModel(view, tag.dataset.model);
      Array.from(svg.querySelectorAll('[data-model]')).find(node => node.dataset.model === tag.dataset.model)?.focus({ preventScroll: true });
    };
    tag.onclick = changeModel;
    tag.onkeydown = event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      changeModel();
    };
  }
  paintSelection(view);
}

function paintSelection(view, preview = view.selected) {
  const row = view.rows.find(setting => setting.id === preview);
  const shortUnit = benchmarkMeasures[view.metric]?.short || 'AA pts';
  const score = Number.isFinite(row?.[view.metric]) && row[view.metric] >= 0 ? `${fmt(row[view.metric])} ${shortUnit}` : 'Score unavailable';
  const price = Number.isFinite(row?.cost) && row.cost > 0 ? `${cost(row.cost)} /\u00a0task` : 'Cost unavailable';
  const speed = row ? ` · ${row.minutes} min (${row.tps} tok/s)` : '';
  view.el('inspection').textContent = row ? `${label(row)} · ${score} · ${price}${speed}` : 'Select a point to inspect its score, cost, and speed.';
  for (const node of view.el('plot').querySelectorAll('[data-id]')) {
    node.dataset.active = String(node.dataset.id === preview);
    node.setAttribute('aria-pressed', String(node.dataset.id === view.selected));
  }
  for (const node of view.el('plot').querySelectorAll('[data-trace]')) {
    node.dataset.focus = String(node.dataset.trace === view.model);
  }
  for (const button of view.el('levels').querySelectorAll('button')) {
    button.classList.toggle('pinned', Boolean(view.pins?.has(button.dataset.id)));
    button.setAttribute('aria-pressed', String(button.dataset.id === view.selected));
  }
}

function pick(view, id) {
  select(view, id);
  view.compare?.(id);
}

function select(view, id) {
  const row = view.rows.find(setting => setting.id === id);
  if (!row) return;
  view.pinned = view.selected = id;
  if (view.model !== modelId(row)) {
    const origin = view.el('plot').contains(document.activeElement);
    view.model = modelId(row);
    showLevels(view);
    plot(view);
    if (origin) Array.from(view.el('plot').querySelectorAll('.utility-dot')).find(node => node.dataset.id === id)?.focus({ preventScroll: true });
  }
  paintSelection(view);
}

function selectModel(view, key) {
  const group = view.models.get(key);
  if (!group?.levels.length) return;
  const initial = group.levels.find(row => row.id === view.best?.id) ?? group.levels[0];
  select(view, initial.id);
}

function showLevels(view) {
  const model = view.models.get(view.model);
  const modelButtons = [...view.models].map(([id, group]) =>
    `<button type="button" data-model="${escape(id)}" aria-pressed="${id === view.model}" style="--utility-model:${group.color}">${escape(group.name)}</button>`);
  for (const unavail of unavailableModels) {
    if (!view.models.has(unavail.id)) {
      modelButtons.push(`<button type="button" class="utility-model-unavailable" style="--utility-model:${unavail.color}" title="${escape(unavail.reason)}" disabled>${escape(unavail.name)} <span>· Enterprise / No AA data</span></button>`);
    }
  }
  view.el('models').innerHTML = modelButtons.join('');
  const effortCols = activeEffortEntries(view.scope);
  view.el('levels').style.setProperty('--level-cols', String(effortCols.length));
  view.el('levels').innerHTML = effortCols.map(([effort, title]) => {
    const row = model?.levels.find(item => item.effort === effort);
    const observation = row && view.points.find(pt => pt.id === row.id);
    const status = observation ? pointStatus(observation, view.best, view.target) : 'Not offered';
    const score = observation ? `${fmt(observation.points)} pts` : '—';
    const price = row && Number.isFinite(row.cost) && row.cost > 0 ? cost(row.cost) : '—';
    return `<button type="button" data-id="${escape(row?.id ?? '')}" ${row ? '' : 'disabled'} aria-pressed="${Boolean(row && row.id === view.selected)}">
      <span>${title}</span><strong>${score}</strong><span>${price}</span>${status ? `<small>${status}</small>` : ''}
    </button>`;
  }).join('');

  view.el('models').onclick = event => {
    const key = event.target.closest('button')?.dataset.model;
    if (!key) return;
    selectModel(view, key);
    Array.from(view.el('models').querySelectorAll('button')).find(button => button.dataset.model === key)?.focus({ preventScroll: true });
  };
  view.el('levels').onclick = event => {
    const id = event.target.closest('button')?.dataset.id;
    if (id) pick(view, id);
  };
}

function createView(container) {
  container.setAttribute('aria-labelledby', 'utility-heading');
  container.innerHTML = `<div class="utility-header">
    <div><h2 id="utility-heading">Diminishing returns</h2><p data-utility="summary"></p></div>
    <button class="utility-toggle" data-utility="toggle" type="button" aria-controls="utility-plot">Show capped utility</button>
  </div>
  <div class="utility-key"><span data-utility="line-key"></span><span data-utility="target-key" class="utility-target-key"></span><span data-utility="raw-key" class="utility-raw-key">Raw scores by thinking level</span></div>
  <svg id="utility-plot" data-utility="plot" class="utility-plot" role="group" width="100%" height="0"></svg>
  <p class="utility-inspection" data-utility="inspection" role="status"></p>
  <div class="utility-models">
    <div class="utility-model-tabs" data-utility="models" role="group" aria-label="Inspect a Gemini model"></div>
    <small>Select up to three settings to compare side by side</small>
    <div class="utility-levels" data-utility="levels" role="group" aria-label="Inspect a thinking level"></div>
  </div>`;
  const nodes = new Map(Array.from(container.querySelectorAll('[data-utility]'), node => [node.dataset.utility, node]));
  const view = { el: key => nodes.get(key), expanded: true, pinned: null };
  const observer = new ResizeObserver(entries => {
    const width = entries[0].contentRect.width;
    if (view.width === width) return;
    view.width = width;
    plot(view);
  });
  observer.observe(view.el('plot'));
  view.el('toggle').onclick = () => {
    view.expanded = !view.expanded;
    view.el('toggle').textContent = view.expanded ? 'Show capped utility' : 'Show model lines';
    updateLegend(view);
    plot(view);
  };
  return view;
}

function updateLegend(view) {
  view.el('raw-key').hidden = !view.expanded;
  view.el('line-key').classList.toggle('utility-efficient-key', view.expanded);
  view.el('line-key').textContent = view.expanded ? 'Efficient Pareto path'
    : validTarget(view.target) ? 'Useful score, capped at target' : 'Best available score';
}

export function renderCurve(container, rows, target, metric = 'score', compare, pins, band = null, scope = 'pro') {
  if (!container) return;
  const view = views.get(container) ?? createView(container);
  views.set(container, view);
  const capped = validTarget(target);
  const { best, points } = observations(rows, capped ? target : 0, metric);
  const models = new Map();
  for (const row of rows) {
    const key = modelId(row);
    if (!models.has(key)) {
      const meta = modelCatalog[key];
      models.set(key, {
        name: row.name,
        shortName: row.shortName || meta?.shortName || row.name,
        levels: [],
        color: meta?.color ?? '#749bff',
      });
    }
    models.get(key).levels.push(row);
  }
  const highest = points.reduce((bestSoFar, row) => !bestSoFar || row.points > bestSoFar.points ? row : bestSoFar, null);
  const selected = rows.find(row => row.id === view.pinned) ?? best ?? highest ?? rows[0];
  Object.assign(view, {
    band: capped ? band : null,
    compare,
    pins,
    rows,
    target,
    metric,
    scope,
    best: capped ? best : null,
    points,
    models,
    selected: selected?.id,
    model: selected && modelId(selected),
    frontier: steps(points, capped ? target : Infinity),
  });
  const shortUnit = benchmarkMeasures[metric]?.short || 'AA pts';
  const summary = !points.length ? 'No settings in this plan filter have both a score and a cost.'
    : !capped ? 'Set a minimum score to see where extra thinking tokens stop adding useful capability.'
    : best ? ''
    : `No setting in the active plan filter reaches ${formatTarget.format(target)} ${shortUnit}. Highest available: ${fmt(highest.points)} ${shortUnit}.`;
  view.el('summary').textContent = summary;
  view.el('summary').hidden = !summary;
  view.el('plot').hidden = !points.length;
  view.el('target-key').hidden = !capped;
  view.el('target-key').textContent = view.band ? rangeCaption(view.band, shortUnit) : capped ? `${formatTarget.format(target)} ${shortUnit} target` : '';
  updateLegend(view);
  view.el('toggle').disabled = !models.size;
  showLevels(view);
  plot(view);
}
