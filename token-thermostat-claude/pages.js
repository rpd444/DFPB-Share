import {suggestTasks} from './estimate.js';
export function installPages(getRows, refresh, getStatus) {
 const rates={"Fable 5.2":[8,40,0.2,10],"Sonnet 5.6":[2,10,0.1,2.5],"Opus 5.6":[4,20,0.2,5],"Haiku 5.5":[0.1,0.5,0.01,0.13]};
 const $=id=>document.getElementById('cx'+id);
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const usd=n=>'$'+Number(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:5});
 const label=r=>r.name+' · '+({low:'Low',medium:'Medium',high:'High',xhigh:'Extra high',max:'Max'})[r.effort];
 const opts=values=>values.map((v,i)=>'<option value="'+i+'">'+esc(v)+'</option>').join('');
 const field=(id,title,content)=>'<label>'+title+'<select id="cx'+id+'">'+opts(content)+'</select></label>';
 const num=(id,title,value='',step='any',max='')=>'<label>'+title+'<input type="number" min="0" '+(max?'max="'+max+'"':'')+' step="'+step+'" id="cx'+id+'" value="'+value+'"></label>';
 const table=(headers,body)=>'<div class="cxScroll" tabindex="0" role="region" aria-label="'+esc(headers.join(', '))+'"><table><thead><tr>'+headers.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+body.map(row=>'<tr>'+row.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 const tasks=[...ThermoV2.activities,{name:'Custom task',group:'Custom',level:3}], models=getRows().map(label);
 const model=(id,title)=>field(id,title,models);
 const bar=(title,n,max,display)=>'<div class="cxBar"><span>'+esc(title)+'</span><b>'+esc(display)+'</b><i aria-hidden="true"><i style="width:'+100*n/(max||1)+'%"></i></i></div>';
 const root=$('Root');
 root.innerHTML=`<section id="cxtasks"><h2>Tasks</h2>
 <div class="cxTabs"><a href="#tasks">Navigator</a><a href="#tasks-list">Library · ${tasks.length-1}</a><a href="#tasks-study">Pilot results</a></div>
 <div id="cxplan"><form id="cxSearch"><label>Describe your work<input id="cxQuery" maxlength="2000" placeholder="Draft a letter"></label><button>Estimate</button></form>
 <div class="cxGrid">${field('Task','Choose a task',tasks.map(t=>t.name))}${field('Complex','Complexity',['Simple','Typical','Complex'])}${field('Volume','Material to review',['Short','Typical','Extensive'])}${field('Risk','Consequences of error',['Low','Moderate','High'])}</div>
 <div id="cxEstimate"></div><div class="cxGrid">${num('Floor','Capability target',40,1,100)}${num('Tolerance','Tolerance (AA points)',0,1,100)}${num('Budget','Cost limit ($)')}${num('Limit','Output token limit')}${field('Goal','Optimize for',['Lowest cost','Fewest observed tokens','Balanced cost and tokens'])}</div>
 <label class="cxCheck"><input type="checkbox" id="cxOnly"> Require pilot results</label>
 <button id="cxReset">Reset assumptions</button> <a href="#tasks-study">Calibrate a setting</a>
 <div id="cxPlan" aria-live="polite"></div></div>
 <div id="cxlist"><div class="cxGrid"><label>Search tasks<input type="search" id="cxFilter"></label>${field('Group','Category',['All categories',...new Set(tasks.slice(0,-1).map(t=>t.group))])}</div><div id="cxLibrary"></div></div>
 <div id="cxstudy"><h3 id="cxStudyTitle"></h3><p>Results stay in this browser for the selected task and assumptions. Enter averages per attempt.</p>
 <form id="cxTrial"><div class="cxGrid">${model('Setting','Model and effort')}${num('Attempts','Attempts',1,1)}${num('Accepted','Accepted first try',1,1)}${num('Cost','Average cost ($)')}${num('Tokens','Average output tokens','',1)}${num('Redo','Correction per failure ($)',0)}</div>
 <button>Apply results</button> <button type="button" id="cxClear">Clear this setting</button> <a href="#tasks">Return to navigator</a></form><p role="status" id="cxNotice"></p><div id="cxResults"></div></div></section>
 <section id="cxcompare"><h2>Compare settings</h2><div class="cxGrid">${model('A','Setting A')}${model('B','Setting B')}</div><button id="cxSwap">Swap settings</button><div id="cxPair" aria-live="polite"></div></section>
 <section id="cxsources"><h2>Rates &amp; sources</h2><h3>Data connection</h3><p id="cxStatus"></p><button id="cxRefresh">Refresh scores and costs</button>
 <h3>Token rates</h3><p>USD per million tokens · Artificial Analysis snapshot, Dec 22, 2026 UTC</p>
 ${table(['Claude','Input','Output','Cache read','Cache write'],[...new Set(getRows().map(r=>r.name))].map(n=>[n,...rates[n].map(usd)]))}
 <h3>Benchmark data</h3><p><a href="https://artificialanalysis.ai/" target="_blank" rel="noopener">Artificial Analysis Intelligence Index v5.1</a> · Higher scores indicate stronger benchmark performance. Cost is the average per benchmark task. Subscription usage and actual task costs vary.</p>
 <p>Guide selects the lowest-cost measured setting meeting the optimal target. Task ranges are estimates. Available settings depend on your plan. Output tokens come only from your pilots.</p><div id="cxData"></div></section>`;
 const v=id=>$(id).value, n=id=>Number(v(id)), row=id=>getRows()[n(id)];
 let customId=0;const key=()=>['claude.pilot.v1',n('Task'),customId,v('Complex'),v('Volume'),v('Risk')].join('/');
 const memory=new Map();
 function logs(){try{if(customId)return memory.get(key())||{};return memory.get(key())||JSON.parse(localStorage.getItem(key())||'{}')}catch{return {}}}
 function save(data){memory.set(key(),data);try{if(customId)throw Error();localStorage.setItem(key(),JSON.stringify(data));$('Notice').textContent='Saved in this browser.'}catch{$('Notice').textContent='Saved for this session only.'}update()}
 function task(){return tasks[n('Task')]}
 function estimate(){
 const q=v('Query').trim()||task().name,p=ThermoV2.profile(q,task().level);
 customId=v('Query').trim()&&q!==task().name?q:0;
 const target=Math.max(0,Math.min(100,p.opt+8*(n('Complex')-1)+2*(n('Volume')-1)));
 $('Floor').value=target;
 $('Estimate').innerHTML='<h3>'+esc(q)+'</h3><p>Base range '+p.min+' / '+p.opt+' / '+p.max+(p.open?'+':'')+' AA · '+esc(p.reason)+'</p><details><summary>How this estimate works</summary>Complexity adjusts the target by up to 8 points and volume by 2. Tolerance lowers the qualifying score. Risk determines review. '+esc(task().check||'')+'</details><p>'+esc(p.review)+' '+(n('Risk')===2?'Independent review required.':'')+'</p>';plan()
 }
 function plan(){
 const history=logs(),floor=Math.max(0,n('Floor')-n('Tolerance'));
 const ranked=getRows().map(r=>{
 const t=history[r.id],p=t?t.ok/t.attempts:1;
 const cost=p?((t?.cost??r.cost)+(1-p)*(t?.redo||0))/p:Infinity;
 const tokens=p&&t?.tokens?t.tokens/p:null;
 const metric=n('Goal')===0?cost:tokens?(n('Goal')===1?tokens:Math.sqrt(tokens*cost)):Infinity;
 return {r,cost,tokens,metric,t}
 }).filter(x=>Number.isFinite(x.metric)&&x.r.score>=floor&&(!$('Only').checked||x.t)&&(!n('Budget')||x.cost<=n('Budget'))&&(!n('Limit')||x.tokens&&x.tokens<=n('Limit'))).sort((a,b)=>a.metric-b.metric||b.r.score-a.r.score);
 const best=ranked[0];
 $('Plan').innerHTML=best?'<h3>'+esc(label(best.r))+' · '+usd(best.cost)+'</h3><p>'+best.r.score+' AA · '+(best.t?'Estimated cost per accepted result':'Benchmark cost per task')+'</p>'+table(['Qualifying settings','AA','Cost','Tokens','Pilot'],ranked.map(x=>[label(x.r),x.r.score,usd(x.cost),x.tokens?Math.round(x.tokens):'—',x.t?x.t.ok+'/'+x.t.attempts:'—'])):'<p>No qualifying setting. Token limits and token optimization require recorded output counts.</p>'
 }
 function library(){
 const q=v('Filter').toLowerCase(),group=$('Group').selectedOptions[0].textContent;
 $('Library').innerHTML=tasks.slice(0,-1).map((t,i)=>(!n('Group')||t.group===group)&&[t.name,t.group,...(t.keywords||[])].join(' ').toLowerCase().includes(q)?'<button data-activity="'+i+'">'+esc(t.name)+'<span>'+esc(t.group)+'</span></button>':'').join('')||'No matching tasks.'
 }
 function study(){
 const history=logs(),t=history[row('Setting').id];
 $('StudyTitle').textContent=customId||task().name;
 for(const [id,val] of Object.entries({Attempts:t?.attempts??1,Accepted:t?.ok??1,Cost:t?.cost??'',Tokens:t?.tokens??'',Redo:t?.redo??0}))$(id).value=val;
 $('Clear').hidden=!t;
 const recorded=getRows().filter(r=>history[r.id]);
 $('Results').innerHTML=recorded.length?table(['Setting','Accepted','First try','Cost','Tokens'],recorded.map(r=>{const t=history[r.id];return [label(r),t.ok+'/'+t.attempts,Math.round(100*t.ok/t.attempts)+'%',usd(t.cost),t.tokens||'—']})):'<p>No Claude trials recorded for this scenario.</p>'
 }
 function pair(){
 const a=row('A'),b=row('B'),diff=b.score-a.score,delta=Math.round(100*(b.cost/a.cost-1));
 $('Pair').innerHTML='<h3>'+(a.id===b.id?'Same setting':('B vs. A · '+(diff>0?'+':'')+Number(diff.toFixed(2))+' AA · '+(delta>0?'+':'')+delta+'% cost'))+'</h3>'+[['score','Intelligence Index'],['cost','Benchmark cost per task']].map(([k,title])=>'<h3>'+title+'</h3>'+[a,b].map(r=>bar(label(r),r[k],Math.max(a[k],b[k]),k==='cost'?usd(r.cost):r.score+' AA')).join('')).join('')+'<h3>API rates per million tokens</h3>'+table(['Setting','Input','Output','Cache read','Cache write'],[a,b].map(r=>[label(r),...rates[r.name].map(usd)]))
 }
 function update(){
 const page=location.hash.slice(1),tab=page.split('-')[0],pane=page==='tasks-list'?'list':page==='tasks-study'?'study':'plan';
 for(const id of ['tasks','compare','sources'])$(id).hidden=tab!==id;
 for(const id of ['plan','list','study'])$(id).hidden=pane!==id;
 for(const a of root.querySelectorAll('.cxTabs a')){if(a.hash===location.hash)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
 if(tab==='tasks'){if(pane==='study')study();else if(pane==='list')library();else plan()}
 if(tab==='compare')pair();
 if(tab==='sources'){$('Status').textContent=getStatus()+' · Scores and costs checked every 12 hours on load. Saved data or the bundled snapshot is used when offline.';$('Data').innerHTML=table(['Model and effort','AA','Cost / task'],getRows().map(r=>[label(r),r.score,usd(r.cost)]))}
 }
 $('B').value=10;$('A').value=5;
 for(const id of ['A','B'])$(id).onchange=pair;
 $('Swap').onclick=()=>{const a=v('A');$('A').value=v('B');$('B').value=a;pair()};
 $('Refresh').onclick=async()=>{$('Refresh').disabled=true;try{await refresh();update()}finally{$('Refresh').disabled=false}};
 $('Filter').oninput=library;$('Group').onchange=library;
 $('Library').onclick=e=>{const b=e.target.closest('[data-activity]');if(b){$('Task').value=b.dataset.activity;$('Query').value='';estimate();location.hash='tasks'}};
 $('Task').onchange=()=>{$('Query').value='';estimate()};
 $('Search').onsubmit=e=>{e.preventDefault();const q=v('Query').trim();if(q){const hit=tasks.findIndex(t=>t.name.toLowerCase()===q.toLowerCase());if(hit>=0)$('Task').value=hit;else {const suggestion=suggestTasks(q)[0]?.name;$('Task').value=tasks.findIndex(t=>t.name===suggestion);if(n('Task')<0||v('Task')==='')$('Task').value=tasks.length-1}}estimate()};
 for(const id of ['Complex','Volume','Risk'])$(id).onchange=estimate;
 for(const id of ['Floor','Tolerance','Budget','Limit','Goal','Only'])$(id).oninput=plan;
 $('Reset').onclick=()=>{for(const id of ['Complex','Volume','Risk'])$(id).value=1;for(const id of ['Budget','Limit'])$(id).value='';$('Goal').value=0;$('Tolerance').value=0;$('Only').checked=false;estimate()};
 $('Setting').onchange=study;
 for(const id of ['Attempts','Accepted','Cost','Redo'])$(id).required=true;
 $('Trial').onsubmit=e=>{e.preventDefault();if(!n('Attempts')||n('Accepted')>n('Attempts')){$('Notice').textContent='Check attempts and accepted counts.';return}save({...logs(),[row('Setting').id]:{attempts:n('Attempts'),ok:n('Accepted'),cost:n('Cost'),tokens:n('Tokens'),redo:n('Redo')}})};
 $('Clear').onclick=()=>{const data=logs();delete data[row('Setting').id];save(data)};
 $('Reset').click();return update
}