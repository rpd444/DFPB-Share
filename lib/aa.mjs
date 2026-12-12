// Shared by the daily GitHub job and the Refresh button (api/refresh.js).
// Reads Artificial Analysis (free API tier) and keeps, for the newest version of each Claude
// family, the Intelligence Index and measured cost per task at every effort level.
const URL_BASE = 'https://artificialanalysis.ai/api/v2/language/models/free';
const FAMILIES = ['haiku', 'sonnet', 'opus', 'fable'];
export const EFFORTS = ['low', 'medium', 'high', 'xhigh', 'max'];

export async function fetchPages(key) {
  const pages = [];
  for (let p = 1; p <= 10; p++) {
    const res = await fetch(`${URL_BASE}?page=${p}`, { headers: { 'x-api-key': key } });
    if (!res.ok) {
      let detail = '';
      try { detail = (await res.text()).slice(0, 200); } catch {}
      throw new Error('Artificial Analysis returned ' + res.status + ' on page ' + p + (detail ? ': ' + detail : '') + ' (key length ' + String(key).length + ')');
    }
    const body = await res.json();
    pages.push(body);
    if (!body.pagination?.has_more) break;
  }
  return pages;
}

// slug examples: claude-sonnet-5-5-high, claude-opus-5-5 (no suffix = max), claude-fable-5-1-xhigh
const re = /^claude-(haiku|sonnet|opus|fable)-(\d+(?:-\d+)?)(?:-(low|medium|high|xhigh))?$/;

export function buildData(pages) {
  const rows = pages.flatMap(p => p.data);
  const indexVersion = pages[0]?.intelligence_index_version ?? null;
  const found = {};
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
    models.push({ id: `claude-${fam}-${v.replace('.', '-')}`, family: fam, version: v,
      name: fam[0].toUpperCase() + fam.slice(1) + ' ' + v,
      outputPrice: found[fam][v].price, efforts: found[fam][v].efforts });
  }
  if (!models.length) throw new Error('No Claude models with scores found');
  return {
    updated: new Date().toISOString().slice(0, 10),
    pulledAt: new Date().toISOString(),
    source: { name: 'Artificial Analysis', url: 'https://artificialanalysis.ai/', indexVersion },
    efforts: EFFORTS,
    models
  };
}
