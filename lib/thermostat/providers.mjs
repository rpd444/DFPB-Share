import gptConfigs from './ids.json' with { type: 'json' };
import claudeConfigs from './claude-ids.json' with { type: 'json' };
import geminiConfigs from './gemini-ids.json' with { type: 'json' };

const geminiNameRe = /^Gemini(?:\s+4)?\s+(Helium|Hydrogen|Neon|Carbon)\s*\((minimal|low|medium|high|xhigh)\b/i;
function resolveGeminiId(record) {
  if (Object.hasOwn(geminiConfigs, record.id)) return geminiConfigs[record.id][0];
  if (record.slug && Object.hasOwn(geminiConfigs, record.slug)) return geminiConfigs[record.slug][0];
  if (record.model_creator?.name !== 'Google') return null;
  const hit = geminiNameRe.exec(String(record.name || '').trim());
  if (!hit) return null;
  const family = hit[1].toLowerCase();
  const effort = hit[2].toLowerCase();
  const modelKey = family === 'helium' ? 'gemini-helium' : `gemini-4-${family}`;
  return `${modelKey}@${effort}`;
}

const gpt = {
  configs: gptConfigs,
  allowed: new Set(Object.values(gptConfigs).map(([id]) => id)),
  allowPartial: false,
  snapshotNotice: 'Artificial Analysis · 22 settings from Dec 21, 2026 (Pacific). Live updates require a server API key.'
};
const claude = {
  configs: claudeConfigs,
  allowed: new Set(Object.values(claudeConfigs).map(([id]) => id)),
  allowPartial: true,
  snapshotNotice: `Artificial Analysis · ${Object.keys(claudeConfigs).length} Claude settings from Dec 22, 2026 (UTC). Live updates require a server API key.`
};
const gemini = {
  configs: geminiConfigs,
  resolveId: resolveGeminiId,
  allowed: new Set(Object.values(geminiConfigs).map(([id]) => id)),
  allowPartial: true,
  includeDomains: true,
  snapshotNotice: 'Artificial Analysis · 16 Gemini settings from Dec 30, 2026 (UTC). Live updates require a server API key.'
};
const sources = {
  aa: { provider: artificial, settings: gpt },
  'aa-claude': { provider: artificial, settings: claude },
  'aa-gemini': { provider: artificial, settings: gemini },
};
export function supportsFeed(source) {
  return Object.hasOwn(sources, source);
}

async function fetchJson(url,params){
  const ctrl=new AbortController();
  const timer=setTimeout(()=>ctrl.abort(),13000);
  try{
    const res=await fetch(url,{...params,redirect:'manual',signal:ctrl.signal});
    if(!res.ok)throw Error('HTTP '+res.status);
    const text=await res.text();
    const payload=text.startsWith('event:')||text.startsWith('data:')?text.split('\n').find(l=>l.startsWith('data:'))?.slice(5):text;
    try{return JSON.parse(payload)}catch{throw Error('unexpected response')}
  }catch(e){
    if(/^HTTP [0-9]+$/.test(e.message)||e.message==='unexpected response')throw e;
    const msg=String(e.message);
    const why=/disabled|not allowed|prohibited|not permitted|not supported|blocked|denied/i.test(msg)?'outbound access restricted':/dns|resolve/i.test(msg)?'DNS unavailable':/fetch is not|undefined/i.test(msg)?'fetch unavailable':'network unavailable';
    throw Error(ctrl.signal.aborted?'timeout':why);
  }finally{clearTimeout(timer)}
}
const numeric=n=>Number.isFinite(n)&&n>=0&&n<=200;

async function artificial({configs, resolveId, allowed, allowPartial, includeDomains}, apiKey) {
  const rows = {};
  let version, pages;
  const domains={legal:'legal',engineering:'engineering',strategyAndOps:'strategy_and_ops',financeAndAccounting:'finance_and_accounting'};
  for (let i = 1; i <= 12; i++) {
    const p = await fetchJson('https://artificialanalysis.ai/api/v2/language/models/free?page=' + i, {
      headers: { Accept: 'application/json', 'x-api-key': apiKey },
      cache: 'no-store'
    });
    if(!Array.isArray(p.data)||p.pagination?.page!==i||!/^5(\.\d+)*$/.test(String(p.intelligence_index_version)))throw Error('format');
    if(i>1&&(pages!==p.pagination.total_pages||version!==p.intelligence_index_version))throw Error('partial');
    pages=p.pagination.total_pages;version=p.intelligence_index_version;
    for(const r of p.data){
      const id = resolveId ? resolveId(r) : (Object.hasOwn(configs,r.id) ? configs[r.id][0] : null);
      if(!id || !allowed.has(id))continue;
      const cost=r.artificial_analysis_intelligence_index_cost?.cost_per_task?.total_cost;
      if(!Number.isFinite(cost)||cost<=0||cost>10000||!numeric(r.evaluations?.artificial_analysis_intelligence_index))continue;
      if(rows[id]){
        if(resolveId)continue;
        throw Error('format');
      }
      const row={score:+r.evaluations.artificial_analysis_intelligence_index.toFixed(1),cost:+cost.toFixed(4)};
      if(!allowPartial || includeDomains){
        for(const [key,field] of Object.entries(domains)){const value=r.evaluations['artificial_analysis_'+field+'_index'];if(numeric(value))row[key]=+value.toFixed(1);}
        if(!allowPartial && Object.keys(row).length!==6)continue;
      }
      rows[id]=row;
    }
    if(p.pagination.has_more===false&&i===pages){
      const matched=Object.keys(rows).length;
      if(matched===0||(!allowPartial&&matched!==allowed.size))throw Error('partial');
      const result={date:new Date().toISOString().slice(0,10),version:String(version),rows};
      return matched<allowed.size?{...result,limited:true}:result;
    }
  }
  throw Error('partial')
}

// Cache only numeric public benchmark observations. No task inputs go upstream.
const pending = new Map();
const cache = new Map();
export async function readFeed(source, refresh) {
  if (!supportsFeed(source)) throw Error('unknown provider');
  const {provider, settings} = sources[source];
  if (provider === artificial && !process.env.AA_API_KEY) {
    return {connected:false, snapshot:true, error:settings.snapshotNotice};
  }
  const existing = cache.get(source);
  const age = Date.now() - existing?.updated;
  if (age < (refresh ? 1800000 : 43200000)) {
    return {connected:true, data:existing, cached:true, retryAfterMs:Math.max(0,1800000-age)};
  }
  if (!pending.has(source)) {
    const request = artificial(settings, process.env.AA_API_KEY);
    pending.set(source,request.then(result=>{
      const data = {...result,updated:Date.now()};
      cache.set(source,data);
      return {connected:true, data, retryAfterMs:1800000};
    }).catch(()=>({
      connected:false, data:existing, error:'Provider unavailable. Previous data retained.'
    })).finally(()=>pending.delete(source)));
  }
  return pending.get(source);
}
