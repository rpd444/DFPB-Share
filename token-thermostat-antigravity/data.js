// Captured December 30, 2026 (UTC) from Artificial Analysis Intelligence Index v5.1
// and official Google Antigravity / Google AI Studio model & pricing specifications.
export const snapshotDate = '2026-12-30';
export const snapshotVersion = '5.1';

export const effortNames = Object.freeze({
  minimal: 'Minimal',
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  xhigh: 'Extra',
});

export const cliEffortNames = Object.freeze({
  minimal: 'minimal (API)',
  low: 'low',
  medium: 'medium',
  high: 'high',
  xhigh: 'xhigh',
});

export const benchmarkMeasures = Object.freeze({
  score: { title: 'AA Intelligence', short: 'AA pts', units: 'AA points', description: 'Composite v5.1 index across 9 coding, agentic, knowledge, document, and science evaluations' },
  engineering: { title: 'AA Engineering', short: 'Eng pts', units: 'AA Engineering points', description: '7 evaluations including Terminal-Bench 4.1, FrontierCode-AA 2.0, HLE-Diamond, and FrontierPhysics' },
  legal: { title: 'AA Legal', short: 'Legal pts', units: 'AA Legal points', description: '5 evaluations including AA-Briefcase v1.1, GDP.pdf v1.1, AA-Omniscience v1.1, and AutomationBench-AA v1.5' },
  strategyAndOps: { title: 'AA Strategy & Ops', short: 'Ops pts', units: 'AA Strategy & Ops points', description: '4 evaluations covering agentic SaaS workflows, professional documents, and operational reasoning' },
  financeAndAccounting: { title: 'AA Finance', short: 'Fin pts', units: 'AA Finance points', description: '5 evaluations covering quantitative reasoning, document analysis, and financial workflows' },
});

export const planScopes = Object.freeze({
  pro: {
    id: 'pro',
    label: 'Paid AI Pro · Ultra · Team · Enterprise',
    shortLabel: 'Paid Pro / Ultra / Team',
    note: '15 Antigravity picker settings across Helium, Hydrogen, Neon, and Carbon (Low to Extra), plus Orchestrator.',
  },
  starter: {
    id: 'starter',
    label: 'Free · Google AI Plus · Starter Quota',
    shortLabel: 'Free / Plus / Starter',
    note: '8 included settings across Gemini Helium (default) and Gemini 4 Hydrogen (Low to Extra).',
  },
  api: {
    id: 'api',
    label: 'All Gemini API (incl. Helium Minimal)',
    shortLabel: 'All Gemini API (16)',
    note: 'All 16 Artificial Analysis v5.1 configurations, adding API-only Gemini Helium (Minimal).',
  },
});

export const modelCatalog = Object.freeze({
  'gemini-helium': {
    id: 'gemini-helium',
    name: 'Gemini Helium',
    shortName: 'Helium',
    color: '#5fd4c4',
    released: '2026-12-18',
    antigravityContext: '512K',
    apiContext: '1M',
    defaultEffort: 'high',
    plans: 'All plans (Free, Plus, Pro, Ultra, Team, PAYG, Enterprise)',
    orchestratorRole: 'Default Executor',
    freeTier: 'Free of charge (AI Studio)',
    rates: { input: 1.5, output: 7.5, cacheRead: 0.075, cacheWrite: null, batchInput: 0.75, batchOutput: 3.75, priorityInput: 2.7, priorityOutput: 13.5 },
  },
  'gemini-4-hydrogen': {
    id: 'gemini-4-hydrogen',
    name: 'Gemini 4 Hydrogen',
    shortName: 'Hydrogen',
    color: '#9ec5ff',
    released: '2026-11-12',
    antigravityContext: '512K',
    apiContext: '1M',
    defaultEffort: 'high',
    plans: 'All plans (Free, Plus, Pro, Ultra, Team, PAYG, Enterprise)',
    orchestratorRole: 'Fallback Executor · SDK Default',
    freeTier: 'Free of charge (AI Studio)',
    rates: { input: 1.5, output: 7.5, cacheRead: 0.075, cacheWrite: null, batchInput: 0.75, batchOutput: 3.75, priorityInput: 2.7, priorityOutput: 13.5 },
  },
  'gemini-4-neon': {
    id: 'gemini-4-neon',
    name: 'Gemini 4 Neon',
    shortName: 'Neon',
    color: '#749bff',
    released: '2026-11-18',
    antigravityContext: '512K',
    apiContext: '1M',
    defaultEffort: 'high',
    plans: 'Paid AI Pro, AI Ultra, Team Standard/Premium, PAYG, Enterprise',
    orchestratorRole: 'Default Planner ( & optional Executor )',
    freeTier: 'Paid tier only',
    rates: { input: 3.0, output: 15.0, cacheRead: 0.15, cacheWrite: 3.0, batchInput: 1.5, batchOutput: 7.5, priorityInput: 5.4, priorityOutput: 27.0 },
  },
  'gemini-4-carbon': {
    id: 'gemini-4-carbon',
    name: 'Gemini 4 Carbon',
    shortName: 'Carbon',
    color: '#f7b955',
    released: '2026-10-28',
    antigravityContext: '512K',
    apiContext: '1M',
    defaultEffort: 'medium',
    plans: 'Paid AI Pro, AI Ultra, Team Standard/Premium, PAYG, Enterprise',
    orchestratorRole: 'Frontier Planner',
    freeTier: 'Paid tier only',
    rates: { input: 4.0, output: 20.0, cacheRead: 0.2, cacheWrite: 4.0, batchInput: 2.0, batchOutput: 10.0, priorityInput: 7.2, priorityOutput: 36.0 },
  },
});

export const unavailableModels = Object.freeze([
  Object.freeze({
    id: 'gemini-4-argon',
    name: 'Gemini Argon',
    color: '#8d9aa8',
    reason: 'Enterprise-only (routes to Gemini 4 Carbon on Gemini Developer API since Dec 15, 2026; no separate AA v5.1 observation).',
  }),
]);

export const snapshot = Object.freeze([
  {
    id: 'gemini-helium@minimal',
    modelId: 'gemini-helium',
    name: 'Gemini Helium',
    shortName: 'Helium',
    effort: 'minimal',
    cliFlag: 'gemini-helium-minimal',
    planTier: 'api',
    roleTag: 'API-only minimal thinking',
    burnRating: 1,
    score: 21,
    engineering: 29,
    legal: 38,
    strategyAndOps: 42,
    financeAndAccounting: 41,
    cost: 0.18,
    minutes: 0.9,
    tps: 196,
  },
  {
    id: 'gemini-helium@low',
    modelId: 'gemini-helium',
    name: 'Gemini Helium',
    shortName: 'Helium',
    effort: 'low',
    cliFlag: 'gemini-helium-low',
    planTier: 'all',
    roleTag: 'All plans · Fast subagent & quick edits',
    burnRating: 1,
    score: 25,
    engineering: 34,
    legal: 45,
    strategyAndOps: 47,
    financeAndAccounting: 47,
    cost: 0.27,
    minutes: 1.2,
    tps: 199,
  },
  {
    id: 'gemini-helium@medium',
    modelId: 'gemini-helium',
    name: 'Gemini Helium',
    shortName: 'Helium',
    effort: 'medium',
    cliFlag: 'gemini-helium-medium',
    planTier: 'all',
    roleTag: 'All plans · Everyday coding sweet spot',
    burnRating: 1,
    score: 40,
    engineering: 47,
    legal: 55,
    strategyAndOps: 56,
    financeAndAccounting: 55,
    cost: 0.91,
    minutes: 3.4,
    tps: 218,
  },
  {
    id: 'gemini-helium@high',
    modelId: 'gemini-helium',
    name: 'Gemini Helium',
    shortName: 'Helium',
    effort: 'high',
    cliFlag: 'gemini-helium-high',
    planTier: 'all',
    roleTag: 'Free/Plus default · Orchestrator executor',
    burnRating: 2,
    score: 50,
    engineering: 55,
    legal: 60,
    strategyAndOps: 62,
    financeAndAccounting: 60,
    cost: 2.25,
    minutes: 7.3,
    tps: 219,
  },
  {
    id: 'gemini-helium@xhigh',
    modelId: 'gemini-helium',
    name: 'Gemini Helium',
    shortName: 'Helium',
    effort: 'xhigh',
    cliFlag: 'gemini-helium-xhigh',
    planTier: 'all',
    roleTag: 'All plans · Matches Carbon High at 57% lower cost',
    burnRating: 3,
    score: 55,
    engineering: 60,
    legal: 63,
    strategyAndOps: 66,
    financeAndAccounting: 64,
    cost: 3.80,
    minutes: 12.6,
    tps: 219,
  },
  {
    id: 'gemini-4-hydrogen@low',
    modelId: 'gemini-4-hydrogen',
    name: 'Gemini 4 Hydrogen',
    shortName: 'Hydrogen',
    effort: 'low',
    cliFlag: 'gemini-4-hydrogen-low',
    planTier: 'all',
    roleTag: 'All plans · Lightweight SDK & CLI tasks',
    burnRating: 1,
    score: 22,
    engineering: 32,
    legal: 41,
    strategyAndOps: 39,
    financeAndAccounting: 40,
    cost: 0.41,
    minutes: 1.5,
    tps: 181,
  },
  {
    id: 'gemini-4-hydrogen@medium',
    modelId: 'gemini-4-hydrogen',
    name: 'Gemini 4 Hydrogen',
    shortName: 'Hydrogen',
    effort: 'medium',
    cliFlag: 'gemini-4-hydrogen-medium',
    planTier: 'all',
    roleTag: 'All plans · Balanced implementation',
    burnRating: 2,
    score: 36,
    engineering: 44,
    legal: 51,
    strategyAndOps: 51,
    financeAndAccounting: 52,
    cost: 0.95,
    minutes: 4.0,
    tps: 190,
  },
  {
    id: 'gemini-4-hydrogen@high',
    modelId: 'gemini-4-hydrogen',
    name: 'Gemini 4 Hydrogen',
    shortName: 'Hydrogen',
    effort: 'high',
    cliFlag: 'gemini-4-hydrogen-high',
    planTier: 'all',
    roleTag: 'SDK default · Fallback Orchestrator executor',
    burnRating: 2,
    score: 47,
    engineering: 52,
    legal: 56,
    strategyAndOps: 58,
    financeAndAccounting: 57,
    cost: 2.19,
    minutes: 8.3,
    tps: 194,
  },
  {
    id: 'gemini-4-hydrogen@xhigh',
    modelId: 'gemini-4-hydrogen',
    name: 'Gemini 4 Hydrogen',
    shortName: 'Hydrogen',
    effort: 'xhigh',
    cliFlag: 'gemini-4-hydrogen-xhigh',
    planTier: 'all',
    roleTag: 'All plans · Low hallucination rate (92% non-hallucination)',
    burnRating: 3,
    score: 51,
    engineering: 56,
    legal: 58,
    strategyAndOps: 62,
    financeAndAccounting: 59,
    cost: 3.74,
    minutes: 15.7,
    tps: 183,
  },
  {
    id: 'gemini-4-neon@low',
    modelId: 'gemini-4-neon',
    name: 'Gemini 4 Neon',
    shortName: 'Neon',
    effort: 'low',
    cliFlag: 'gemini-4-neon-low',
    planTier: 'pro',
    roleTag: 'Pro/Ultra/Team · Fast frontier pass',
    burnRating: 2,
    score: 39,
    engineering: 46,
    legal: 55,
    strategyAndOps: 54,
    financeAndAccounting: 54,
    cost: 1.02,
    minutes: 3.8,
    tps: 113,
  },
  {
    id: 'gemini-4-neon@medium',
    modelId: 'gemini-4-neon',
    name: 'Gemini 4 Neon',
    shortName: 'Neon',
    effort: 'medium',
    cliFlag: 'gemini-4-neon-medium',
    planTier: 'pro',
    roleTag: 'Pro/Ultra/Team · Mid-cost frontier reasoning',
    burnRating: 3,
    score: 51,
    engineering: 56,
    legal: 61,
    strategyAndOps: 61,
    financeAndAccounting: 60,
    cost: 3.58,
    minutes: 7.8,
    tps: 122,
  },
  {
    id: 'gemini-4-neon@high',
    modelId: 'gemini-4-neon',
    name: 'Gemini 4 Neon',
    shortName: 'Neon',
    effort: 'high',
    cliFlag: 'gemini-4-neon-high',
    planTier: 'pro',
    roleTag: 'Paid Pro/Ultra/Team default · Orchestrator planner',
    burnRating: 3,
    score: 57,
    engineering: 61,
    legal: 64,
    strategyAndOps: 66,
    financeAndAccounting: 64,
    cost: 4.36,
    minutes: 14.9,
    tps: 114,
  },
  {
    id: 'gemini-4-neon@xhigh',
    modelId: 'gemini-4-neon',
    name: 'Gemini 4 Neon',
    shortName: 'Neon',
    effort: 'xhigh',
    cliFlag: 'gemini-4-neon-xhigh',
    planTier: 'pro',
    roleTag: 'Highest Gemini AA capability · Deep architecture & research',
    burnRating: 4,
    score: 59,
    engineering: 64,
    legal: 66,
    strategyAndOps: 68,
    financeAndAccounting: 66,
    cost: 10.81,
    minutes: 24.1,
    tps: 109,
  },
  {
    id: 'gemini-4-carbon@low',
    modelId: 'gemini-4-carbon',
    name: 'Gemini 4 Carbon',
    shortName: 'Carbon',
    effort: 'low',
    cliFlag: 'gemini-4-carbon-low',
    planTier: 'pro',
    roleTag: 'Pro/Ultra/Team · Deliberate reasoning (Low)',
    burnRating: 4,
    score: 50,
    engineering: 55,
    legal: 56,
    strategyAndOps: 58,
    financeAndAccounting: 58,
    cost: 8.05,
    minutes: 21.8,
    tps: 71,
  },
  {
    id: 'gemini-4-carbon@medium',
    modelId: 'gemini-4-carbon',
    name: 'Gemini 4 Carbon',
    shortName: 'Carbon',
    effort: 'medium',
    cliFlag: 'gemini-4-carbon-medium',
    planTier: 'pro',
    roleTag: 'Pro/Ultra/Team · Highest non-hallucination rate (96%)',
    burnRating: 4,
    score: 53,
    engineering: 59,
    legal: 60,
    strategyAndOps: 58,
    financeAndAccounting: 59,
    cost: 7.45,
    minutes: 26.3,
    tps: 73,
  },
  {
    id: 'gemini-4-carbon@high',
    modelId: 'gemini-4-carbon',
    name: 'Gemini 4 Carbon',
    shortName: 'Carbon',
    effort: 'high',
    cliFlag: 'gemini-4-carbon-high',
    planTier: 'pro',
    roleTag: 'Pro/Ultra/Team · Strongest Gemini Terminal-Bench 4.1 (66.7%)',
    burnRating: 4,
    score: 55,
    engineering: 60,
    legal: 63,
    strategyAndOps: 62,
    financeAndAccounting: 62,
    cost: 8.75,
    minutes: 33.4,
    tps: 67,
  },
].map(Object.freeze));

const ttl = 12 * 60 * 60 * 1000;
const cachePrefix = 'rw.thermostat-antigravity.benchmark.v1.';
const memory = new Map();
const domainFields = ['legal', 'engineering', 'strategyAndOps', 'financeAndAccounting'];

function normalizeFeed(source, data) {
  if (!data?.rows || !Number.isFinite(data.updated) || data.updated <= 0 ||
    typeof data.date !== 'string' || data.date < snapshotDate || !/^\d{4}-\d{2}-\d{2}$/.test(data.date)) return null;
  const sourceDate = new Date(data.date);
  if (!Number.isFinite(sourceDate.getTime()) || sourceDate.toISOString().slice(0, 10) !== data.date) return null;

  const rows = {};
  for (const { id } of snapshot) {
    const row = Object.hasOwn(data.rows, id) ? data.rows[id] : null;
    if (Number.isFinite(row?.score) && row.score >= 0 && Number.isFinite(row.cost) && row.cost > 0) {
      const normalized = { score: row.score, cost: row.cost };
      for (const field of domainFields) {
        if (Number.isFinite(row[field]) && row[field] >= 0) normalized[field] = row[field];
      }
      rows[id] = normalized;
    }
  }
  const count = Object.keys(rows).length;
  if (!count) return null;
  return {
    rows,
    date: data.date,
    version: String(data.version || snapshotVersion),
    updated: data.updated,
    partial: count < snapshot.length,
  };
}

function readSaved(source) {
  const resident = memory.get(source);
  try {
    const disk = normalizeFeed(source, JSON.parse(localStorage.getItem(cachePrefix + source)));
    if (disk && (!resident || disk.updated > resident.updated)) return disk;
  } catch {
    // Storage may be blocked in private contexts; keep resident tab cache.
  }
  return resident;
}

function save(source, data) {
  memory.set(source, data);
  try {
    localStorage.setItem(cachePrefix + source, JSON.stringify(data));
  } catch {
    // Ignore storage quota / privacy failures.
  }
}

async function loadFeed(source, action) {
  let saved = readSaved(source);
  const age = Date.now() - saved?.updated;
  let notice = '';

  if (action !== 'check' || !(age >= 0 && age < ttl)) {
    try {
      const response = await fetch('/api/thermostat/' + source + '-gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Thermostat': '1' },
        body: JSON.stringify({ action }),
        cache: 'no-store',
        redirect: 'error',
        signal: AbortSignal.timeout(20000),
      });
      if (response.ok) {
        const result = await response.json();
        notice = typeof result.error === 'string' ? result.error : '';
        const data = normalizeFeed(source, result.data);
        saved = readSaved(source) || saved;
        if (data && (!saved || data.updated >= saved.updated)) {
          save(source, data);
          const state = data.partial ? 'partial' : result.connected === true && !result.cached ? 'live' : 'saved';
          return { data, status: { state, date: data.date, version: data.version, notice } };
        }
      }
    } catch {
      // Fall back to saved browser data or the verified Dec 30, 2026 snapshot.
    }
    saved = readSaved(source) || saved;
  }

  const state = saved ? (saved.partial ? 'partial' : 'saved') : 'snapshot';
  return {
    data: saved,
    status: {
      state,
      date: saved?.date || snapshotDate,
      version: saved?.version || snapshotVersion,
      notice,
    },
  };
}

export async function loadBenchmarks(action = 'check') {
  const requestedAction = action === 'refresh' ? 'refresh' : 'check';
  const aa = await loadFeed('aa', requestedAction);
  const rows = snapshot.map(row => ({
    ...row,
    ...aa.data?.rows[row.id],
  }));
  return { rows, aa: aa.status };
}
