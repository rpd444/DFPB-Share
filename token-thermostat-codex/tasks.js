(()=>{
'use strict';
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fmt=n=>count(Math.round(n)),money=n=>isFinite(n)?cash(n):'Unavailable',usage=r=>money(r.ec)+' · '+fmt(r.et)+' tokens',rankName=['Start here','Step up','Maximum'];
let task=catalog[4],s={...scenarioDefaults},pane='plan',pinned=false,logs={},plan;
const generalTask={ id:'', name:'Described work', detail:'Provisional estimate from your description, not a selected catalog activity.', ratings:Array(8).fill(0), check:'Verify the result against your stated objective and any material risks.' };
const manualGenericTask={...generalTask,name:'Manual capability target',detail:'Transferred from Guide without selecting a catalog activity. No task-specific trial history applied.'};
let estimateTimer, appliedQuery='', inferredBaseline=null, queryBand=null, manualId=5, manualScenario={...scenarioDefaults};
const confidenceNote=band=>(band.confidence==='low'?'Low confidence; add the action and scope.':'Provisional estimate.')+' '+(band.reason||'No specific activity matched.');
const key='thermostat.trials.v2';
let saved=true;
try{
 const existing=localStorage.getItem(key);
 if(existing)logs=JSON.parse(existing)||{};
 else{
  const prior=JSON.parse(localStorage.getItem('thermostat.trials.v1'))||{};
  for(const [scenario,entries] of Object.entries(prior)){
   logs[scenario]={};
   for(const [id,value] of Object.entries(entries)){
    if(/^[012]-/.test(id))logs[scenario][id]=value;
    else if(/^4-(low|medium|high|xhigh|max)$/.test(id))logs[scenario][id.replace(/^4-/,'3-')]=value;
   }
  }
  // Preserve v1 as a historical backup, especially legacy Astra trials.
  localStorage.setItem(key,JSON.stringify(logs));
 }
}catch{saved=false}
const el=(id,html)=>$(id).innerHTML=html,txt=(id,x)=>$(id).textContent=x;
const picker=groups.map(g=>'<optgroup label="'+esc(g)+'">'+catalog.filter(t=>t.group===g).map(t=>'<option value="'+t.id+'">'+esc(t.name)+'</option>').join('')+'</optgroup>').join('');
$('tryLetter').onclick=()=>{s={...scenarioDefaults};choose(5,{...scenarioDefaults,complexity:2})};
el('whichTask','<option value="" disabled>Described work</option>'+picker);el('quickTask','<option value="">Choose from 40 tasks…</option>'+picker);
el('category','<option value="">All categories</option>'+groups.map(g=>'<option>'+esc(g)+'</option>').join(''));
const showPane=p=>{
 pane=p;
 document.querySelectorAll('[data-pane]').forEach(b=>{let on=b.dataset.pane===p;b.setAttribute('aria-pressed',on);$(b.dataset.pane).hidden=!on});
 if(p==='list')library();
 if(p==='study'&&!$('study').children.length)study();
};
document.querySelectorAll('[data-pane]').forEach(b=>b.onclick=()=>showPane(b.dataset.pane));
function choose(id,preset=scenarioDefaults,keep=false){
 clearTimeout(estimateTimer);appliedQuery='';inferredBaseline=null;queryBand=null;
 task=catalog[id-1];s={...preset,objective:s.objective,dollars:s.dollars,tokens:s.tokens,requireObserved:s.requireObserved};manualId=id;manualScenario={...s};pinned=false;
 if(!keep){$('suggestions').hidden=true;$('request').value=''}
 showPane('plan');sync();render();loadTrial(true);
 if(page!=='tasks')location.hash='tasks';else if(!keep)$('tasks').scrollIntoView({block:'start'});
}
// Carry the guide's activity and priority into the advanced planner.
window.planFromGuide=(id,target,objective)=>{
 const base=taskTarget(catalog[id-1],scenarioDefaults).suggested;
 s={...scenarioDefaults,delta:target-ThermoV2.profile(catalog[id-1].name).opt,tolerance:0,objective};
 choose(id,s)
};
$('whichTask').onchange=e=>{if(e.target.value)choose(+e.target.value)};
$('quickTask').onchange=e=>{if(e.target.value)choose(+e.target.value);else{pinned=false;markPlan()}};
document.querySelector('.describeLink').onclick=()=>{showPane('plan');setTimeout(()=>$('request').focus(),80)};
function previewRange(){
 const band=queryBand||ThermoV2.profile(task.name);
 ThermoV2.paint($('taskRange'),band,band.opt);
 return band;
}
function showMatches(query) {
 const matches=(ThermoV2.suggestTasks?.(query)||[]).slice(0,5);
 const message=confidenceNote(queryBand)+(matches.length?' Related activities (select to estimate that activity):':' Choose a catalog activity if you want to record task-specific trials.');
 el('suggestions','<div>'+esc(message)+'</div>'+matches.map((item,i)=>'<button type="button" class="match" data-match="'+i+'">'+esc(typeof item==='string'?item:item.name)+'</button>').join(''));
 $('suggestions').hidden=false;
 $('suggestions').querySelectorAll('button').forEach(b=>b.onclick=()=>{
 const item=matches[+b.dataset.match]; const name=typeof item==='string'?item:item.name;
 const manual=catalog.find(t=>t.name.toLowerCase()===name.toLowerCase());
 if(manual)choose(manual.id);else{$('request').value=name;estimateRequest();$('request').focus()}
 });
}
function estimateRequest(){
 clearTimeout(estimateTimer);
 const query=$('request').value.trim();
 if(!query){s.requireObserved=manualScenario.requireObserved;choose(manualId,manualScenario);return}
 if(!queryBand) { manualId=task.id; manualScenario={...s}; }
 queryBand=ThermoV2.profile(query);
 inferredBaseline=inferScenario(query);
 appliedQuery=query;
 const prior=s;
 task=generalTask;
 s={...inferredBaseline,tolerance:0,delta:0,objective:prior.objective,dollars:prior.dollars,tokens:prior.tokens,requireObserved:false};
 pinned=false;
 sync();render();loadTrial(true);
 showMatches(query);
}
// Explicit transfer of a description from the Guide, not a catalog selection.
window.planDescriptionFromGuide=(description,target,objective)=>{
 clearTimeout(estimateTimer);
 $('request').value=description;
 s.objective=objective;
 estimateRequest();
 if(queryBand && Number.isFinite(target) && target!==queryBand.opt){
   s.delta=target-queryBand.opt;
   render();loadTrial(true);
 }
 showPane('plan');
 if(page!=='tasks')location.hash='tasks';
 else $('tasks').scrollIntoView({block:'start'});
};
// An expressly chosen Guide target without a task must not be mapped to a
// catalog task or mixed with its stored trials.
window.planManualFromGuide=(target,objective)=>{
 clearTimeout(estimateTimer);
 if(!queryBand){manualId=task.id;manualScenario={...s}}
 const prior=s;
 queryBand=ThermoV2.profile('',3,target);
 inferredBaseline={...scenarioDefaults};
 appliedQuery='';
 task=manualGenericTask;
 s={...scenarioDefaults,tolerance:0,delta:0,objective,dollars:prior.dollars,tokens:prior.tokens,requireObserved:false};
 $('request').value='';
 $('suggestions').hidden=true;
 pinned=false;
 showPane('plan');sync();render();loadTrial(true);
 if(page!=='tasks')location.hash='tasks';
 else $('tasks').scrollIntoView({block:'start'});
};
function queueRequest(event){
 clearTimeout(estimateTimer);
 if(event?.isComposing)return;
 const query=$('request').value.trim();
 if(!query){if(appliedQuery)estimateRequest();else{$('suggestions').hidden=true;render()}return}
 // A returned-to query still needs the pending status and suggestions refreshed.
 txt('suggestions','Updating estimate… Previous recommendation shown.');
 $('suggestions').hidden=false;
 txt('taskStatus','Updating estimate');
 estimateTimer=setTimeout(estimateRequest,120);
}
$('request').addEventListener('input',queueRequest);
$('request').addEventListener('compositionend',queueRequest);
$('ask').onsubmit=e=>{e.preventDefault();if(!$('request').value.trim()&&task===manualGenericTask)return;estimateRequest()};
function sync(){
 $('whichTask').value=task.id;
 $('observed').disabled=!!queryBand;
 for(const k of ['complexity','stakes','volume'])$(k).selectedIndex=s[k];
 $('objective').value=s.objective;$('budget').value=s.dollars||'';$('tokenBudget').value=s.tokens||'';$('observed').checked=s.requireObserved;
}
for(const k of ['complexity','stakes','volume'])$(k).onchange=()=>{s[k]=$(k).selectedIndex;s.delta=0;render();loadTrial(true)};
$('objective').onchange=()=>{s.objective=$('objective').value;render()};
$('threshold').oninput=()=>{s.delta+=+$('threshold').value-plan.target;render()};
$('tolerance').oninput=()=>{s.tolerance=+$('tolerance').value;render()};
$('resetTask').onclick=()=>{
 const baseline=inferredBaseline||scenarioDefaults;
 for(const key of ['complexity','stakes','volume'])s[key]=baseline[key];
 s.delta=0;s.tolerance=queryBand?0:2;sync();render();loadTrial(true)
};
for(const [id,k] of [['budget','dollars'],['tokenBudget','tokens']])$(id).oninput=()=>{if($(id).validity.valid){s[k]=+$(id).value;render()}};
$('observed').onchange=()=>{s.requireObserved=$('observed').checked;render()};
function chart(){
 const pts=plan.options.slice().sort(plan.sort);
 if(!pts.length){el('curve','<p class="emptyChart">No observations fit these limits.</p>');txt('chartRead','');txt('curveText','Change a budget or add recorded results below.');return}
 const val=r=>axisValue(r,s.objective),start=val(pts[0]),span=Math.log(Math.max(1.1,val(pts.at(-1))/start));
 const W=640,H=230,X=50,R=W-28,B=H-47,T=38;
 const x=r=>X+(R-X)*Math.log(val(r)/start)/span;
 const top=plan.min,lo=Math.max(0,Math.floor(Math.min(top-10,...pts.map(r=>r.score))/5)*5);
 const y=n=>top===0?T:B-(B-T)*(Math.min(n,top)-lo)/(top-lo);
 const text=(a,b,t,align='start',color='var(--muted)')=>'<text x="'+a+'" y="'+b+'" text-anchor="'+align+'" fill="'+color+'">'+t+'</text>';
 const line=(a,b,c,d,color='var(--border)')=>'<path stroke="'+color+'" stroke-dasharray="4 5" d="M'+a+' '+b+'L'+c+' '+d+'"/>';
 const scale=v=>s.objective==='cost'?cash(v):s.objective==='out'?fmt(v):dec(v/start)+'×';
 let html='<svg viewBox="0 0 '+W+' '+H+'" role="group" aria-label="Useful capability by resource use"><defs><linearGradient id="fadePlan" x2="0" y2="1"><stop stop-color="var(--mint)" stop-opacity=".19"/><stop offset="1" stop-color="var(--mint)" stop-opacity=".01"/></linearGradient></defs>';
 const b=plan.best;
 if(b)html+='<rect x="'+x(b)+'" width="'+(R-x(b))+'" y="'+T+'" height="'+(B-T)+'" fill="var(--mint)" opacity=".04"/>';
 html+=text(X,21,'Useful score','start')+text(R,21,'Required '+plan.min,'end','var(--mint)');
 for(let j=top<2?2:0;j<=2;j++){
 const n=Math.round(lo+(top-lo)*j/2);
 html+=text(X-11,y(n)+5,n,'end')+line(X,y(n),R,y(n),j===2?'var(--mint)':undefined);
 }
 for(let j=0;j<=4;j++){
 const a=X+(R-X)*j/4;
 html+=text(a,B+21,scale(start*Math.exp(span*j/4)),j===0?'start':j===4?'end':'middle')
 }
 html+=text((X+R)/2,H-2,({balance:'Relative cost and tokens',cost:'Cost in USD',out:'Output tokens'})[s.objective]+' · log scale','middle');
 let last=-1,d='M'+X+' '+B;
 for(const r of pts)if(r.score>last){last=r.score;d+=' H'+x(r)+' V'+y(last)}
 d+=' H'+R;html+='<path fill="url(#fadePlan)" d="'+d+' V'+B+' Z"/><path fill="none" stroke="var(--mint)" stroke-width="2.6" d="'+d+'"/>';
 if(b)html+=line(x(b),T,x(b),B,'var(--mint)');
 for(const r of [...pts].reverse()){
 const hit=r===b,desc=label(r)+' · '+dec(r.score)+' pts · '+usage(r);
 html+='<g tabindex="0" role="button" aria-label="'+desc+'" data-point="'+r.id+'" transform="translate('+x(r)+' '+y(r.score)+')"><title>'+desc+'</title><circle r="10" fill="transparent"/><circle r="'+(hit?8:4.6)+'" fill="'+(hit?'var(--mint)':'var(--muted)')+'" stroke="var(--panel)" stroke-width="2"/></g>'
 }
 el('curve',html+'</svg>');
 function read(r){txt('chartRead',label(r)+'  ·  '+dec(r.score)+' pts  ·  '+usage(r))}
 $('curve').querySelectorAll('[data-point]').forEach(g=>{const f=()=>read(pts.find(r=>r.id===g.dataset.point));g.onclick=g.onfocus=g.onmouseenter=f;g.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();f()}}});
 read(b||pts[0]);
 txt('curveText','The line shows the highest score available at each budget. It stops crediting extra points at '+plan.min+'. This plateau reflects your chosen threshold. Select a dot to see its full score.')
}
function tiers(){return [plan.best,plan.step,plan.strongest].map((r,i,a)=>r&&a.indexOf(r)===i?r:null)}
function render(){
 const band=queryBand||ThermoV2.profile(task.name);
 const adjusted=taskTarget(task,s);
 const sourceBaseline=inferredBaseline?taskTarget(task,inferredBaseline):taskTarget(task,scenarioDefaults);
 const scopeAdjustment=adjusted.change.reduce((a,b)=>a+b,0)-sourceBaseline.change.reduce((a,b)=>a+b,0);
 // The classifier already sees the description's stakes, complexity and volume.
 // Apply only a manual scope difference; no double-counting inferred factors.
 const goal=Math.min(80,Math.max(1,band.opt+scopeAdjustment+s.delta));
 ThermoV2.paint($('taskRange'),band,goal);
 const active={...s,delta:goal-adjusted.suggested};
 plan=calculate(task,active,all,queryBand?{}:logs);const p=plan,b=p.best,u=p.upgrade;
 txt('workName',task.name);txt('workGoal',task===manualGenericTask?task.detail:queryBand?confidenceNote(band):task.detail);
 txt('taskStatus',$('request').value.trim()!==appliedQuery?'Updating estimate':task===manualGenericTask||s.delta||scopeAdjustment?'Custom target':queryBand?'Description estimate':'Selected activity');
 txt('goal',p.target);txt('allowance','±'+s.tolerance);txt('thresholdNote','AA Intelligence · Pass at '+p.min+' or above');
 for(const [k,v] of [['threshold',p.target],['tolerance',s.tolerance]]){$(k).value=v;$(k).style.setProperty('--pos',100*(v- +$(k).min)/($(k).max-$(k).min)+'%')}
 chart();
 const note='<div class="verify"><b>Final check</b><p>'+esc(task.check)+(s.stakes===2?' Require independent review before relying on the result.':'')+'</p></div>';
 let why='';
 if(b){
 const delta=u?(axisValue(u,s.objective)/axisValue(b,s.objective)-1)*100:0;
 why=u?label(u)+' adds '+dec(u.score-b.score)+' points at '+(delta<.05?'about the same':dec(delta)+'% higher')+' '+({cost:'cost',out:'output token use',balance:'combined resource use'})[s.objective]+'. Both clear '+p.min+'.':'This is the highest available score within your limits.';
 const summary=b.trial?b.trial.ok+' of '+b.trial.n+' accepted on the first try. '+(b.trial.tokens==null||b.trial.usd==null?'Missing usage figures use benchmark averages.':'Projections include retries.'):'One benchmark attempt. Actual usage for this task is unknown.';
 el('recommendation','<div class="eyebrow">'+icon('spark')+' Recommended · '+objectives[s.objective]+'</div><h2>'+symbol(b.i)+label(b)+'</h2><div class="taskStats">'+[['AA score',dec(b.score)],['Est. cost',money(b.ec)],['Output tokens',fmt(b.et)]].map(([k,v])=>'<div><strong>'+v+'</strong><span>'+k+'</span></div>').join('')+'</div><p>'+summary+'</p><div class="stop"><b>Why stop here?</b><p>'+why+'</p></div>'+note+'<div class="actions"><button class="primary" data-jump="'+b.id+'">'+icon('grid')+'Show in matrix</button>'+(u?'<button class="secondary" id="taskCompare">Compare</button>':'')+'</div>');
 }else{
 el('recommendation','<div class="eyebrow">'+icon('info')+' No qualifying setting</div><h2>Keep the quality bar</h2><p>'+(p.options.length?'The highest available score is '+dec(Math.max(...p.options.map(r=>r.score)))+'. You need '+p.min+'. Consider splitting the task into smaller steps.':'No setting meets the resource or evidence limits. Check the budgets and recorded results below.')+'</p>'+note+'<button class="secondary" id="openLimits">Review limits</button>')
 }
 el('tierList','<div class="pathHead"><h2>When to step up</h2><p>Move up only if the first result fails your checks.</p></div><div class="tiers">'+tiers().map((r,i)=>'<div>'+(r?'<button data-jump="'+r.id+'"><span>'+rankName[i]+'</span><b>'+symbol(r.i)+label(r)+'</b><small>'+dec(r.score)+' pts · '+usage(r)+'</small></button>':'<div class="noTier">'+rankName[i]+'<p>'+(b?'No additional stronger setting.':'No qualifying setting.')+'</p></div>')+'</div>').join('')+'</div>');
 if($('taskCompare'))$('taskCompare').onclick=()=>{setMatrix();current=by(b.id);other=by(u.id);location.hash='compare'};
 if($('openLimits'))$('openLimits').onclick=()=>{$('adjust').open=true;$('adjust').scrollIntoView()};
 details();markPlan();
}
function setMatrix(){
 index='score';mode=s.objective==='out'?'out':'cost';$('measure').value=index;
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
 $('undo').hidden=true
}
function jump(id){
 setMatrix();pinned=true;current=by(id);other=alternative(current);
 if(page==='matrix'){refresh(true);$('pinned').scrollIntoView()}else location.hash='matrix'
}
function markPlan(){
 document.querySelectorAll('.pinTag').forEach(n=>n.remove());
 $('pinned').hidden=!pinned||index!=='score';$('quickTask').value=pinned?task.id:'';
 if($('pinned').hidden)return;
 el('pinned','<div class="pinBar"><a href="#tasks">'+esc(task.name)+' · '+plan.min+'+ pts</a>'+tiers().map((r,i)=>{
 if(!r)return '';
 const cell=document.querySelector('[data-id="'+r.id+'"]');
 if(cell)cell.insertAdjacentHTML('beforeend','<span class="pinTag pt'+i+'">'+(i+1)+'</span>');
 return '<button data-jump="'+r.id+'"><span class="pinTag pt'+i+'">'+(i+1)+'</span>'+rankName[i]+' · '+label(r)+'</button>'
 }).join('')+'<button id="unpin">Clear</button></div><p>Numbers mark task choices. Matrix switches preserve the selected score and use benchmark averages.</p>');
 $('unpin').onclick=()=>{pinned=false;markPlan()}
}
window.markPlan=markPlan;
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-jump],[data-choose],[data-log]');
 if(!b)return;
 if(b.dataset.jump)jump(b.dataset.jump);
 if(b.dataset.choose){s={...scenarioDefaults};choose(+b.dataset.choose)}
 if(b.dataset.log){$('trialSetting').value=b.dataset.log;loadTrial();$('trialForm').scrollIntoView()}
});
function details(){
 const p=plan;
 txt('trialHint','For “'+task.name+'” with these three workload settings, enter totals from comparable trials. Applying replaces this setting’s previous totals. Only numbers are saved '+(saved?'in this browser.':'for this session.'));
 const hist=queryBand?{}:(logs[trialKey(task,s)]||{});
 el('trialRows',Object.keys(hist).filter(id=>by(id)).map(id=>'<button class="match" data-log="'+id+'">'+label(by(id))+' · '+Number(hist[id].ok)+'/'+Number(hist[id].n)+' accepted</button>').join(''));
 const explanation=task===manualGenericTask
  ? '<p>Manual Guide target '+queryBand.opt+'; no catalog ratings or personal trials are implied. Selected target '+p.target+' ± '+s.tolerance+'.</p>'
  : queryBand
  ? '<p>Description-based target '+queryBand.opt+' ('+esc(confidenceNote(queryBand))+'). Only user changes to the inferred scope adjust this initial estimate. No catalog ratings or personal trials are implied.</p><p>Selected target '+p.target+' ± '+s.tolerance+'. A score of '+p.min+' qualifies.</p>'
  : '<p>Task ranges use activity, action and complexity cues. Original editorial ratings below are background only. No benchmark establishes the intelligence needed for this particular job.</p><div class="factors">'+taskFactors.map((f,i)=>'<span>'+f+' <b>'+task.ratings[i]+'/4</b></span>').join('')+'</div><p>Classifier estimate '+ThermoV2.profile(task.name).opt+'; scope controls can adjust complexity, consequences and review volume. Selected target '+p.target+' ± '+s.tolerance+'. A score of '+p.min+' qualifies.</p>';
 el('why',explanation+'<h3>How settings compete</h3><p>We compare the five common thinking levels on one scale, Artificial Analysis Intelligence. A qualifying setting wins by lowest cost, fewest output tokens or the geometric mean of those two values. Balanced gives equal weight to percentage changes in cost and tokens. The chart scales this measure relative to its lowest value. Ties favor higher scores.</p><p>“Step up” looks for a stronger setting near the top of the band or three points higher, whichever comes first. If none reaches that, it uses the most efficient stronger option. “Maximum” is the highest qualifying score. Repeated choices appear once.</p><h3>What the budget means</h3><p>Benchmark averages cover varied tests. Longer inputs, tools and retries can change usage. These estimates do not set a spending cap in ChatGPT or Codex. Check that the model has the tools and file access your task requires.</p><p>With recorded results, we estimate the cost of one accepted result as (mean attempt cost + failure rate × correction cost) ÷ first-pass acceptance rate. Output tokens are divided by the same acceptance rate. Include any extra AI correction tokens in your average per attempt. This assumes independent retries with unchanged odds. A zero-pass setting is excluded. Unrecorded settings receive no retry penalty, so require recorded results for a fair comparison of tested options. The pilot is separate.</p><a href="#sources">View rates and data sources →</a>');
 const list=p.allRows.slice().sort((a,b)=>Number(p.viable.includes(b))-Number(p.viable.includes(a))||p.sort(a,b));
 el('rankings','<p>Estimates per accepted result. Select any setting to inspect it in the benchmark matrix.</p><div class="taskScroll"><table><thead><tr><th>Model and effort</th><th>Score</th><th>Cost</th><th>Output</th><th>Accepted</th><th>Result</th></tr></thead><tbody>'+list.map(r=>{
 let status=r===p.best?'Recommended':r.p===0?'Zero passes':s.requireObserved&&r.p==null?'No trials':!p.options.includes(r)?'Over budget':r.score<p.min?'Below target':'Qualifies';
 return '<tr><td><button data-jump="'+r.id+'">'+label(r)+'</button></td><td>'+dec(r.score)+'</td><td>'+money(r.ec)+'</td><td>'+(isFinite(r.et)?fmt(r.et):'N/A')+'</td><td>'+(r.trial?Number(r.trial.ok)+'/'+Number(r.trial.n):'Unknown')+'</td><td>'+status+'</td></tr>'
 }).join('')+'</tbody></table></div>')
}
function loadTrial(first=false){
 $('trialForm').hidden=!!queryBand;
 if(queryBand){txt('trialHint','Choose a catalog activity to record and compare task-specific trials.');$('trialRows').replaceChildren();return}
 if(first)$('trialSetting').value=plan.best?.id||plan.allRows[0].id;
 const t=logs[trialKey(task,s)]?.[$('trialSetting').value];$('forget').hidden=!t;
 for(const [id,v] of Object.entries({tried:t?.n??10,passed:t?.ok,trialCost:t?.usd,trialTokens:t?.tokens,correction:t?.correction}))$(id).value=v??'';
 trialMath()
}
function trialData(){return {n:+$('tried').value,ok:+$('passed').value,usd:+$('trialCost').value||null,tokens:+$('trialTokens').value||null,correction:+$('correction').value}}
function trialMath(){
 $('passed').max=$('tried').value;
 if(!$('trialForm').matches(':valid')){txt('trialMath','Enter a valid number of accepted attempts.');return}
 const r=projected(by($('trialSetting').value),trialData());
 txt('trialMath',r.p?dec(100*r.p)+'% accepted · '+usage(r)+' per accepted result.':'Zero passes. This setting will be excluded.')
}
function persist(){
 try{localStorage.setItem(key,JSON.stringify(logs))}catch{saved=false}
 render();loadTrial();
}
$('trialSetting').onchange=()=>loadTrial();
$('trialForm').oninput=trialMath;
$('trialForm').onsubmit=e=>{
 e.preventDefault();if(queryBand)return;const a=logs[trialKey(task,s)]??={};a[$('trialSetting').value]=trialData();persist();$('trialMath').append(' Applied to this scenario.')
};
$('forget').onclick=()=>{delete logs[trialKey(task,s)][$('trialSetting').value];persist();txt('trialMath','Results cleared for this setting.')};
function library(){
 const q=$('findLibrary').value.trim().toLowerCase(),g=$('category').value;
 const rows=catalog.filter(t=>(!g||t.group===g)&&[t.name,t.detail,...t.keywords,t.group].join(' ').toLowerCase().includes(q)).map(t=>({t,p:calculate(t,{...scenarioDefaults,tolerance:0,delta:ThermoV2.profile(t.name).opt-taskTarget(t,scenarioDefaults).suggested},all,logs)}));
 const k=$('sortLibrary').value;
 if(k!=='group')rows.sort((a,b)=>k==='alpha'?a.t.name.localeCompare(b.t.name):k==='target'?a.p.target-b.p.target:(a.p.best?.ec??Infinity)-(b.p.best?.ec??Infinity));
 txt('listCount',rows.length+' of 40 tasks · Select a task to load the defaults. Moderate complexity, significant consequences, typical material, balanced, ±2 points. Estimates include any matching personal trials.');
 el('libraryTable','<div class="libHeader"><span>Task</span><span>Target</span><span>Recommended</span><span>Step up</span><span>Maximum</span></div>'+rows.map(({t,p})=>'<button class="libRow" data-choose="'+t.id+'"><span><small>'+esc(t.group)+'</small><b>'+esc(t.name)+'</b><span>'+esc(t.detail)+'</span></span><span><small class="mob">Target</small>'+p.target+'</span>'+[p.best,p.step,p.strongest].map((r,i,a)=>'<span><small class="mob">'+rankName[i]+'</small>'+(r?a.indexOf(r)!==i?'Same as above':label(r)+'<small>'+usage(r)+'</small>':'None available')+'</span>').join('')+'</button>').join('')+(!rows.length?'<p>No matching tasks. Try another keyword or category.</p>':''))
}
for(const id of ['findLibrary','category','sortLibrary'])$(id).oninput=library;
function study(){
 const {records,questions,expected}=pilotStudy;
 el('study','<article class="panel settingPanel"><div class="taskTop"><h2>What the pilot showed</h2><span class="estimate">Exploratory pilot</span></div><p>Four settings completed the same synthetic packet once. Terra High and both Sol settings tied on these checks. This batch cannot tell us whether another setting would be equally effective on your work.</p><div class="taskScroll"><table><thead><tr><th>Setting</th><th>Short checks</th><th>Letters</th></tr></thead><tbody>'+records.map(r=>'<tr><td>'+label(by(r.key))+'</td><td>'+(40-r.miss.length)+' / 40</td><td>'+(9-r.letters.length)+' / 9</td></tr>').join('')+'</tbody></table></div><p>Short checks cover one small part of each library task. Scoring ignored case and surrounding spaces. Luna returned 39 short answers. We graded them in order and counted the last as missing, which could penalize later answers if the omission happened earlier.</p><p>An AI reviewer graded the 36 letters without model names. We required 35 to 75 words, all supplied facts, correct figures and no extra commitments. All four lost case 49 for omitting pricing details even though they correctly identified the cheaper vendor. Accepting totals alone would raise three scores to 9/9. Luna also fell short of 35 words.</p><p>No per-task usage was recorded. These results leave task targets and budgets unvalidated. The planner keeps them separate from personal trials.</p></article><div class="panel settingPanel"><label>Inspect a test<select id="casePick">'+questions.map((q,i)=>'<option value="'+i+'">'+esc(q.slice(0,62))+'…</option>').join('')+'</select></label><p id="casePrompt"></p><div id="answerGrid"></div></div>');
 const view=()=>{
 const i=+$('casePick').value,n=i+1;
 txt('casePrompt',questions[i]+(n<=40?'  Expected answer is '+expected[i]:'  Write only the body of the letter in 35 to 75 words.'));
 el('answerGrid',records.map(r=>{
 const fail=r.miss.includes(n)||r.letters.includes(n);
 const why=n===41?'Added a promise to keep the customer updated.':n===46?'Assumed the customer was moving and changed the update date to a deadline.':n===49?'Omitted vendor rate schedules.'+(r.key==='0-low'?' Only 34 words.':''):'';
 return '<article><b>'+label(by(r.key))+'</b><span class="'+(fail?'miss':'pass')+'">'+(fail?'Miss':'Pass')+'</span><p>'+esc(r.responses[i]||'No response')+'</p>'+(fail&&why?'<small>'+why+'</small>':'')+'</article>'
 }).join(''))
 };
 $('casePick').value=40;$('casePick').onchange=view;view()
}
window.updateTasks=()=>{if(page==='tasks'||pinned)render();if(page==='tasks'&&pane==='list')library()};
sync();showPane('plan');render();
el('trialSetting',plan.allRows.slice().sort((a,b)=>a.i-b.i||keys.indexOf(a.e)-keys.indexOf(b.e)).map(r=>'<option value="'+r.id+'">'+label(r)+'</option>').join(''));
loadTrial(true);
})();
