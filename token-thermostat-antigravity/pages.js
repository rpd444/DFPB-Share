import { suggestTasks } from '/token-thermostat-claude/estimate.js';
import { effortNames, benchmarkMeasures, modelCatalog } from './data.js';

const factorNames = ['Reasoning', 'Ambiguity', 'Judgment', 'Context', 'Precision', 'Consequences', 'Autonomy', 'Specialization'];

export function installPages(getRows, getMetric, refresh, getStatus) {
  const $ = id => document.getElementById('cx' + id);
  const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  const usd = n => n == null ? '—' : '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: n < 0.1 ? 4 : 2 });
  const label = r => `${r.name} · ${effortNames[r.effort] || r.effort}`;
  const opts = values => values.map((v, i) => `<option value="${i}">${esc(v)}</option>`).join('');
  const field = (id, title, content) => `<label>${title}<select id="cx${id}">${opts(content)}</select></label>`;
  const num = (id, title, value = '', step = 'any', max = '') =>
    `<label>${title}<input type="number" min="0" ${max ? `max="${max}"` : ''} step="${step}" id="cx${id}" value="${value}"></label>`;
  const table = (headers, body, labelText) =>
    `<div class="cxScroll" tabindex="0" role="region" aria-label="${esc(labelText || headers.join(', '))}"><table><thead><tr>${headers.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${body.map(row => `<tr>${row.map((v, idx) => idx === 0 ? `<th scope="row">${esc(v)}</th>` : `<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

  const tasks = [...globalThis.ThermoV2.activities, { name: 'Custom task', group: 'Custom', level: 3 }];
  const allRows = () => getRows();
  const bar = (title, n, max, display, tone = '') =>
    `<div class="cxBar ${tone}"><span>${esc(title)}</span><b>${esc(display)}</b><i aria-hidden="true"><i style="width:${Math.min(100, 100 * n / (max || 1)).toFixed(1)}%"></i></i></div>`;

  const planRows = [
    ['Free & Google AI Plus', 'Personal Google Account', 'Weekly baseline quota', 'Gemini Helium (default), Gemini 4 Hydrogen', 'Not available (use AI Studio BYOK locally)'],
    ['Google AI Pro trial', 'Personal Google Account', 'Trial capacity quota (device trials get paid Pro)', 'Helium & Hydrogen (subset on standard trials)', 'Paid plans only'],
    ['Paid Google AI Pro', 'Personal Google Account', '5-hour + weekly resets', 'Neon (default), Carbon, Helium, Hydrogen + Orchestrator', 'Google One AI Credits (Settings > Usage or /credits)'],
    ['Google AI Ultra', 'Personal Google Account', 'Highest 5-hour + weekly limits', 'Full frontier Gemini + Orchestrator + partner models', 'Google One AI Credits (Settings > Usage or /credits)'],
    ['Antigravity Starter Quota', 'Unlicensed Workspace user', 'Limited starter quota', 'Gemini Helium (default), Gemini 4 Hydrogen', 'Admin assigns Team seat or enables Workspace PAYG'],
    ['Team Standard', 'Gemini for business (1–200 seats)', 'Per-user 5-hour + weekly (~1× AI Pro, not pooled)', 'Neon, Carbon, Helium, Hydrogen + Orchestrator', 'Org prepaid PAYG credits in gemini.admin.google.com'],
    ['Team Premium', 'Gemini for business (1–200 seats)', 'Per-user 5-hour + weekly (5× Team Standard, not pooled)', 'Neon, Carbon, Helium, Hydrogen + Orchestrator', 'Org prepaid PAYG credits in gemini.admin.google.com'],
    ['Workspace Pay-As-You-Go', 'Google Workspace org (1+ seats)', 'Consumption-only ($0 seat fee, no 5h/weekly buckets)', 'Neon, Carbon, Helium, Hydrogen + Orchestrator', 'Shared prepaid credits in gemini.admin.google.com'],
    ['Google Cloud Project PAYG', 'Vertex / Gemini Platform API', 'Per-token Cloud Billing ($0 seat fee, telemetry off)', 'Neon, Carbon, Argon, Helium, Hydrogen + Orchestrator', 'Billed directly to linked Cloud Billing account'],
    ['Gemini Enterprise', 'Enterprise Google Cloud ToS', 'Pooled 7-day seat quotas or PAYG edition', 'All Gemini (incl. Argon) + Orchestrator + Gateway', 'Enterprise overages & Gemini Admin Console'],
  ];

  const surfaceChecks = [
    ['Antigravity App (Desktop & Web)', 'Settings > Models & Usage (or Model selector > View Usage)', 'Per-model-group quota burn-down cards, 5h/weekly reset countdowns, Orchestrator roles, and Model Credits'],
    ['Composer Ring (Desktop & VS Code)', 'Settings > Appearance > Advanced Settings > Chat Layout > Context and quota indicator', 'Live context window % (against auto-compaction ceiling) and remaining model quota ring'],
    ['Antigravity CLI (agy)', '/usage (alias /quota), /credits, or agy usage --json', 'Interactive quota bars, reset timers, Remaining AI Credits, and scriptable JSON usage status'],
    ['CLI Live Status Line', '/config > Usage Indicators (Context window, Model quota, Quota reset time)', 'Real-time bottom divider indicators; warns when Google One AI Credits drop below 1,000'],
    ['JetBrains, Android Studio, Zed, Xcode', 'Run /usage in the ACP chat panel', 'Session token breakdown and remaining model quota without consuming a prompt turn'],
    ['Workspace & Enterprise Admins', 'Gemini Admin Console (gemini.admin.google.com > Usage & spend)', 'Per-user quota %, Near limit / At limit / Using PAYG status, spending caps, and prepaid credit balance'],
  ];

  const rateRows = Object.values(modelCatalog).map(m => [
    m.name,
    usd(m.rates.input),
    usd(m.rates.output),
    usd(m.rates.cacheRead),
    `${usd(m.rates.batchInput)} / ${usd(m.rates.batchOutput)}`,
    `${usd(m.rates.priorityInput)} / ${usd(m.rates.priorityOutput)}`,
    m.freeTier,
  ]);

  const root = $('Root');
  root.innerHTML = `<section id="cxtasks"><h2>Tasks &amp; usage ratings</h2>
    <div class="cxTabs"><a href="#tasks">Navigator</a><a href="#tasks-list">Library · ${tasks.length - 1}</a><a href="#tasks-study">Pilot calibration</a></div>
    <div id="cxplan">
      <form id="cxSearch"><label>Describe your work<input id="cxQuery" maxlength="2000" placeholder="e.g. Refactor an API module and add unit tests"></label><button type="submit">Estimate</button></form>
      <div class="cxGrid">
        ${field('Task', 'Choose a task', tasks.map(t => t.name))}
        ${field('Complex', 'Complexity', ['Simple', 'Typical', 'Complex'])}
        ${field('Volume', 'Context & files', ['Small', 'Typical', 'Extensive (multi-file)'])}
        ${field('Risk', 'Consequences of error', ['Low', 'Moderate', 'High / production'])}
      </div>
      <div id="cxEstimate"></div>
      <div id="cxFactors" class="cxFactors"></div>
      <div class="cxGrid">
        ${num('Floor', 'Capability target', 40, 1, 100)}
        ${num('Tolerance', 'Tolerance (pts)', 0, 1, 100)}
        ${num('Budget', 'Cost limit ($ / task)')}
        ${num('Limit', 'Observed output token limit')}
        ${field('Goal', 'Optimize for', ['Lowest cost', 'Fewest observed tokens', 'Balanced cost and tokens', 'Fastest runtime (min / task)'])}
      </div>
      <label class="cxCheck"><input type="checkbox" id="cxOnly"> Require recorded pilot trials</label>
      <div class="cxActions"><button type="button" id="cxReset">Reset assumptions</button> <a href="#tasks-study">Calibrate a Gemini setting →</a></div>
      <div id="cxPlan" aria-live="polite"></div>
    </div>
    <div id="cxlist" hidden>
      <div class="cxGrid">
        <label>Search tasks<input type="search" id="cxFilter" placeholder="Filter 500+ coding, legal, HR &amp; work tasks"></label>
        ${field('Group', 'Category', ['All categories', ...new Set(tasks.slice(0, -1).map(t => t.group))])}
      </div>
      <div id="cxLibrary"></div>
    </div>
    <div id="cxstudy" hidden>
      <h3 id="cxStudyTitle"></h3>
      <p>Record your own Antigravity or Gemini API runs for this scenario. Entries stay in this browser and adjust effective cost and tokens per accepted first-try result.</p>
      <form id="cxTrial">
        <div class="cxGrid">
          <label>Model and thinking<select id="cxSetting"></select></label>
          ${num('Attempts', 'Attempts', 1, 1)}
          ${num('Accepted', 'Accepted first try', 1, 1)}
          ${num('Cost', 'Average cost ($)')}
          ${num('Tokens', 'Average output tokens', '', 1)}
          ${num('Redo', 'Correction cost per retry ($)', 0)}
        </div>
        <div class="cxActions"><button type="submit">Save trial results</button> <button type="button" id="cxClear">Clear this setting</button> <a href="#tasks">Return to navigator</a></div>
      </form>
      <p role="status" id="cxNotice"></p>
      <div id="cxResults"></div>
    </div>
  </section>

  <section id="cxcompare" hidden>
    <h2>Compare Gemini settings</h2>
    <div class="cxGrid">
      <label>Setting A<select id="cxA"></select></label>
      <label>Setting B<select id="cxB"></select></label>
    </div>
    <button type="button" id="cxSwap">Swap A &amp; B</button>
    <div id="cxPair" aria-live="polite"></div>
  </section>

  <section id="cxsources" hidden>
    <h2>Quota, rates &amp; sources</h2>
    <h3>Live benchmark connection</h3>
    <p id="cxStatus" role="status"></p>
    <button type="button" id="cxRefresh">Refresh Artificial Analysis feed</button>

    <h3>Gemini API token rates (USD per 1M tokens)</h3>
    <p>Standard Paid Tier, Implicit Context Caching (95% read discount), Batch / Flex (50% off), and Priority inference rates from Google AI Studio &amp; Gemini Platform API (captured Dec 30, 2026). Output rates include thinking tokens. Starting Jan 12, 2027, Gemini 4 cache writes bill at 1.25× base input with a minimum 5-minute TTL.</p>
    ${table(['Model', 'Input', 'Output (incl. thinking)', 'Cache read (95% off)', 'Batch / Flex (In / Out)', 'Priority (In / Out)', 'AI Studio Free Tier'], rateRows, 'Gemini API token pricing per million tokens')}

    <h3>Antigravity plans, quota windows &amp; overage credits</h3>
    <p>Antigravity consumes your included plan quota first. Personal Google Accounts and managed Google Workspace / Enterprise accounts use separate quota and credit systems—Workspace users manage pay-as-you-go credits in the <code>Gemini Admin Console</code> (<code>gemini.admin.google.com</code>), never consumer Google One links.</p>
    ${table(['Plan / Account', 'Who it is for', 'Quota window', 'Included Gemini models', 'Overages & AI credits'], planRows, 'Antigravity plans and quota windows')}

    <h3>How to verify live quota &amp; usage gauges in Antigravity</h3>
    ${table(['Surface', 'Where to check', 'Gauges & status shown'], surfaceChecks, 'How to verify live usage and quota in Antigravity')}

    <h3>Artificial Analysis v5.1 benchmark observations</h3>
    <p><a href="https://artificialanalysis.ai/" target="_blank" rel="noopener">Artificial Analysis Intelligence Index v5.1</a> · Weighted average USD cost and inference runtime per benchmark task across 9 evaluations. Benchmark task cost is a relative resource proxy, not a percentage of an Antigravity 5-hour or weekly subscription bucket.</p>
    <div id="cxData"></div>
  </section>`;

  const v = id => $(id).value, n = id => Number(v(id));
  function populateModelSelects() {
    const list = allRows();
    for (const id of ['Setting', 'A', 'B']) {
      const sel = $(id);
      const prev = sel.value;
      sel.innerHTML = opts(list.map(label));
      if (prev !== '' && Number(prev) < list.length) sel.value = prev;
    }
    if (!$('A').dataset.init && list.length > 3) {
      $('A').value = String(Math.min(2, list.length - 1));
      $('B').value = String(Math.min(11, list.length - 1));
      $('A').dataset.init = '1';
    }
  }
  const row = id => allRows()[n(id)] || allRows()[0];
  let customId = 0;
  const key = () => ['antigravity.pilot.v1', n('Task'), customId, v('Complex'), v('Volume'), v('Risk')].join('/');
  const memory = new Map();

  function logs() {
    try {
      if (customId) return memory.get(key()) || {};
      return memory.get(key()) || JSON.parse(localStorage.getItem(key()) || '{}');
    } catch {
      return {};
    }
  }
  function save(data) {
    memory.set(key(), data);
    try {
      if (customId) throw Error();
      localStorage.setItem(key(), JSON.stringify(data));
      $('Notice').textContent = 'Saved in this browser.';
    } catch {
      $('Notice').textContent = 'Saved for this session only.';
    }
    update();
  }

  function currentTask() { return tasks[n('Task')] || tasks[0]; }

  function renderTaskFactors(t, band) {
    const box = $('Factors');
    if (Array.isArray(t?.ratings) && t.ratings.length === 8) {
      box.innerHTML = `<h4>8-factor task usage profile</h4><div class="factor-grid">${t.ratings.map((val, idx) =>
        `<div class="factor-item"><span>${esc(factorNames[idx])}</span><b>${val}/4</b><i aria-hidden="true"><span style="width:${val * 25}%"></span></i></div>`
      ).join('')}</div>`;
      box.hidden = false;
    } else if (band) {
      const tierPct = Math.round(band.tier / 7 * 100);
      box.innerHTML = `<h4>Estimated demand tier</h4><div class="factor-grid"><div class="factor-item factor-wide"><span>Capability tier</span><b>Tier ${band.tier} of 7 (${band.min}–${band.max}${band.open ? '+' : ''} pts)</b><i aria-hidden="true"><span style="width:${tierPct}%"></span></i></div></div>`;
      box.hidden = false;
    } else {
      box.hidden = true;
    }
  }

  function estimate() {
    const t = currentTask();
    const q = v('Query').trim() || t.name;
    const p = globalThis.ThermoV2.profile(q, t.level);
    customId = v('Query').trim() && q !== t.name ? q : 0;
    const target = Math.max(0, Math.min(100, p.opt + 8 * (n('Complex') - 1) + 2 * (n('Volume') - 1)));
    $('Floor').value = target;
    $('Estimate').innerHTML = `<h3>${esc(q)}</h3>
      <p>Base range <strong>${p.min} / ${p.opt} / ${p.max}${p.open ? '+' : ''}</strong> pts · ${esc(p.reason)}</p>
      <details><summary>How this estimate works</summary>Complexity shifts the optimal target by ±8 points and context volume by ±2. Tolerance lowers the qualifying floor. ${esc(t.check || '')}</details>
      <p>${esc(p.review)} ${n('Risk') === 2 ? 'High-consequence work: verify outputs and run tests before deploying.' : ''}</p>`;
    renderTaskFactors(t, p);
    plan();
  }

  function plan() {
    const metric = getMetric();
    const unitShort = benchmarkMeasures[metric]?.short || 'AA pts';
    const history = logs();
    const floor = Math.max(0, n('Floor') - n('Tolerance'));
    const goal = n('Goal');
    const ranked = allRows().map(r => {
      const pts = r[metric];
      const t = history[r.id];
      const p = t ? t.ok / t.attempts : 1;
      const cost = p ? ((t?.cost ?? r.cost) + (1 - p) * (t?.redo || 0)) / p : Infinity;
      const tokens = p && t?.tokens ? t.tokens / p : null;
      const objectiveVal = goal === 0 ? cost
        : goal === 3 ? r.minutes
        : tokens ? (goal === 1 ? tokens : Math.sqrt(tokens * cost)) : Infinity;
      return { r, pts, cost, tokens, metricVal: objectiveVal, t };
    }).filter(x =>
      Number.isFinite(x.metricVal) &&
      Number.isFinite(x.pts) &&
      x.pts >= floor &&
      (!$('Only').checked || x.t) &&
      (!n('Budget') || x.cost <= n('Budget')) &&
      (!n('Limit') || (x.tokens && x.tokens <= n('Limit')))
    ).sort((a, b) => a.metricVal - b.metricVal || b.pts - a.pts || a.cost - b.cost);

    const best = ranked[0];
    $('Plan').innerHTML = best
      ? `<h3>Recommended: ${esc(label(best.r))} · ${usd(best.cost)} · ${best.r.minutes} min</h3>
         <p>${best.pts} ${esc(unitShort)} · ${best.r.tps} tok/s · <code>--model ${esc(best.r.cliFlag)}</code> · ${best.t ? 'Calibrated cost per accepted run' : 'AA v5.1 benchmark cost per task'}</p>
         ${table(
           ['Qualifying setting', unitShort, 'Cost / task', 'Runtime', 'Speed', 'Burn rating', 'Observed tokens', 'Pilot'],
           ranked.map(x => [
             label(x.r),
             x.pts,
             usd(x.cost),
             `${x.r.minutes} min`,
             `${x.r.tps} tok/s`,
             `${x.r.burnRating}/4`,
             x.tokens ? Math.round(x.tokens).toLocaleString('en-US') : '—',
             x.t ? `${x.t.ok}/${x.t.attempts}` : '—',
           ]),
           'Qualifying Gemini settings for this task'
         )}`
      : `<p>No qualifying Gemini setting in the active plan filter meets ${floor} ${esc(unitShort)}${goal === 1 || goal === 2 ? ' (token optimization requires recorded pilot token counts)' : ''}. Try switching the plan filter to Paid Pro / Ultra / Team or lowering the target.</p>`;
  }

  function library() {
    const q = v('Filter').toLowerCase();
    const group = $('Group').selectedOptions[0]?.textContent || 'All categories';
    $('Library').innerHTML = tasks.slice(0, -1).map((t, i) =>
      (!n('Group') || t.group === group) && [t.name, t.group, ...(t.keywords || [])].join(' ').toLowerCase().includes(q)
        ? `<button type="button" data-activity="${i}">${esc(t.name)}<span>${esc(t.group)} · L${t.level}</span></button>`
        : ''
    ).join('') || '<p>No matching tasks.</p>';
  }

  function study() {
    populateModelSelects();
    const current = row('Setting');
    if (!current) return;
    const history = logs(), t = history[current.id];
    $('StudyTitle').textContent = customId || currentTask().name;
    for (const [id, val] of Object.entries({
      Attempts: t?.attempts ?? 1,
      Accepted: t?.ok ?? 1,
      Cost: t?.cost ?? current.cost,
      Tokens: t?.tokens ?? '',
      Redo: t?.redo ?? 0,
    })) $(id).value = val;
    $('Clear').hidden = !t;
    const recorded = allRows().filter(r => history[r.id]);
    $('Results').innerHTML = recorded.length
      ? table(
          ['Setting', 'Accepted', 'First-try rate', 'Avg. cost', 'Observed tokens'],
          recorded.map(r => {
            const rec = history[r.id];
            return [label(r), `${rec.ok}/${rec.attempts}`, Math.round(100 * rec.ok / rec.attempts) + '%', usd(rec.cost), rec.tokens ? Number(rec.tokens).toLocaleString('en-US') : '—'];
          }),
          'Recorded Antigravity pilot trials'
        )
      : '<p>No pilot trials recorded for this task scenario yet.</p>';
  }

  function pair() {
    populateModelSelects();
    const a = row('A'), b = row('B');
    if (!a || !b) return;
    const metric = getMetric();
    const unitShort = benchmarkMeasures[metric]?.short || 'AA pts';
    const diff = +(b[metric] - a[metric]).toFixed(1);
    const deltaCost = Math.round(100 * (b.cost / a.cost - 1));
    const deltaTime = Math.round(100 * (b.minutes / a.minutes - 1));
    const benchmarks = [
      ['score', 'AA Intelligence Index'],
      ['engineering', 'AA Engineering Index'],
      ['legal', 'AA Legal Index'],
      ['strategyAndOps', 'AA Strategy & Ops Index'],
      ['financeAndAccounting', 'AA Finance & Accounting Index'],
      ['cost', 'Benchmark cost per task (lower is cheaper)'],
      ['minutes', 'Inference runtime per task (lower is faster)'],
    ];
    const ratesA = modelCatalog[a.modelId]?.rates;
    const ratesB = modelCatalog[b.modelId]?.rates;
    $('Pair').innerHTML = `<h3>${a.id === b.id ? 'Same setting selected' : `B vs. A · ${diff > 0 ? '+' : ''}${diff} ${esc(unitShort)} · ${deltaCost > 0 ? '+' : ''}${deltaCost}% cost · ${deltaTime > 0 ? '+' : ''}${deltaTime}% runtime`}</h3>
      ${benchmarks.map(([k, title]) => `<h4>${esc(title)}</h4>` + [a, b].map((r, idx) =>
        bar(
          label(r),
          r[k],
          Math.max(a[k], b[k]),
          k === 'cost' ? usd(r.cost) : k === 'minutes' ? `${r.minutes} min (${r.tps} tok/s)` : `${r[k]} pts`,
          idx ? 'tone-b' : 'tone-a'
        )
      ).join('')).join('')}
      <h4>Gemini API rates per 1M tokens</h4>
      ${table(
        ['Setting', 'Input', 'Output', 'Cache read', 'Batch (In / Out)', 'CLI flag'],
        [[a, ratesA], [b, ratesB]].map(([r, rt]) => [
          label(r),
          usd(rt?.input),
          usd(rt?.output),
          usd(rt?.cacheRead),
          rt ? `${usd(rt.batchInput)} / ${usd(rt.batchOutput)}` : '—',
          `--model ${r.cliFlag}`,
        ]),
        'Compared settings API rates'
      )}`;
  }

  function update() {
    populateModelSelects();
    const page = location.hash.slice(1), tab = page.split('-')[0];
    const pane = page === 'tasks-list' ? 'list' : page === 'tasks-study' ? 'study' : 'plan';
    for (const id of ['tasks', 'compare', 'sources']) $(id).hidden = tab !== id;
    for (const id of ['plan', 'list', 'study']) $(id).hidden = pane !== id;
    for (const a of root.querySelectorAll('.cxTabs a')) {
      const activeHash = location.hash || '#tasks';
      if (a.getAttribute('href') === activeHash) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
    if (tab === 'tasks') {
      if (pane === 'study') study();
      else if (pane === 'list') library();
      else plan();
    }
    if (tab === 'compare') pair();
    if (tab === 'sources') {
      $('Status').textContent = getStatus() + ' · Checked every 12 hours on load through /api/thermostat/aa-gemini. Browser cache or the bundled Dec 30, 2026 v5.1 snapshot is used when offline.';
      $('Data').innerHTML = table(
        ['Model & thinking', 'Plan scope', 'AA Intel', 'Engineering', 'Legal', 'Strategy & Ops', 'Finance', 'Cost / task', 'Runtime', 'Speed'],
        allRows().map(r => [
          label(r),
          r.planTier === 'all' ? 'All plans' : r.planTier === 'pro' ? 'Pro / Ultra / Team' : 'API only',
          r.score,
          r.engineering,
          r.legal,
          r.strategyAndOps,
          r.financeAndAccounting,
          usd(r.cost),
          `${r.minutes} min`,
          `${r.tps} tok/s`,
        ]),
        'Complete Artificial Analysis v5.1 Gemini benchmark observations'
      );
    }
  }

  for (const id of ['A', 'B']) $(id).onchange = pair;
  $('Swap').onclick = () => { const a = v('A'); $('A').value = v('B'); $('B').value = a; pair(); };
  $('Refresh').onclick = async () => {
    $('Refresh').disabled = true;
    try { await refresh(); update(); } finally { $('Refresh').disabled = false; }
  };
  $('Filter').oninput = library;
  $('Group').onchange = library;
  $('Library').onclick = e => {
    const b = e.target.closest('[data-activity]');
    if (b) { $('Task').value = b.dataset.activity; $('Query').value = ''; estimate(); location.hash = 'tasks'; }
  };
  $('Task').onchange = () => { $('Query').value = ''; estimate(); };
  $('Search').onsubmit = e => {
    e.preventDefault();
    const q = v('Query').trim();
    if (q) {
      const hit = tasks.findIndex(t => t.name.toLowerCase() === q.toLowerCase());
      if (hit >= 0) $('Task').value = hit;
      else {
        const suggestion = suggestTasks(q)[0]?.name;
        const idx = tasks.findIndex(t => t.name === suggestion);
        $('Task').value = idx >= 0 ? idx : tasks.length - 1;
      }
    }
    estimate();
  };
  for (const id of ['Complex', 'Volume', 'Risk']) $(id).onchange = estimate;
  for (const id of ['Floor', 'Tolerance', 'Budget', 'Limit', 'Goal', 'Only']) $(id).oninput = plan;
  $('Reset').onclick = () => {
    for (const id of ['Complex', 'Volume', 'Risk']) $(id).value = 1;
    for (const id of ['Budget', 'Limit']) $(id).value = '';
    $('Goal').value = 0;
    $('Tolerance').value = 0;
    $('Only').checked = false;
    estimate();
  };
  $('Setting').onchange = study;
  for (const id of ['Attempts', 'Accepted', 'Cost', 'Redo']) $(id).required = true;
  $('Trial').onsubmit = e => {
    e.preventDefault();
    if (!n('Attempts') || n('Accepted') > n('Attempts')) {
      $('Notice').textContent = 'Accepted count cannot exceed attempts.';
      return;
    }
    save({
      ...logs(),
      [row('Setting').id]: {
        attempts: n('Attempts'),
        ok: n('Accepted'),
        cost: n('Cost'),
        tokens: n('Tokens'),
        redo: n('Redo'),
      },
    });
  };
  $('Clear').onclick = () => {
    const data = logs();
    delete data[row('Setting').id];
    save(data);
  };
  populateModelSelects();
  $('Reset').click();
  return update;
}
