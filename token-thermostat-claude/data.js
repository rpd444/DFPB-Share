// Captured December 15, 2026 from the Artificial Analysis Intelligence Index
// v5 API (overall score and USD per benchmark task) and the BenchLeader v1.8
// Anthropic configurations feed (index by exact model and effort).
const snapshotDate = '2026-12-15';

export const snapshot = Object.freeze([
  { id: 'claude-haiku-5-5@low', name: 'Haiku 5.5', effort: 'low', score: 19, cost: 0.12, bl: 54.1 },
  { id: 'claude-haiku-5-5@medium', name: 'Haiku 5.5', effort: 'medium', score: 25, cost: 0.34, bl: 57.3 },
  { id: 'claude-haiku-5-5@high', name: 'Haiku 5.5', effort: 'high', score: 30, cost: 0.66, bl: 61.4 },
  { id: 'claude-haiku-5-5@xhigh', name: 'Haiku 5.5', effort: 'xhigh', score: 35, cost: 1.09, bl: 64.7 },
  { id: 'claude-haiku-5-5@max', name: 'Haiku 5.5', effort: 'max', score: 37, cost: 1.87, bl: 65.6 },
  { id: 'claude-sonnet-5-5@low', name: 'Sonnet 5.5', effort: 'low', score: 26, cost: 0.51, bl: 58.4 },
  { id: 'claude-sonnet-5-5@medium', name: 'Sonnet 5.5', effort: 'medium', score: 31, cost: 0.78, bl: 58.8 },
  { id: 'claude-sonnet-5-5@high', name: 'Sonnet 5.5', effort: 'high', score: 41, cost: 1.64, bl: 68.7 },
  { id: 'claude-sonnet-5-5@xhigh', name: 'Sonnet 5.5', effort: 'xhigh', score: 50, cost: 4.09, bl: 67.9 },
  { id: 'claude-sonnet-5-5@max', name: 'Sonnet 5.5', effort: 'max', score: 55, cost: 10.02, bl: 75.1 },
  { id: 'claude-opus-5-5@low', name: 'Opus 5.5', effort: 'low', score: 35, cost: 0.98, bl: 67.9 },
  { id: 'claude-opus-5-5@medium', name: 'Opus 5.5', effort: 'medium', score: 48, cost: 2.45, bl: 71.1 },
  { id: 'claude-opus-5-5@high', name: 'Opus 5.5', effort: 'high', score: 52, cost: 3.46, bl: 72.8 },
  { id: 'claude-opus-5-5@xhigh', name: 'Opus 5.5', effort: 'xhigh', score: 58, cost: 6.05, bl: 76.4 },
  { id: 'claude-opus-5-5@max', name: 'Opus 5.5', effort: 'max', score: 59, cost: 10.04, bl: 78.8 },
  { id: 'claude-fable-5-2@low', name: 'Fable 5.2', effort: 'low', score: 54, cost: 3.1, bl: 77.2 },
  { id: 'claude-fable-5-2@medium', name: 'Fable 5.2', effort: 'medium', score: 56, cost: 3.8, bl: 80.5 },
  { id: 'claude-fable-5-2@high', name: 'Fable 5.2', effort: 'high', score: 62, cost: 9.08, bl: 78.3 },
  { id: 'claude-fable-5-2@xhigh', name: 'Fable 5.2', effort: 'xhigh', score: 62, cost: 14.83, bl: 83.6 },
  { id: 'claude-fable-5-2@max', name: 'Fable 5.2', effort: 'max', score: 65, cost: 26.54, bl: 78.3 },
].map(Object.freeze));

const ttl = 12 * 60 * 60 * 1000;
const cachePrefix = 'rw.thermostat-claude.benchmark.v2.';
const memory = new Map();

function normalizeFeed(source, data) {
  if (!data?.rows || !Number.isFinite(data.updated) || data.updated <= 0 ||
    typeof data.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(data.date)) return null;
  const sourceDate = new Date(data.date);
  if (!Number.isFinite(sourceDate.getTime()) || sourceDate.toISOString().slice(0, 10) !== data.date) return null;

  const rows = {};
  for (const { id } of snapshot) {
    const row = Object.hasOwn(data.rows, id) ? data.rows[id] : null;
    if (source === 'aa') {
      if (Number.isFinite(row?.score) && row.score >= 0 &&
        Number.isFinite(row.cost) && row.cost > 0) {
        rows[id] = { score: row.score, cost: row.cost };
      }
    } else if (Number.isFinite(row?.bl) && row.bl >= 0) {
      rows[id] = { bl: row.bl };
    }
  }
  const count = Object.keys(rows).length;
  if (!count) return null;
  return { rows, date: data.date, updated: data.updated, partial: count < snapshot.length };
}

function readSaved(source) {
  const resident = memory.get(source);
  try {
    const disk = normalizeFeed(source, JSON.parse(localStorage.getItem(cachePrefix + source)));
    if (disk && (!resident || disk.updated > resident.updated)) return disk;
  } catch {
    // Storage can be disabled. The current tab still keeps its last result.
  }
  return resident;
}

function save(source, data) {
  memory.set(source, data);
  try {
    localStorage.setItem(cachePrefix + source, JSON.stringify(data));
  } catch {
    // A storage failure does not affect the current tab.
  }
}

async function loadFeed(source, action) {
  let saved = readSaved(source);
  const age = Date.now() - saved?.updated;

  if (action !== 'check' || !(age >= 0 && age < ttl)) {
    try {
      const response = await fetch('/api/thermostat/' + source + '-claude', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Thermostat': '1' },
        body: JSON.stringify({ action }),
        cache: 'no-store',
        redirect: 'error',
        signal: AbortSignal.timeout(20000),
      });
      if (response.ok) {
        const result = await response.json();
        const data = normalizeFeed(source, result.data);
        saved = readSaved(source) || saved;
        if (data && (!saved || data.updated >= saved.updated)) {
          save(source, data);
          const state = data.partial ? 'partial' : result.connected === true && !result.cached ? 'live' : 'saved';
          return { data, status: { state, date: data.date } };
        }
      }
    } catch {
      // A failed request only changes the status of the observations in use.
    }
    saved = readSaved(source) || saved;
  }

  const state = saved ? saved.partial ? 'partial' : 'saved' : 'snapshot';
  return { data: saved, status: { state, date: saved?.date || snapshotDate } };
}

export async function loadBenchmarks(action = 'check') {
  const requestedAction = action === 'refresh' ? 'refresh' : 'check';
  const [aa, bl] = await Promise.all([loadFeed('aa', requestedAction), loadFeed('bl', requestedAction)]);
  const rows = snapshot.map(row => ({
    ...row,
    ...aa.data?.rows[row.id],
    ...bl.data?.rows[row.id],
  }));
  return { rows, aa: aa.status, bl: bl.status };
}
