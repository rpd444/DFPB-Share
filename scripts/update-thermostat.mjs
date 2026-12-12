// Daily refresh for Token Thermostat. Node 20+, no dependencies.
// Stamps the data file with today's date and, if ANTHROPIC_API_KEY is set, asks the
// Anthropic Models API which Claude models exist and records any that the grid does not cover.
// Token and price figures are an illustrative model and are NOT changed here; edit models.json by hand.
import { readFile, writeFile } from 'node:fs/promises';

const FILE = new URL('../token-thermostat/data/models.json', import.meta.url);
const data = JSON.parse(await readFile(FILE, 'utf8'));
const today = new Date().toISOString().slice(0, 10);
const key = process.env.ANTHROPIC_API_KEY;

let source = 'date stamp only (no ANTHROPIC_API_KEY set)';
let newModels = data.lastCheck?.newModels ?? [];

if (key) {
  try {
    const ids = [];
    let after = '';
    for (let i = 0; i < 10; i++) {
      const url = 'https://api.anthropic.com/v1/models?limit=100' + (after ? '&after_id=' + after : '');
      const res = await fetch(url, { headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01' } });
      if (!res.ok) throw new Error('Models API returned ' + res.status);
      const body = await res.json();
      ids.push(...body.data.map(m => m.id));
      if (!body.has_more) break;
      after = body.last_id;
    }
    const known = data.models.map(m => new RegExp(m.idPattern));
    const legacy = (data.legacyPatterns || []).map(p => new RegExp(p));
    newModels = ids.filter(id => id.startsWith('claude-') &&
      !known.some(r => r.test(id)) && !legacy.some(r => r.test(id))).sort();
    source = 'Anthropic Models API (' + ids.length + ' models listed)';
  } catch (e) {
    source = 'Models API check failed: ' + e.message + ' (kept previous result)';
    console.error(source);
  }
}

data.updated = today;
data.lastCheck = { date: today, source, newModels };
await writeFile(FILE, JSON.stringify(data, null, 2) + '\n');
console.log('Updated', today, '|', source, '| new models:', newModels.join(', ') || 'none');
