const feeds={aa:null};
const original=new Map(all.map(r=>[r.id,{...r}]));
const dateLabel=ts=>new Date(ts).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
function drawFeed(id,answer){
 const data=answer.data;
 const msg=$(id+'Status');
 if(data?.rows){
   feeds[id]=data;
   for(const r of all){
    const d=data.rows[models[r.i].id+'@'+r.e], originalRow=original.get(r.id);
     r.liveAA=Object.keys(d||{});
     for(const f of ['score','cost','legal','financeAndAccounting','strategyAndOps','engineering'])r[f]=d?.[f]??originalRow[f]
   }
   if(page!=='sources')refresh(false);
 }
 const prefix=answer.connected?'Connected. ':'';
 const desc=data?Object.keys(data.rows).length+' matched settings · Index v'+data.version+' · '+'Retrieved '+dateLabel(data.updated)+'.':'Using the built-in snapshot.';
 msg.textContent=(data?.limited?'Top 100 feed. Other scored settings use the original snapshot. ':'')+(answer.error?answer.error+' ':'')+prefix+desc+(answer.cached&&answer.connected?' Using saved results.':'');
 $('aaOriginal').hidden=!answer.snapshot;
 $('aaRefresh').hidden=false;
 $('dataStamp').textContent=(feeds.aa?'AA checked '+dateLabel(feeds.aa.updated):'AA snapshot · Dec 14, 2026');
}
async function connectFeed(id,action='check'){
 const controls=[$(id+'Refresh')];
 controls.forEach(b=>b.disabled=true);
 $(id+'Status').textContent='Checking the provider…';
 const key='rw.thermostat.benchmark.v1.'+id;
 let cached;
 try{cached=JSON.parse(localStorage.getItem(key))}catch{}
 if(cached?.rows && Number.isFinite(cached.updated)){
   drawFeed(id,{connected:true,data:cached,cached:true});
   if(action==='check' && Date.now()-cached.updated>=0 && Date.now()-cached.updated<43200000){controls[0].disabled=false;return}
 }
 const body={action};
 try{
  const r=await fetch('/api/thermostat/'+id,{method:'POST',headers:{'Content-Type':'application/json','X-Thermostat':'1'},body:JSON.stringify(body),cache:'no-store'});
  const result=await r.json();
  if(result.connected===undefined)throw Error();
  if(result.data && result.connected){try{localStorage.setItem(key,JSON.stringify(result.data))}catch{}}
  if(!result.data && cached?.rows){
   result.data=cached;
   result.error='Refresh unavailable. Showing the last saved benchmark.';
  }
  drawFeed(id,result);
  if(result.retryAfterMs>0){
   controls[0].dataset.blocked='true';
   setTimeout(()=>{delete controls[0].dataset.blocked;controls[0].disabled=false},Math.min(result.retryAfterMs,2147483647))
  }
 }catch{$(id+'Status').textContent='Connection unavailable. The displayed data is unchanged.'}
 finally{controls.forEach(b=>b.disabled=!!b.dataset.blocked)}
}
for(const id of ['aa']){
 $(id+'Refresh').onclick=()=>connectFeed(id,'refresh');
 connectFeed(id)
}
