const cacheKey='rw.thermostat.benchmark.v2.aa';
const stamp='AA v'+aaSnapshotVersion+' · Dec 21, 2026 (Pacific)';
const dateLabel=ts=>new Date(ts).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
const fields=['score','cost','legal','financeAndAccounting','strategyAndOps','engineering'];
let lastGood=null,busy=false;
function validFeed(data){
 if(!data?.rows || !Number.isFinite(data.updated) || data.updated<=0 || !(typeof data.date==='string' && data.date>=aaSnapshotDate) || !/^5\.\d+$/.test(String(data.version)) || Number(String(data.version).split('.')[1])<Number(aaSnapshotVersion.split('.')[1]))return false;
 return all.every(r=>{const d=data.rows[models[r.i].id+'@'+r.e];return Number.isFinite(d?.score)&&d.score>=0&&Number.isFinite(d.cost)&&d.cost>0&&fields.slice(2).every(f=>Number.isFinite(d[f])&&d[f]>=0)});
}
function drawFeed(answer){
 const data=validFeed(answer.data)?answer.data:null;
 if(data){
  lastGood=data;
  for(const r of all){const d=data.rows[models[r.i].id+'@'+r.e];r.liveAA=fields;for(const f of fields)r[f]=d[f]}
  if(page!=='sources')refresh(false);
 }
 const info=data?Object.keys(data.rows).length+' settings · AA v'+data.version+' · '+dateLabel(data.updated):'Using the bundled AA v'+aaSnapshotVersion+' snapshot.';
 const status=(answer.error?answer.error+' ':'')+info+(answer.cached?' · Saved results.':'');
 $('aaStatus').textContent=status;
 $('refreshAnnouncement').textContent=status;
 $('dataStamp').textContent=lastGood?'AA v'+lastGood.version+' · checked '+dateLabel(lastGood.updated):stamp;
 $('refreshTop').title=status;
}
function syncButtons(){
 for(const id of ['aaRefresh','refreshTop'])$(id).disabled=busy;
 $('refreshTopText').textContent=busy?'Refreshing…':'Refresh';
 $('refreshTop').setAttribute('aria-busy',String(busy));
}
async function connectFeed(action='check'){
 if(busy)return;
 busy=true;syncButtons();$('aaStatus').textContent='Checking Artificial Analysis…';$('refreshAnnouncement').textContent='Refreshing benchmark data.';
 try{
  let cached;
  try{cached=JSON.parse(localStorage.getItem(cacheKey))}catch{}
  if(validFeed(cached)&&(!lastGood||cached.updated>=lastGood.updated)){
   drawFeed({data:cached,cached:true});
   if(action==='check'&&Date.now()-cached.updated>=0&&Date.now()-cached.updated<43200000)return;
  }
  const response=await fetch('/api/thermostat/aa',{method:'POST',headers:{'Content-Type':'application/json','X-Thermostat':'1'},body:JSON.stringify({action}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(20000)});
  if(!response.ok)throw Error('Feed unavailable');
  const result=await response.json();
  if(result.connected&&validFeed(result.data)&&(!lastGood||result.data.updated>=lastGood.updated)){
   drawFeed(result);
   try{localStorage.setItem(cacheKey,JSON.stringify(result.data))}catch{}
  } else drawFeed({data:lastGood,cached:!!lastGood,error:result.error||'Refresh unavailable; previous benchmark retained.'});
  if(result.retryAfterMs>0){
   // Let users tap refresh again; the server enforces its own shared cache.
   $('refreshTop').title+=' · Provider updates are rate-limited.';
  }
 }catch{drawFeed({data:lastGood,cached:!!lastGood,error:'Connection unavailable. Previous figures retained.'})}
 finally{busy=false;syncButtons()}
}
$('aaRefresh').onclick=() => connectFeed('refresh');
$('refreshTop').onclick=() => connectFeed('refresh');
void connectFeed();
