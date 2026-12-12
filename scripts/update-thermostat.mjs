// Daily refresh for Token Thermostat. Node 20+, no dependencies.
// Pulls Artificial Analysis (free API tier) and keeps, for the newest version of each Claude family,
// the Intelligence Index and the measured cost per task at every effort level.
// Usage:  AA_API_KEY=... node scripts/update-thermostat.mjs
//         node scripts/update-thermostat.mjs --from-files page1.json page2.json ...   (testing)
import { readFile, writeFile } from 'node:fs/promises';

const OUT = new URL('../token-thermostat/data/thermostat.json', import.meta.url);
const URL_BASE = 'https://artificialanalysis.ai/api/v2/language/models/free';
const FAMILIES = ['haiku', 'sonnet', 'opus', 'fable'];
const EFFORTS = ['low', 'medium', 'high', 'xhigh', 'max'];

async function loadPages() {
  const i = process.argv.indexOf('--from-files');
  if (i > -1) {
    const pages = [];
    for (const f of process.argv.slice(i + 1)) pages.push(JSON.parse(await readFile(f, 'utf8')));
    return pages;
  }
  const key = process.env.AA_API_KEY;
  if (!key) { console.error('AA_API_KEY is not set. Add it as a GitHub Actions secret.'); process.exit(1); }
  const pages = [];
  for (let p = 1; p <= 10; p++) {
    const res = await fetch(`${URL_BASE}?page=${p}`, { headers: { 'x-api-key': key } });
    if (!res.ok) { console.error('Artificial Analysis returned ' + res.status + ' on page ' + p); process.exit(1); }
    const body = await res.json();
    pages.push(body);
    if (!body.pagination?.has_more) break;
  }
  return pages;
}

const pages = await loadPages();
const rows = pages.flatMap(p => p.data);
const indexVersion = pages[0].intelligence_index_version ?? null;

// slug examples: claude-sonnet-5-5-high, claude-opus-5-5 (no suffix = max), claude-fable-5-1-xhigh
const re = /^claude-(haiku|sonnet|opus|fable)-(\d+(?:-\d+)?)(?:-(low|medium|high|xhigh))?$/;
const found = {};   // family -> version string -> { effort -> {aa, cost}, price }
for (const m of rows) {
  if (m.model_creator?.name !== 'Anthropic') continue;
  const hit = re.exec(m.slug);
  if (!hit) continue;
  const [, fam, ver, eff] = hit;
  const idx = m.evaluations?.artificial_analysis_intelligence_index;
  const cost = m.artificial_analysis_intelligence_index_cost?.cost_per_task?.total_cost;
  if (idx == null || cost == null) continue;
  const v = ver.replace('-', '.');
  found[fam] ??= {};
  found[fam][v] ??= { price: m.pricing?.price_1m_output_tokens ?? null, efforts: {} };
  found[fam][v].efforts[eff ?? 'max'] = { aa: idx, cost };
}

const models = [];
for (const fam of FAMILIES) {
  const versions = Object.keys(found[fam] ?? {}).sort((a, b) => parseFloat(b) - parseFloat(a));
  if (!versions.length) continue;
  const v = versions[0];
  const name = fam[0].toUpperCase() + fam.slice(1) + ' ' + v;
  models.push({ id: `claude-${fam}-${v.replace('.', '-')}`, family: fam, version: v, name,
    outputPrice: found[fam][v].price, efforts: found[fam][v].efforts });
}
if (!models.length) { console.error('No Claude models with scores found; leaving data unchanged.'); process.exit(1); }

let prev = {};
try { prev = JSON.parse(await readFile(OUT, 'utf8')); } catch {}
const data = {
  updated: new Date().toISOString().slice(0, 10),
  source: { name: 'Artificial Analysis', url: 'https://artificialanalysis.ai/', indexVersion },
  efforts: EFFORTS,
  models,
  benchleader: prev.benchleader ?? null
};
await writeFile(OUT, JSON.stringify(data, null, 2) + '\n');
console.log('Updated', data.updated, models.map(m => m.name).join(', '));
