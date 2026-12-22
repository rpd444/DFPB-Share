// Captured December 22, 2026 (UTC) from Artificial Analysis Intelligence Index
// v5.1 free API (score, USD per benchmark task, exact model UUID) and
// BenchLeader v1.9 public per-effort model tables (https://www.benchleader.com).
export const snapshotDate = '2026-12-22';

export const snapshot = Object.freeze([
  { id: 'claude-haiku-5-5@low', name: 'Haiku 5.5', effort: 'low', score: 17, cost: 0.18, bl: 52.6 },
  { id: 'claude-haiku-5-5@medium', name: 'Haiku 5.5', effort: 'medium', score: 22, cost: 0.46, bl: 55 },
  { id: 'claude-haiku-5-5@high', name: 'Haiku 5.5', effort: 'high', score: 26, cost: 0.84, bl: 59.7 },
  { id: 'claude-haiku-5-5@xhigh', name: 'Haiku 5.5', effort: 'xhigh', score: 31, cost: 1.33, bl: 61.7 },
  { id: 'claude-haiku-5-5@max', name: 'Haiku 5.5', effort: 'max', score: 34, cost: 2.28, bl: 63 },
  { id: 'claude-sonnet-5-6@low', name: 'Sonnet 5.6', effort: 'low', score: 46, cost: 0.56, bl: 76.5 },
  { id: 'claude-sonnet-5-6@medium', name: 'Sonnet 5.6', effort: 'medium', score: 49, cost: 0.74, bl: 79.5 },
  { id: 'claude-sonnet-5-6@high', name: 'Sonnet 5.6', effort: 'high', score: 54, cost: 1.42, bl: 83 },
  { id: 'claude-sonnet-5-6@xhigh', name: 'Sonnet 5.6', effort: 'xhigh', score: 57, cost: 2.83, bl: 84.6 },
  { id: 'claude-sonnet-5-6@max', name: 'Sonnet 5.6', effort: 'max', score: 59, cost: 7.89, bl: 80.6 },
  { id: 'claude-opus-5-6@low', name: 'Opus 5.6', effort: 'low', score: 59, cost: 1.44, bl: 86.3 },
  { id: 'claude-opus-5-6@medium', name: 'Opus 5.6', effort: 'medium', score: 59, cost: 1.62, bl: 86.7 },
  { id: 'claude-opus-5-6@high', name: 'Opus 5.6', effort: 'high', score: 61, cost: 2.2, bl: 86.8 },
  { id: 'claude-opus-5-6@xhigh', name: 'Opus 5.6', effort: 'xhigh', score: 62, cost: 3.48, bl: 87.6 },
  { id: 'claude-opus-5-6@max', name: 'Opus 5.6', effort: 'max', score: 65, cost: 11.56, bl: 86 },
  { id: 'claude-fable-5-2@low', name: 'Fable 5.2', effort: 'low', score: 51, cost: 3.74, bl: 76.8 },
  { id: 'claude-fable-5-2@medium', name: 'Fable 5.2', effort: 'medium', score: 54, cost: 4.61, bl: 79.3 },
  { id: 'claude-fable-5-2@high', name: 'Fable 5.2', effort: 'high', score: 58, cost: 11, bl: 78.7 },
  { id: 'claude-fable-5-2@xhigh', name: 'Fable 5.2', effort: 'xhigh', score: 59, cost: 18.26, bl: 84.6 },
  { id: 'claude-fable-5-2@max', name: 'Fable 5.2', effort: 'max', score: 62, cost: 32.63, bl: 77.3 },
].map(Object.freeze));

const ttl = 12 * 60 * 60 * 1000;
const cachePrefix = 'rw.thermostat-claude.benchmark.v3.';
const memory = new Map();

function normalizeFeed(source, data) {
  if (!data?.rows || !Number.isFinite(data.updated) || data.updated <= 0 ||
    typeof data.date !== 'string' || data.date < snapshotDate || !/^\d{4}-\d{2}-\d{2}$/.test(data.date)) return null;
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
