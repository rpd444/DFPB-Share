import { effortNames, benchmarkMeasures, modelCatalog } from './data.js';

const escape = value => String(value).replace(/[&<>"']/g, ch => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[ch]);

const number = value => String(Math.round(value * 10) / 10);
const shortModel = row => row ? (row.shortName || row.name.replace(/^Gemini(?:\s+4)?\s+/, '')) : 'No match';
const effortLabel = row => row ? (effortNames[row.effort] || row.effort) : '';
const fmtUsd = x => '$' + Number(x).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: x < 0.05 ? 4 : 2 });

// --- 1. Rotary Thermostat Target Dial (supports Minimal..Extra & all 5 AA domain metrics) ---
const dialAngle = 38.4;
function point(r, degrees) {
  const a = degrees * Math.PI / 180;
  return (200 + r * Math.sin(a)).toFixed(2) + ' ' + (254 - r * Math.cos(a)).toFixed(2);
}
function arc(r, a, width) {
  return 'M' + point(r, a - width) + ' A' + r + ' ' + r + ' 0 0 1 ' + point(r, a + width);
}
function svgText(y, value, size, color, a = 0, weight = 700) {
  return `<text transform="rotate(${a} 200 254)" x="200" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}">${escape(value)}</text>`;
}
function mark(a, y, length, width, color, opacity) {
  return `<path transform="rotate(${a} 200 254)" d="M200 ${y}v${length}" stroke="${color}" stroke-width="${width}" opacity="${opacity}" stroke-linecap="round"/>`;
}

let dialScale = '';
const stops = [[95, 212, 196], [116, 155, 255], [134, 226, 176], [247, 185, 85], [255, 122, 102]];
for (let i = -29; i <= 29; i++) {
  const pos = Math.min(4, Math.max(0, 2 + i / 8)), j = Math.min(3, Math.floor(pos));
  const rgb = stops[j].map((v, k) => Math.round(v + (stops[j + 1][k] - v) * (pos - j)));
  dialScale += mark(i * dialAngle / 16, 91, 7, 4.6, `rgb(${rgb.join(',')})`, Math.min(1, (30 - Math.abs(i)) / 14));
}
let dialTicks = '';
for (let i = -35; i <= 35; i++) {
  const color = i === -10 ? 'var(--minAA)' : i === 10 ? 'var(--maxAA)' : 'var(--dialInk)';
  dialTicks += mark(i * dialAngle / 10, 128, i % 5 ? 4 : 8, Math.abs(i) === 10 ? 2 : i % 5 ? 0.8 : 1.5, color, Math.abs(i) === 10 ? 1 : i % 5 ? 0.26 : 0.63);
}

function dialSide(direction, value, row) {
  const a = direction * dialAngle;
  const color = direction < 0 ? 'var(--minAA)' : 'var(--maxAA)';
  const label = direction < 0 ? 'MINIMUM' : 'MAXIMUM';
  const mName = shortModel(row);
  function curve(r, title, size, fill, weight = 700) {
    const id = 'ag-aa-' + label + r;
    return `<defs><path id="${id}" d="${arc(r, a, 36)}"/></defs>
      <text font-size="${size}" font-weight="${weight}" fill="${fill}"><textPath href="#${id}" startOffset="50%">${escape(title)}</textPath></text>`;
  }
  return curve(202, label, 11, color)
    + svgText(81, value, value.length > 3 ? 22 : 28, color, a)
    + curve(104, label, 10.5, color)
    + curve(87, mName, Math.min(13, 145 / Math.max(1, mName.length)), 'var(--dialInk)')
    + `<path d="${arc(81, a, 21)}" stroke="var(--dialMuted)" opacity=".6" fill="none"/>`
    + curve(68, effortLabel(row), 11.5, color, 600);
}

export function endpoints(band, rows, metric = 'score', compare = (a, b) => a.cost - b.cost) {
  if (!band) return {};
  const pick = target => rows
    .filter(r => Number.isFinite(r[metric]) && r[metric] >= target && Number.isFinite(r.cost) && r.cost > 0)
    .sort((a, b) => compare(a, b) || b[metric] - a[metric])[0] || null;
  return { low: pick(band.min), high: pick(band.max) };
}

export function drawRotaryDial(node, band, best, rows, metric = 'score', compare = (a, b) => a.cost - b.cost) {
  if (!node) return;
  if (!band) {
    node.replaceChildren();
    node.removeAttribute('aria-label');
    return;
  }
  const { low, high } = endpoints(band, rows, metric, compare);
  const max = number(band.max) + (band.open ? '+' : '');
  const opt = number(band.opt);
  const unitShort = benchmarkMeasures[metric]?.short || 'AA pts';
  const describe = r => r ? `${r.name} ${effortLabel(r)}, ${number(r[metric])} ${unitShort}` : 'No match';
  const highestAvailable = rows.length ? Math.max(...rows.map(r => r[metric] ?? 0)) : 0;
  const ceilingNote = !best && low
    ? `Below optimal (${opt}), within range: ${low.name} · ${effortLabel(low)} (${number(low[metric])} ${unitShort}).`
    : !best && highestAvailable > 0
      ? `Highest in active plan filter: ${number(highestAvailable)} ${unitShort}.`
      : '';
  const warning = [
    band.open ? 'Upper limit open.' : best && best[metric] > band.max ? 'Clears upper range.' : '',
    ceilingNote,
    band.review,
  ].filter(Boolean).join(' ');
  const summary = `Minimum ${number(band.min)}, ${describe(low)}. Optimal ${opt}, ${describe(best)}. Maximum ${max}, ${describe(high)}.`;
  node.setAttribute('aria-label', `${summary} ${warning}`.trim());
  const centerModel = best ? shortModel(best) : low ? `${shortModel(low)} (Min)` : 'No match';
  node.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 27 400 383" text-anchor="middle" aria-hidden="true">
    <defs>
      <radialGradient id="agDialFace" cx="38%" cy="22%" r="80%"><stop stop-color="var(--dialTop)"/><stop offset="1" stop-color="var(--dialBase)"/></radialGradient>
      <linearGradient id="agDialRim" x2=".2" y2="1"><stop stop-color="var(--dialRim)"/><stop offset=".38" stop-color="var(--dialTop)"/><stop offset="1" stop-color="var(--dialEdge)"/></linearGradient>
    </defs>
    ${dialScale}
    <circle cx="200" cy="254" r="141" fill="url(#agDialRim)" style="filter:drop-shadow(0 6px 8px #0007)"/>
    <circle cx="200" cy="254" r="135" stroke="var(--dialEdge)" stroke-width="3" fill="url(#agDialFace)"/>
    ${dialTicks}
    <path d="M188 115L200 102L212 115Z" fill="var(--dialRim)"/>
    <path d="M190 116L200 104L210 116Z" fill="var(--optAA)"/>
    ${svgText(47, 'OPTIMAL', 11, 'var(--optAA)')}${svgText(81, opt, opt.length > 3 ? 29 : 38, 'var(--optAA)')}
    ${dialSide(-1, number(band.min), low)}${dialSide(1, max, high)}
    ${svgText(238, best ? 'RECOMMENDED' : low ? 'RANGE FLOOR MATCH' : 'ABOVE CEILING', 10.5, 'var(--dialMuted)', 0, 600)}
    ${svgText(274, centerModel, Math.min(29, 320 / Math.max(1, centerModel.length)), 'var(--dialInk)')}
    ${(best || low) ? `<path d="M130 286h140" stroke="var(--dialMuted)" opacity=".45"/>
      <rect x="137" y="297" width="126" height="28" rx="7" fill="var(--dialBadge)"/>
      ${svgText(316, effortLabel(best || low).toUpperCase(), 13.5, 'var(--badgeInk)')}
      ${svgText(351, `${number((best || low)[metric])} ${unitShort} · ${fmtUsd((best || low).cost)}`, 13.5, 'var(--dialMuted)', 0, 550)}` : ''}
  </svg>${warning ? `<small>${escape(warning)}</small>` : ''}`;
}

// --- 2. 3-Bar Minimum / Optimal / Maximum Efficiency Comparison ---
export function drawTradeoff(node, band, best, rows, metric = 'score', compare = (a, b) => a.cost - b.cost) {
  if (!node) return {};
  if (!band) {
    node.hidden = true;
    node.replaceChildren();
    return {};
  }
  const { low, high } = endpoints(band, rows, metric, compare);
  const entries = [['min', 'Minimum', low], ['opt', 'Optimal', best], ['max', 'Maximum', high]];
  const known = entries.filter(([, , r]) => r);
  const maxValue = Math.max(1e-9, ...known.map(([, , r]) => r.cost));
  const baseline = best?.cost ?? null;
  const same = (a, b) => a && b && a.id === b.id;
  const signedPct = x => {
    const p = Math.round((x / baseline - 1) * 100);
    return (p > 0 ? '+' : p < 0 ? '−' : '') + Math.abs(p) + '%';
  };
  const unitShort = benchmarkMeasures[metric]?.short || 'AA';
  node.hidden = false;
  node.innerHTML = `<div class="tradeoff-heading"><strong>Efficiency comparison</strong><span>AA benchmark cost / task · vs. optimal</span></div>
    <div class="tradeoff-rows" role="list">${entries.map(([key, label, row]) => {
      const amount = row?.cost ?? null;
      const delta = key === 'opt'
        ? (row ? 'Recommended' : 'No match')
        : !row ? 'No match' : same(row, best) ? 'Same setting' : baseline ? signedPct(amount) : '';
      const detail = key === 'min' && row && row[metric] < band.opt ? ' · Below optimal' : key === 'max' && band.open ? ' · Open ceiling' : '';
      return `<div class="tradeoff-row tradeoff-${key}" role="listitem">
        <div class="tradeoff-top"><span>${label} (${number(band[key])}${key === 'max' && band.open ? '+' : ''})</span><span class="tradeoff-delta">${delta}</span></div>
        <div class="tradeoff-data"><span>${escape(row ? `${row.name} · ${effortLabel(row)}` : 'No qualifying setting')}</span><b>${amount ? fmtUsd(amount) : '—'}</b></div>
        <div class="tradeoff-track" aria-hidden="true"><span style="width:${amount ? Math.min(100, amount / maxValue * 100).toFixed(2) : 0}%"></span></div>
        <div class="tradeoff-note">${row ? `${number(row[metric])} ${unitShort} · ${row.minutes} min${detail}` : ''}</div>
      </div>`;
    }).join('')}</div>`;
  if (best && high && !same(best, high) && baseline) {
    const saving = Math.round((1 - baseline / high.cost) * 100);
    const gained = +(high[metric] - best[metric]).toFixed(1);
    if (saving > 0 && gained >= 0) {
      node.innerHTML += `<div class="tradeoff-summary"><strong>${saving}% lower cost</strong><span> vs. maximum${gained > 0 ? ` · +${gained} ${unitShort} to step up` : ''}</span></div>`;
    }
  }
  return { low, high };
}

// --- 3. Four Live Usage Ratings & Instrument Gauges ---
const burnLabels = {
  1: { name: 'Light burn', tier: 'low', detail: 'High quota headroom · Fast subagent & batch friendly' },
  2: { name: 'Moderate burn', tier: 'mod', detail: 'Balanced token draw · Default everyday agent tier' },
  3: { name: 'Elevated burn', tier: 'elev', detail: 'Extended thinking · Watch 5-hour quota on parallel runs' },
  4: { name: 'Heavy burn', tier: 'high', detail: '130k–170k+ output tokens on AA · Pair with Orchestrator' },
};

export function drawUsageGauges(node, best, target, scopeRows, metric = 'score', scope = 'pro') {
  if (!node) return;
  if (!best) {
    node.hidden = true;
    node.replaceChildren();
    return;
  }
  node.hidden = false;
  const pts = best[metric];
  const unitShort = benchmarkMeasures[metric]?.short || 'AA pts';
  const headroom = target !== null ? +(pts - target).toFixed(1) : null;

  // Gauge A: 270-degree SVG Radial Capability Arc (0..100 scale)
  const r = 24, circ = 2 * Math.PI * r, arcLen = circ * 0.75;
  const fillLen = Math.min(1, Math.max(0, pts / 100)) * arcLen;
  const modelColor = modelCatalog[best.modelId]?.color || '#749bff';

  // Gauge B: 4-Segment Quota / Token Burn Rating + Log Cost Meter
  const burn = burnLabels[best.burnRating] || burnLabels[2];
  const costs = scopeRows.map(x => x.cost).filter(x => x > 0);
  const minCost = Math.min(...costs), maxCost = Math.max(...costs);
  const costRatio = maxCost > minCost ? Math.log(best.cost / minCost) / Math.log(maxCost / minCost) : 0.5;
  const burnSegments = [1, 2, 3, 4].map(i =>
    `<i class="${i <= best.burnRating ? 'lit burn-' + burn.tier : ''}"></i>`
  ).join('');

  // Gauge C: Speed & Runtime Gauge (tok/s + min/task)
  const maxTps = 240;
  const speedPct = Math.min(100, Math.round(best.tps / maxTps * 100));
  const cadence = best.minutes <= 4 ? 'Interactive · Instant turns'
    : best.minutes <= 15 ? 'Balanced · Standard agent loop'
    : 'Deliberate · Best for /plan or /goal';

  // Gauge D: Antigravity Plan & Quota Status
  const quotaWindow = best.planTier === 'api'
    ? 'Gemini API per-token only'
    : scope === 'starter' || best.planTier === 'all'
      ? 'All plans · Weekly (Free/Plus) or 5h + weekly (Pro/Ultra/Team)'
      : 'Paid Pro, Ultra, Team (5h + weekly) & PAYG';

  node.innerHTML = `
    <div class="gauge-card" role="group" aria-label="Capability gauge: ${pts} ${unitShort}">
      <div class="gauge-top">
        <span class="gauge-label">Capability rating</span>
        <span class="gauge-chip">${headroom !== null ? (headroom === 0 ? 'Exact match' : `+${headroom} headroom`) : 'Full ladder'}</span>
      </div>
      <div class="arc-readout">
        <svg class="radial-arc" viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="34" r="${r}" fill="none" stroke="#283546" stroke-width="6"
            stroke-dasharray="${arcLen.toFixed(1)} ${circ.toFixed(1)}" stroke-linecap="round" transform="rotate(135 32 34)"/>
          <circle cx="32" cy="34" r="${r}" fill="none" stroke="${modelColor}" stroke-width="6"
            stroke-dasharray="${fillLen.toFixed(1)} ${circ.toFixed(1)}" stroke-linecap="round" transform="rotate(135 32 34)"/>
          <text x="32" y="38" text-anchor="middle" fill="#eef3f8" font-size="15" font-weight="750">${number(pts)}</text>
        </svg>
        <div class="arc-meta">
          <strong>${number(pts)} ${escape(unitShort)}</strong>
          <span>Scale 0–100 · ${escape(benchmarkMeasures[metric].title)}</span>
        </div>
      </div>
    </div>

    <div class="gauge-card" role="group" aria-label="Usage burn rating: ${burn.name}, ${best.burnRating} of 4">
      <div class="gauge-top">
        <span class="gauge-label">Quota &amp; token burn</span>
        <span class="gauge-chip chip-${burn.tier}">${best.burnRating}/4 · ${burn.name}</span>
      </div>
      <div class="led-segments" aria-hidden="true">${burnSegments}</div>
      <div class="meter-line" aria-hidden="true"><span style="width:${(costRatio * 100).toFixed(1)}%"></span></div>
      <p class="gauge-sub">${escape(burn.detail)}</p>
    </div>

    <div class="gauge-card" role="group" aria-label="Throughput and runtime: ${best.tps} tokens per second, ${best.minutes} minutes per benchmark task">
      <div class="gauge-top">
        <span class="gauge-label">Throughput &amp; runtime</span>
        <span class="gauge-chip">${best.tps} tok/s</span>
      </div>
      <div class="speed-figures">
        <strong>${best.minutes} min</strong><span>/ AA task</span>
      </div>
      <div class="meter-line speed-line" aria-hidden="true"><span style="width:${speedPct}%"></span></div>
      <p class="gauge-sub">${cadence}</p>
    </div>

    <div class="gauge-card" role="group" aria-label="Antigravity entitlement and CLI flag">
      <div class="gauge-top">
        <span class="gauge-label">Plan &amp; quota status</span>
        <span class="gauge-chip">${best.planTier === 'all' ? 'All plans' : best.planTier === 'pro' ? 'Pro / Ultra / Team' : 'API only'}</span>
      </div>
      <p class="gauge-role">${escape(best.roleTag)}</p>
      <p class="gauge-sub">${quotaWindow}</p>
      <code class="cli-pill">--model ${escape(best.cliFlag)}</code>
    </div>
  `;
}

// --- 4. Antigravity Orchestrator Pairing Status Card ---
export function drawOrchestratorCard(node, advice) {
  if (!node || !advice) return;
  node.dataset.mode = advice.mode;
  node.innerHTML = `
    <div class="orch-head">
      <span class="orch-title">Antigravity Orchestrator status</span>
      <span class="orch-badge">${escape(advice.badge)}</span>
    </div>
    <p class="orch-headline">${escape(advice.headline)}</p>
    <p class="orch-copy">${escape(advice.summary)}</p>
    <code class="cli-pill">${escape(advice.cli)}</code>
  `;
}

// --- 5. Multi-Bank Capability Spectrum (supports Minimal, Low, Medium, High, Extra) ---
const shortEffort = { minimal: 'Min', low: 'L', medium: 'M', high: 'H', xhigh: 'Extra' };
export function drawSpectrum(container, { groups, efforts, target, max = 100, bestId, selectedIds = new Set(), units = 'AA points' }) {
  if (!container) return;
  const selected = selectedIds instanceof Set ? selectedIds : new Set(selectedIds);
  const hasTarget = Number.isFinite(target) && target >= 0;
  const scores = groups.flatMap(g => g.rows.map(r => r.score).filter(s => Number.isFinite(s) && s >= 0));
  const ceiling = Math.max(1, max, hasTarget ? target : 0, ...scores);
  const ratio = v => Math.min(100, Math.max(0, v / ceiling * 100));

  container.style.setProperty('--target-top', (hasTarget ? 100 - ratio(target) : 100) + '%');
  container.style.setProperty('--bank-count', String(groups.length));
  container.style.setProperty('--effort-count', String(efforts.length));

  container.innerHTML = groups.map((group, index) => {
    const bars = efforts.map(effort => {
      const row = group.rows.find(item => item.effort === effort);
      const available = Number.isFinite(row?.score) && row.score >= 0;
      const id = row?.id ?? '';
      const recommended = available && hasTarget && id === bestId;
      const status = !available ? 'Not offered on this model' : !hasTarget ? 'No target' : row.score < target ? 'Below target' : 'Meets target';
      const title = `${group.name} · ${effortNames[effort] || effort}${available ? `, ${row.score} ${units}, ${fmtUsd(row.cost)}/task` : ''} · ${status}${recommended ? ' (Recommended)' : ''}`;
      return `<button type="button" class="meterBar" data-meter="${escape(id)}"
        data-qualification="${!available ? 'missing' : !hasTarget ? 'none' : row.score < target ? 'below' : 'meets'}"
        aria-pressed="${selected.has(id)}" data-recommended="${recommended}"
        aria-label="${escape(title)}" title="${escape(title)}"${!available ? ' disabled' : ''}>
        <span class="meterColumn" aria-hidden="true" style="--score:${available ? ratio(row.score).toFixed(2) : 0}%"><i></i></span>
        <small>${shortEffort[effort] || effort}</small>
      </button>`;
    }).join('');
    return `<section class="meterBank" style="--bank:${group.color || `var(--m${index})`}">
      <h3>${escape(group.name)}</h3>
      <div class="meterPlot">${hasTarget ? `<div class="meterReference" aria-hidden="true"><span>${escape(target)}</span></div>` : ''}${bars}</div>
    </section>`;
  }).join('');
}

// --- 6. 300-Degree Needle Speedometer Gauge (for Matrix & Gauges Inspection Deck) ---
export function drawSpeedometer(value, maxLimit, title, formattedValue, caption, palette = ['#5fd4c4', '#4ea8de', '#749bff', '#f7b955', '#ff7a66']) {
  const limit = Math.max(maxLimit, value || 1);
  const pos = (deg, r) => [130 + Math.sin(deg * Math.PI / 180) * r, 128 - Math.cos(deg * Math.PI / 180) * r].map(n => +n.toFixed(2));
  const segArc = (a, b, c) => `<path d="M${pos(a, 104).join(' ')} A104 104 0 0 1 ${pos(b, 104).join(' ')}" stroke="${c}" stroke-width="14" fill="none"/>`;
  let svg = '';
  for (let i = 0; i < 5; i++) svg += segArc(-150 + i * 60, -90 + i * 60 + 0.4, palette[i]);
  for (let i = 0; i <= 25; i++) {
    const a = -150 + i * 12, major = i % 5 === 0;
    const p1 = pos(a, 94), p2 = pos(a, major ? 112 : 105);
    svg += `<path d="M${p1.join(' ')} L${p2.join(' ')}" stroke="#141b24" opacity=".85" stroke-width="${major ? 1.8 : 1}"/>`;
    if (major) {
      const [x, y] = pos(a, 75);
      const tickVal = limit <= 15 ? '$' + (i / 25 * limit).toFixed(0) : Math.round(i / 25 * limit) + 'm';
      svg += `<text x="${x}" y="${y + 3}" text-anchor="middle" font-size="10.5" fill="#9fb0c4">${escape(tickVal)}</text>`;
    }
  }
  const clamped = Math.min(limit, Math.max(0, value || 0));
  const angle = +(300 * clamped / limit - 150).toFixed(2);
  return `<div class="speedo-wrap">
    <span class="speedo-title">${escape(title)}</span>
    <svg viewBox="0 0 260 252" role="img" aria-label="${escape(title)}: ${escape(formattedValue)} (${escape(caption)})">
      ${svg}
      <circle cx="130" cy="128" r="14" fill="#eef3f8" opacity=".2"/>
      <path d="M125.5 128 L130 42 L134.5 128Z" fill="#eef3f8" transform="rotate(${angle} 130 128)"/>
      <circle cx="130" cy="128" r="8.5" fill="#749bff" stroke="#eef3f8" stroke-width="2"/>
      <text x="130" y="226" text-anchor="middle" fill="#eef3f8" font-size="21" font-weight="750">${escape(formattedValue)}</text>
      <text x="130" y="245" text-anchor="middle" fill="#9fb0c4" font-size="11.5">${escape(caption)}</text>
    </svg>
  </div>`;
}
