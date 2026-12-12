// Daily refresh for Token Thermostat. Node 20+, no dependencies.
// Usage:  AA_API_KEY=... node scripts/update-thermostat.mjs
//         node scripts/update-thermostat.mjs --from-files page1.json page2.json ...   (testing)
import { readFile, writeFile } from 'node:fs/promises';
import { fetchPages, buildData } from '../lib/aa.mjs';

const OUT = new URL('../token-thermostat/data/thermostat.json', import.meta.url);

let pages;
const i = process.argv.indexOf('--from-files');
if (i > -1) {
  pages = [];
  for (const f of process.argv.slice(i + 1)) pages.push(JSON.parse(await readFile(f, 'utf8')));
} else {
  const key = process.env.AA_API_KEY;
  if (!key) { console.error('AA_API_KEY is not set. Add it as a GitHub Actions secret.'); process.exit(1); }
  try { pages = await fetchPages(key); } catch (e) { console.error(e.message); process.exit(1); }
}

let prev = {};
try { prev = JSON.parse(await readFile(OUT, 'utf8')); } catch {}
let data;
try { data = buildData(pages); } catch (e) { console.error(e.message + '; leaving data unchanged.'); process.exit(1); }
delete data.pulledAt;   // keep the committed file stable between runs
data.benchleader = prev.benchleader ?? null;
await writeFile(OUT, JSON.stringify(data, null, 2) + '\n');
console.log('Updated', data.updated, data.models.map(m => m.name).join(', '));
