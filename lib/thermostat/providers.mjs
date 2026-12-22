import gptConfigs from './ids.json' with { type: 'json' };
import claudeConfigs from './claude-ids.json' with { type: 'json' };

const gpt = {
  configs: gptConfigs,
  allowed: new Set(Object.values(gptConfigs).map(([id]) => id)),
  developer: 'OpenAI',
  allowPartial: false,
  snapshotNotice: 'Artificial Analysis · 28 settings from Dec 14, 2026. Live updates require a server API key.'
};
const claude = {
  configs: claudeConfigs,
  allowed: new Set(Object.values(claudeConfigs).map(([id]) => id)),
  developer: 'Anthropic',
  allowPartial: true,
  snapshotNotice: `Artificial Analysis · ${Object.keys(claudeConfigs).length} Claude settings from Dec 22, 2026 (UTC). Live updates require a server API key.`
};
const sources = {
  aa: { provider: artificial, settings: gpt },
  bl: { provider: bench, settings: gpt },
  'aa-claude': { provider: artificial, settings: claude },
  'bl-claude': { provider: bench, settings: claude }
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
async function bench(settings){
  const {allowed, developer, allowPartial} = settings;
  try{return await configurations(settings)}catch(err){
    const detail=['format','partial','network unavailable','outbound access restricted','DNS unavailable','fetch unavailable','timeout','unexpected response'].includes(err.message)||/^HTTP [0-9]+$/.test(err.message)?err.message:'invalid response';
    try{
     const p=await fetchJson('https://www.benchleader.com/data/leaderboard.json',{headers:{Accept:'application/json'}});
     if(!/^\d{4}-\d{2}-\d{2}$/.test(p.as_of)||!Array.isArray(p.rows))throw Error('format');
     const rows={};
     for(const r of p.rows){
       const k=r.configuration_id;
       if(!allowed.has(k)||r.provider!==developer||r.effort!==k.split('@')[1]||!numeric(r.index))continue;
       if(allowPartial&&rows[k])throw Error('format');
       rows[k]={bl:r.index,ci:numeric(r.index_ci)?r.index_ci:null}
     }
     if(Object.keys(rows).length<(allowPartial?1:8))throw Error('partial');
     return {date:p.as_of,version:String(p.index_version).slice(0,15),rows,limited:true}
    }catch(e){
     const fix=['partial','format','timeout','network unavailable','outbound access restricted','DNS unavailable','fetch unavailable','unexpected response'].includes(e.message)||/^HTTP [0-9]+$/.test(e.message)?e.message:'invalid response';
     throw Object.assign(Error('provider'),{notice:'BenchLeader was unavailable (configurations: '+detail+', leaderboard: '+fix+').'})
    }
  }
}
const numeric=n=>Number.isFinite(n)&&n>=0&&n<=200;
async function configurations({allowed, developer, allowPartial}){
  let next=0, date, version, seen=0,total;
  const rows={};
  for(let i=0;i<6;i++){
    const json=await fetchJson('https://www.benchleader.com/mcp',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json, text/event-stream'},body:JSON.stringify({jsonrpc:'2.0',id:i+1,method:'tools/call',params:{name:'get_leaderboard',arguments:{developer,configurations:true,limit:100,offset:next}}})});
    const p=json.result?.structuredContent?.rows?json.result.structuredContent:JSON.parse(json.result.content[0].text);
    if(!Array.isArray(p.rows)||!/^\d{4}-\d{2}-\d{2}$/.test(p.as_of)||p.offset!==next||i&&(p.as_of!==date||p.index_version!==version||p.total!==total))throw Error('format');
    date=p.as_of;version=p.index_version;total=p.total;
    for(const r of p.rows){
      const k=r.model_id+'@'+r.effort;
      if(!allowed.has(k)||r.configuration_id!==k||r.developer!==developer||!numeric(r.index))continue;
      if(rows[k])throw Error('format');
      rows[k]={bl:r.index,ci:numeric(r.index_ci)?r.index_ci:null}
    }
    seen+=p.rows.length;
    const matched=Object.keys(rows).length;
    if(p.next_offset==null&&seen===total&&matched>=(allowPartial?1:10)){
      const result={date,version:String(version).slice(0,15),rows};
      return allowPartial&&matched<allowed.size?{...result,limited:true}:result;
    }
    if(!Number.isInteger(p.next_offset)||p.next_offset<=next)throw Error('format');
    next=p.next_offset;
  }
  throw Error('partial')
}

async function artificial({configs, allowed, allowPartial}, apiKey) {
  const rows = {};
  let version, pages;
  for (let i = 1; i <= 12; i++) {
    const p = await fetchJson('https://artificialanalysis.ai/api/v2/language/models/free?page=' + i, {
      headers: { Accept: 'application/json', 'x-api-key': apiKey },
      cache: 'no-store'
    });
    if(!Array.isArray(p.data)||p.pagination?.page!==i||!/^5(\.\d+)*$/.test(String(p.intelligence_index_version)))throw Error('format');
    if(i>1&&(pages!==p.pagination.total_pages||version!==p.intelligence_index_version))throw Error('partial');
    pages=p.pagination.total_pages;version=p.intelligence_index_version;
    for(const r of p.data){
      if(!Object.hasOwn(configs,r.id))continue;
      const [id]=configs[r.id], cost=r.artificial_analysis_intelligence_index_cost?.cost_per_task?.total_cost;
      if(!Number.isFinite(cost)||cost<=0||cost>10000||!numeric(r.evaluations?.artificial_analysis_intelligence_index))continue;
      if(rows[id])throw Error('format');
      rows[id]={score:+r.evaluations.artificial_analysis_intelligence_index.toFixed(1),cost:+cost.toFixed(4)}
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
    const request = provider === artificial ? artificial(settings, process.env.AA_API_KEY) : bench(settings);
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
