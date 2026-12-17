'use strict';
const $=id=>document.getElementById(id);
const paths={
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.3"/><rect x="14" y="3" width="7" height="7" rx="1.3"/><rect x="3" y="14" width="7" height="7" rx="1.3"/><rect x="14" y="14" width="7" height="7" rx="1.3"/>',
 compare:'<rect x="2.5" y="4" width="7.5" height="16" rx="1.6"/><rect x="14" y="4" width="7.5" height="16" rx="1.6"/>',
 book:'<path d="M12 6Q8 3 2 5v14q5-2 10 1 5-3 10-1V5q-6-2-10 1v14"/>',
 sun:'<circle cx="12" cy="12" r="4.5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
 moon:'<path d="M20.8 14.3A9.1 9.1 0 0 1 9.7 3.2a9.1 9.1 0 1 0 11.1 11.1Z"/>',
 layers:'<path d="m12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5"/>',
 star:'<path fill="currentColor" stroke="none" d="m12 1 3.2 7.1 7.7.9-5.7 5.4 1.5 7.7-6.7-3.9-6.7 3.9 1.5-7.7L1.1 9l7.7-.9Z"/>',
 swap:'<path d="M3 8h17l-4-4m5 12H4l4 4"/>',
 check:'<circle cx="12" cy="12" r="10" fill="currentColor" stroke="none"/><path d="m7.8 12.1 2.9 2.8 5.7-6" stroke="var(--bg)" stroke-width="2.4"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.4"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 spark:'<path d="M9.5 3.5C10.9 10 12 11 18 12.5 12 14 11 15 9.5 21.5 8 15 7 14 1 12.5 7 11 8 10 9.5 3.5ZM19 1v6m-3-3h6m-2 12v5m-2.5-2.5h5"/>',
 plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',
 globe:'<circle cx="12" cy="12" r="9.4"/><ellipse cx="12" cy="12" rx="4.5" ry="9.4"/><path d="M3 12h18M5 6.3q7 3.5 14 0M5 17.7q7-3.5 14 0"/>',
 astra:'<path d="M12 1C13.5 9 15 10.5 23 12 15 13.5 13.5 15 12 23 10.5 15 9 13.5 1 12 9 10.5 10.5 9 12 1Z"/>',
 trend:'<path d="m3 17 6-6 4 4 8-9m-6 0h6v6"/>',
 down:'<path d="M12 3v17m-6-6 6 6 6-6"/>'
};
function icon(k,size=18){return '<svg aria-hidden="true" viewBox="0 0 24 24" width="'+size+'" height="'+size+'" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+paths[k]+'</svg>'}
document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i));
const efforts={none:'None',low:'Low',medium:'Medium',high:'High',xhigh:'Extra high',max:'Max',persistent:'Persistent'};
const keys=Object.keys(efforts), symbols=['moon','globe','sun','astra','spark'];
const metricNames={score:'AA Intelligence',bl:'BenchLeader',legal:'AA Legal',engineering:'AA Engineering',strategyAndOps:'AA Strategy & Operations',financeAndAccounting:'AA Finance & Accounting'};
const all=models.flatMap((m,i)=>Object.entries(m.rows).map(([e,d])=>({...d,i,e,id:i+'-'+e,name:m.name.split(' ').reverse().join(' ').replace('GPT-','')})));
let mode='cost', index='score', expanded=false, current=by('1-max'), other=by('2-medium'), page='matrix';
function by(id){return all.find(r=>r.id===id)}
const score=r=>r[index], dec=x=>x.toFixed(1), cash=x=>'$'+x.toFixed(x<.01?4:x<.1?3:2);
const count=x=>x.toLocaleString('en-US'), compact=x=>dec(x/1000)+'k', unit=(r,full=false)=>mode==='cost'?(full?'$'+r.cost.toFixed(4):cash(r.cost)):(full?count(r.out)+' tokens':compact(r.out));
const label=r=>r.name+' · '+efforts[r.e], symbol=i=>'<span class="model m'+i+'">'+icon(symbols[i],20)+'</span>';
function eligible(r){return Number.isFinite(score(r))&&(expanded||!['none','persistent'].includes(r.e))}
function low(a,b){return a[mode]-b[mode]||score(b)-score(a)}
function high(a,b){return score(b)-score(a)||a[mode]-b[mode]}
function pool(){return all.filter(eligible)}
function replacement(r){
 return pool().filter(k=>score(k)>=score(r)&&(k[mode]<r[mode]||k[mode]===r[mode]&&score(k)>score(r))).sort(low)[0];
}
function alternative(r){
 return replacement(r)||pool().filter(x=>score(x)>score(r)).sort(low)[0]||pool().filter(x=>x[mode]<r[mode]).sort(high)[0]||pool().find(x=>x!==r);
}
function changeTheme(light){
 document.documentElement.classList.toggle('light',light);
 $('guide').classList.toggle('dark',!light);
 $('theme').innerHTML=icon(light?'moon':'sun',20);
 $('theme').title='Switch to '+(light?'dark':'light')+' theme';
 $('theme').setAttribute('aria-label',$('theme').title);
}
let light=false;
try{light=localStorage.getItem('light')==='yes'}catch{}
changeTheme(light);
$('theme').onclick=()=>{light=!light;changeTheme(light);try{localStorage.setItem('light',light?'yes':'no')}catch{}};
function bars(n){return '<span class="bars">'+[1,2,3,4,5].map(v=>'<b style="height:'+(4+v*2.7)+'px;opacity:'+(v<=n?1:.22)+'"></b>').join('')+'</span>'}
function drawTable(){
 const rec=replacement(current), values=pool().map(r=>r[mode]), min=Math.min(...values), max=Math.max(...values);
 let h='<table class="heat" aria-label="Model by thinking level"><thead><tr><th scope="col">Thinking</th>';
 models.forEach((m,i)=>{const [g,n]=m.name.split(' ');h+='<th scope="col"><div>'+symbol(i)+n+'</div><small>'+g+'</small><small class="rateHint">$'+m.rates[2].toFixed(m.rates[2]<1?2:0)+' / 1M out</small></th>'});
 h+='</tr></thead><tbody>';
 for(const [n,e] of keys.entries()){
  if((!expanded&&(n===0||n===6))||!pool().some(r=>r.e===e))continue;
  h+='<tr><th scope="row">'+bars(n)+'<span>'+efforts[e]+'</span></th>';
  models.forEach((m,i)=>{
   const r=by(i+'-'+e);
   if(!r||!eligible(r)){h+='<td class="empty" aria-label="No matching benchmark">–</td>';return}
   const sel=r===current, best=r===rec, alt=replacement(r);
   const f=max===min?0:Math.log(r[mode]/min)/Math.log(max/min), color=Math.min(8,Math.floor(f**1.45*9));
   const status=sel?'Selected':best?'Recommended':alt?'Switch available':'Efficient';
   const desc=label(r)+', score '+dec(score(r))+(index==='bl'&&r.ci!=null?' ± '+r.ci:'')+', '+unit(r,true)+' per task. '+status+(alt?'. Try '+label(alt):'');
   const shortEffort=alt?({medium:'Med',xhigh:'X-high'}[alt.e]||efforts[alt.e]):'';
   const dest=alt?'<button class="dest" data-go="'+alt.id+'" data-from="'+r.id+'" aria-label="Go from '+label(r)+' to '+label(alt)+'" title="Select '+label(alt)+' in the matrix"><span class="use">Use </span><span>'+alt.name+'</span><span class="dot"> · </span><span>'+shortEffort+'</span></button>':'';
   h+='<td><div class="box c'+color+(sel?' selected':best?' best':'')+(alt?' move':'')+'">'+
   '<button class="cell" data-id="'+r.id+'" aria-label="'+desc+'" title="'+desc+'" aria-pressed="'+sel+'">'+
   (sel||best?'<em>'+icon(sel?'check':'star',16)+'</em>':'')+
   '<strong>'+dec(score(r))+'</strong><span>'+unit(r)+'</span></button>'+dest+'</div></td>';
  });
  h+='</tr>';
 }
 $('table').innerHTML=h+'</tbody></table>';window.markPlan?.();
 $('levels').innerHTML=icon(expanded?'minus':'plus',15)+(expanded?'Fewer levels':'More levels');
 $('levels').setAttribute('aria-expanded',String(expanded));
 const out=mode==='out';
 $('lo').textContent=out?'Fewer tokens':'Lower cost';$('hi').textContent=out?'More tokens':'Higher cost';
 const sample=current;
 document.querySelector('.bigKey').textContent=dec(score(sample));
 $('reading').parentElement.querySelector('b').textContent=unit(sample);
 $('reading').textContent=out?'Output tokens':'Cost per task';
 $('help').textContent=metricNames[index]+(!['score','bl'].includes(index)?' (Dec 14 snapshot)':'')+' scores • Higher is better. '+(index==='bl'?(all.some(x=>x.liveBL)&&all.some(x=>x.bl!=null&&!x.liveBL)?'Some results use the Dec 15 snapshot. Compare to see each source. ':'Effort coverage varies. '):'')+(out?'Output tokens are from Dec 14 and include reasoning and answers.':'Costs are benchmark averages in USD, separate from subscription charges.')+(index!=='score'?' Resource use is from the overall AA benchmark.':'');
}
function tokenGauge(tokens) {
 const limit = Math.max(100000, Math.ceil(tokens/50000)*50000);
 const pos=(deg,r)=>[130+Math.sin(deg*Math.PI/180)*r,126-Math.cos(deg*Math.PI/180)*r].map(n=>+n.toFixed(2));
 const arc=(a,b,c)=>'<path d="M'+pos(a,109)+' A109 109 0 0 1 '+pos(b,109)+'" stroke="'+c+'" stroke-width="17" fill="none"/>';
 let svg='';
 const palette=['#00cba2','#008965','#ffda76','#ffba20','#ff4508'];
 for(let i=0;i<5;i++)svg+=arc(-150+i*60,-90+i*60+.04,palette[i]);
 for(let i=0;i<=30;i++){
   const a=-150+i*10,major=i%6===0;
   svg+='<path d="M'+pos(a,101)+' L'+pos(a,major?116:110)+'" stroke="#333849" opacity=".8" stroke-width="'+(major?1.5:1)+'"/>';
   if(major){
     const [x,y]=pos(a,80);
     svg+='<text x="'+x+'" y="'+(y+4)+'" text-anchor="middle" font-size="13" fill="var(--muted)">'+(i/30*limit/1000).toFixed(0)+'k</text>';
   }
 }
 const angle=300*tokens/limit-150;
 return '<svg viewBox="0 0 260 235" role="img" aria-label="'+count(tokens)+' output tokens on a scale to '+count(limit)+'">'+svg+
 '<circle cx="130" cy="126" r="15" fill="var(--text)" opacity=".29"/><path d="M125 126 L130 39 L135 126Z" fill="var(--text)" transform="rotate('+angle+' 130 126)"/><circle cx="130" cy="126" r="9.5" fill="var(--text)"/>'+
 '<text x="130" y="225" text-anchor="middle" fill="var(--text)" font-size="18" font-weight="700">'+count(tokens)+'</text></svg>';
}
function dashboardControl(r){
 const levels=pool().filter(k=>k.i===r.i).sort((a,b)=>keys.indexOf(a.e)-keys.indexOf(b.e));
 $('dashModel').innerHTML=models.map((m,i)=>'<option value="'+i+'" '+(pool().some(x=>x.i===i)?'':'disabled')+'>'+m.name+'</option>').join('');
 $('dashModel').value=r.i;
 $('dashEffort').innerHTML=levels.map(x=>'<option value="'+x.id+'">'+efforts[x.e]+'</option>').join('');
 $('dashEffort').value=r.id;
 const ceiling=Math.max(20,Math.ceil(Math.max(...pool().map(score))/20)*20);
 const bars=levels.map(x=>{
   const w=score(x)/ceiling*100;
   return '<button type="button" data-level="'+x.id+'" aria-label="'+label(x)+', '+dec(score(x))+' points" aria-pressed="'+(r===x)+'"><span>'+efforts[x.e]+'</span><span class="barTrack"><i style="width:'+w+'%"></i><b>'+dec(score(x))+'</b></span></button>'
 }).join('');
 $('byEffort').innerHTML='<h2>'+r.name+' score by thinking level</h2><div class="hchart">'+bars+'<div class="haxis">'+[0,1,2,3,4].map(i=>'<span style="left:'+i*25+'%">'+(ceiling*i/4)+'</span>').join('')+'</div></div><p>'+metricNames[index]+' score</p>';
 const slice=Math.max(0,Math.min(r.thinking,r.out))/r.out;
 const pc=Number((slice*100).toFixed(1));
 const split=[['Reasoning',r.thinking,pc,'var(--violet)'],['Answer',r.out-r.thinking,+(100-pc).toFixed(1),'var(--turquoise)']];
 let marks='';
 for(let i=0;i<2;i++){
   if(!split[i][1])continue;
   const a=Math.PI*(i?1:0)+Math.PI*slice;
   const dir=i?-1:1,x=195+dir*Math.sin(Math.PI*slice)*69,y=87-Math.cos(a)*69;
   const end=y>87?y+10:y-10;
   marks+='<path stroke="var(--muted)" stroke-width=".85" fill="none" d="M'+x+' '+y+' L'+(195+dir*92)+' '+end+' h'+(dir*18)+'"/><text x="'+(195+dir*116)+'" y="'+(end+5)+'" fill="var(--muted)" font-size="15" text-anchor="'+(i?'end':'start')+'">'+split[i][2]+'%</text>'
 }
 $('tokenMix').innerHTML='<h2>Output token breakdown</h2><svg role="img" aria-label="'+pc+'% reasoning, '+split[1][2]+'% answer" viewBox="0 0 390 175"><circle cx="195" cy="87" r="69" fill="var(--turquoise)"/><circle cx="195" cy="87" r="34.5" fill="none" stroke="var(--violet)" stroke-width="69" pathLength="100" stroke-dasharray="'+(slice*100)+' 100" transform="rotate(-90 195 87)"/>'+marks+'</svg><div class="chartKey">'+split.map(([name,n,p,c])=>'<span><i style="background:'+c+'"></i>'+name+' <b>'+count(n)+'</b></span>').join('')+'</div>';
}
function changeSelection(row){
 selectCell(row,false);
}
$('dashModel').onchange=e=>{
 const choices=pool().filter(r=>r.i===Number(e.target.value));
 const distance=x=>Math.abs(keys.indexOf(x.e)-keys.indexOf(current.e));
 changeSelection(choices.sort((a,b)=>distance(a)-distance(b)||keys.indexOf(a.e)-keys.indexOf(b.e))[0]);
};
$('dashEffort').onchange=e=>changeSelection(by(e.target.value));
$('byEffort').onclick=e=>{
 const btn=e.target.closest('[data-level]');if(!btn)return;
 changeSelection(by(btn.dataset.level));
 $('byEffort').querySelector('[aria-pressed=true]').focus({preventScroll:true});
};
$('jumpGrid').onclick=()=>$('gridStart').scrollIntoView({block:'start'});
$('jumpSummary').onclick=()=>window.scrollTo(0,0);
$('matrixChoice').onclick=()=>window.scrollTo(0,0);
document.querySelector('a.brand').onclick=()=>{if(page==='guide')window.scrollTo(0,0)};
document.querySelector('a[data-page="matrix"]').onclick=()=>{if(page==='matrix')$('gridStart').scrollIntoView({block:'start'})};
function statBlock(n,caption,arrow=''){
 return '<div class="kpi">'+arrow+'<strong>'+n+'</strong><span>'+caption+'</span></div>';
}
function arrowMark(kind,deg){
 return '<svg aria-hidden="true" class="arrowMark" viewBox="0 0 36 36"><circle cx="18" cy="18" r="17" fill="'+kind+'"/><path d="M18 9v18m-8-8 8 8 8-8" stroke="#303545" fill="none" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round" transform="rotate('+deg+' 18 18)"/></svg>';
}
function drawAdvisor(){
 const a=current,b=replacement(a),next=b||alternative(a)||a;
 const gain=+(score(next)-score(a)).toFixed(1),delta=next[mode]/a[mode]-1;
 const deltaText=(delta&&Math.abs(delta)<.001?'&lt;0.1':Math.abs(delta*100).toLocaleString('en-US',{maximumFractionDigits:1}))+'%';
 const caption=delta===0?(mode==='cost'?'Same cost':'Same tokens'):mode==='cost'?(delta<0?'Lower cost':'Higher cost'):(delta<0?'Fewer tokens':'More tokens');
 const second=mode==='cost'?'out':'cost',trade=next[second]/a[second]-1;
 const title=b?'Switch to ':gain>0?'Next upgrade · ':'Alternative · ';
 const extra=b?(trade>0?(second==='cost'?'Cost':'Output tokens')+' +'+(trade*100).toFixed(1)+'%':''):(gain>0?'Selected setting is efficient':'Highest score in view');
 $('matrixChoice').textContent=(b?'Switch to '+label(next)+' · '+deltaText+' '+caption.toLowerCase():'Efficient choice · '+label(a))+' ↑';
 $('currentSummary').innerHTML='<div class="selectedReadings"><h2>'+label(a)+'</h2>'+statBlock(dec(score(a)),metricNames[index]+' score')+statBlock(cash(a.cost),'Cost per task')+'</div><div class="meter"><h2>Output tokens</h2>'+tokenGauge(a.out)+'</div>';
 $('advisor').innerHTML='<h2>'+title+label(next)+'</h2><div class="kpiGrid">'+
  statBlock(deltaText,caption,arrowMark(delta<=0?'var(--turquoise)':'#ff5b28',delta<0?0:delta>0?180:-90))+
  statBlock((gain>0?'+':'')+dec(gain),gain===0?'Same score':gain>0?'Score gain':'Score change',arrowMark(gain<0?'#ff5b28':'#ffbf32',gain>0?-135:gain<0?-45:-90))+
  statBlock(cash(next.cost),'Cost per task')+statBlock(count(next.out),'Output tokens')+'</div>'+
  '<div class="advisorActions">'+(extra?'<span class="'+(b?'warning':'')+'">'+extra+'</span>':'')+'<button id="compareBtn">'+icon('compare',16)+' Compare settings</button></div>';
 $('compareBtn').onclick=()=>{other=next;location.hash='compare'};
 dashboardControl(a);
}
function drawAcrossEfforts(a,b){
 const levels=keys.filter(e=>[a,b].some(x=>{const r=by(x.i+'-'+e);return r&&eligible(r)}));
 const list=a.i===b.i?[a]:[a,b];
 const values=levels.map(e=>list.map(x=>by(x.i+'-'+e)).map(r=>r&&eligible(r)?r:null));
 const max=Math.max(...values.flat().map(r=>r?.[mode]||0));
 const step=10**Math.floor(Math.log10(max/4));
 const ceiling=4*step*[1,1.5,2,2.5,3,4,5,6,8,10].find(n=>n*step*4>=max);
 const tick=n=>mode==='cost'?'$'+Number(n.toFixed(4)):Number((n/1000).toFixed(2))+'k';
 $('compareChart').innerHTML='<h2>'+(mode==='cost'?'Cost per task':'Output tokens')+' by thinking level</h2>'+
 '<div class="vchart"><div class="vscale">'+[0,1,2,3,4].map(j=>'<span style="bottom:'+j*25+'%">'+(j?tick(j*ceiling/4):'0')+'</span>').join('')+'</div>'+
 values.map((rows,i)=>'<div class="vgroup">'+rows.map((r,k)=>r?'<button title="'+label(r)+' · '+unit(r,true)+'" aria-label="Select '+label(r)+', '+unit(r,true)+'" data-pick="'+r.id+'" data-side="'+k+'" style="height:'+r[mode]/ceiling*100+'%;background:var(--'+(k?'turquoise':'violet')+')" aria-pressed="'+(r===a||r===b)+'"><span>'+unit(r)+'</span></button>':'<i></i>').join('')+'<b>'+efforts[levels[i]]+'</b></div>').join('')+'</div>'+
 '<div class="chartKey">'+list.map((r,k)=>'<span><i style="background:var(--'+(k?'turquoise':'violet')+')"></i>'+r.name+'</span>').join('')+'</div>';
}
$('compareChart').onclick=e=>{
 const btn=e.target.closest('button[data-pick]');
 if(!btn)return;
 if(btn.dataset.side==='0')current=by(btn.dataset.pick);else other=by(btn.dataset.pick);
 drawPair();$('compareChart').querySelector('[data-pick="'+btn.dataset.pick+'"]')?.focus({preventScroll:true});
};

function selectCell(r,focus=true){
 $('undo').hidden=true;current=r;other=alternative(r)||r; drawTable();drawAdvisor();
 if(focus)document.querySelector('[data-id="'+r.id+'"]').focus({preventScroll:true});
}
function focusDestination(btn,on){
 const box=document.querySelector('[data-id="'+btn.dataset.go+'"]')?.parentNode;
 box?.classList.toggle('previewDest',on)
}
for(const [evt,on] of [['mouseover',true],['mouseout',false],['focusin',true],['focusout',false]]){
 $('table').addEventListener(evt,e=>{const d=e.target.closest('.dest');if(d)focusDestination(d,on)})
}
$('table').onclick=ev=>{
 const btn=ev.target.closest('button');if(!btn)return;
 if(btn.dataset.go){
  const from=by(btn.dataset.from),to=by(btn.dataset.go);
  selectCell(to);other=from;
  const target=document.querySelector('[data-id="'+to.id+'"]');
  target.scrollIntoView({block:'nearest'});target.parentElement.classList.add('arrived');
  $('undo').hidden=false;$('undo').textContent='Back to '+label(from);
  $('undo').onclick=()=>{selectCell(from);$('undo').hidden=true;document.querySelector('[data-id="'+from.id+'"]').scrollIntoView({block:'nearest'})};
 }else{
  selectCell(by(btn.dataset.id));
  $('gridStart').scrollIntoView({block:'nearest'})
 }
};
$('levels').onclick=()=>{expanded=!expanded;refresh(true)};
function setCaption(){
 $('subtitle').textContent=page==='tasks'?'Choose a model and thinking level that meet your quality bar without wasting tokens.':page==='matrix'?'Select a score to compare. Tap a suggested setting to jump there.':page==='compare'?'Compare two settings on the same benchmark.':'Check where the scores come from and how token pricing works.';
}
function showPage(){
 const route=location.hash.slice(1);
 page=route==='dashboard'?'matrix':['matrix','sources','compare','tasks'].includes(route)?route:'guide';
 document.querySelector('.intro').hidden=page==='guide';
 document.querySelectorAll('nav a').forEach(a=>{
  $(a.dataset.page).hidden=a.dataset.page!==page;
  if(a.dataset.page===page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')
 });
 document.body.dataset.view=page;
 $('jumpGrid').hidden=$('dashSelectors').hidden=page!=='matrix';
 $('filters').hidden=['sources','tasks'].includes(page);
 $('title').textContent={guide:'Model guide',matrix:'Token dashboard',tasks:'Task planner',sources:'Rates & sources',compare:'Compare settings'}[page];
 setCaption();refresh(false);
 if(page==='matrix' && location.hash==='#matrix')$('gridStart').scrollIntoView({block:'start'});
 else window.scrollTo(0,0);
}
window.addEventListener('hashchange',showPage);
$('measure').onchange=()=>{index=$('measure').value;refresh(true)};
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{
 mode=b.dataset.mode;document.querySelectorAll('[data-mode]').forEach(c=>c.setAttribute('aria-pressed',String(c===b)));refresh(true)
});
function refresh(reset){
 if(reset)$('undo').hidden=true;
 if(pool().length<2){index='score';$('measure').value=index}if(!eligible(current))current=pool().find(r=>r.id==='1-max')||pool()[0];
 if(!eligible(other)||page==='matrix')other=alternative(current)||current;
 if(page==='matrix'){drawTable();drawAdvisor();targets(reset)}
 if(page==='compare')drawPair();
 if(page==='guide')window.updateGuide?.();
 window.updateTasks?.();
}
function targets(reset){
 const list=pool(), maxScore=Math.max(...list.map(score)), minScore=Math.min(...list.map(score));
 const a=$('floor'),b=$('ceiling');
 a.min=minScore;a.max=maxScore;b.min=0;b.max=list.length-1;
 if(reset||!a.dataset.ready||a.dataset.ready!==index+mode+expanded+list.length){
 a.value=Math.min(maxScore,Math.max(minScore,Math.round(score(by('2-medium')))));b.value=list.filter(r=>r[mode]<=(mode==='cost'?1:20000)).length-1;
 a.dataset.ready=index+mode+expanded+list.length}
 $('limitLabel').textContent=mode==='cost'?'Maximum cost per task':'Maximum output tokens';
 a.oninput=b.oninput=()=>{
  const max=list.slice().sort(low)[+b.value];
  $('floorVal').textContent=dec(+a.value);$('ceilVal').textContent=unit(max,true);b.setAttribute('aria-valuetext',unit(max,true));
  [a,b].forEach(el=>el.style.setProperty('--pos',100*(el.value-el.min)/(el.max-el.min)+'%'));
  function result(r,id,desc){
   $(id).innerHTML='<button class="result">'+symbol(r.i)+'<b>'+label(r)+'</b><span>'+dec(score(r))+' pts · '+unit(r)+'</span></button>';
   $(id).firstChild.title=desc+'. Show in matrix';
   $(id).firstChild.onclick=()=>{selectCell(r);$('gridStart').scrollIntoView({block:'start'})};
  }
  result(list.filter(r=>score(r)>=+a.value).sort(low)[0],'minResult','Lowest resource use');
  result(list.filter(r=>r[mode]<=max[mode]).sort(high)[0],'maxResult','Highest score');
 };
 a.oninput()
}
function pairCard(r,which){
 const choices=all.filter(k=>k.i===r.i&&Number.isFinite(score(k))).sort((a,b)=>keys.indexOf(a.e)-keys.indexOf(b.e));
 let opts=(data,selected)=>data.map(([v,n])=>'<option value="'+v+'" '+(v===selected?'selected':'')+'>'+n+'</option>').join('');
 return '<article class="panel compareCard"><h2>'+symbol(r.i)+which+'</h2><div class="inputs"><select aria-label="'+which+' model">'+opts(models.map((m,i)=>[i,m.name]).filter(([i])=>all.some(x=>x.i===i&&Number.isFinite(score(x)))),r.i)+'</select><select aria-label="'+which+' effort">'+opts(choices.map(k=>[k.id,efforts[k.e]]),r.id)+'</select></div>'+
 [[metricNames[index]+' score',dec(score(r))+(index==='bl'&&r.ci!=null?' ± '+r.ci:'')],['Cost per task','$'+r.cost.toFixed(4)],['Output tokens',count(r.out)],['Reasoning tokens',count(r.thinking)],['API output / 1M',cash(models[r.i].rates[2])],['Score source',index==='bl'?(r.liveBL?'BenchLeader API':'BL snapshot'):(r.liveAA?.includes(index)?'AA API':'AA snapshot')]].map(([n,v])=>'<div class="stat"><span>'+n+'</span><b>'+v+'</b></div>').join('')+'</article>';
}
function drawPair(){
 $('pair').innerHTML=pairCard(current,'Current')+pairCard(other,'Alternative');
 if(index==='bl'&&current.ci!=null&&other.ci!=null&&current!==other&&Math.abs(score(current)-score(other))<=current.ci+other.ci)$('pair').insertAdjacentHTML('beforeend','<p class="overlap">The reported score ranges overlap. Treat the score difference as uncertain.</p>');
 document.querySelectorAll('.compareCard').forEach((card,i)=>{
 const [m,e]=card.querySelectorAll('select');
 function set(r){if(['none','persistent'].includes(r.e))expanded=true;if(i)other=r;else current=r;drawPair()}
 m.onchange=()=>{const r=by(m.value+'-'+(i?other:current).e);set(r&&Number.isFinite(score(r))?r:all.find(x=>x.i===+m.value&&Number.isFinite(score(x))));document.querySelectorAll('.compareCard')[i].querySelector('select').focus()};
 e.onchange=()=>{set(by(e.value));document.querySelectorAll('.compareCard')[i].querySelectorAll('select')[1].focus()};
 });
 const a=current,b=other, delta=+(score(b)-score(a)).toFixed(1), change=b[mode]-a[mode], saving=Math.abs(change/a[mode])*100;
 const percent=saving>0&&saving<.1?'under 0.1%':saving.toLocaleString('en-US',{maximumFractionDigits:1})+'%';
 const noun=mode==='cost'?'benchmark cost':'output token use';
 const title=a===b?'Same setting':delta>=0&&change<=0&&(delta||change)?'Switch to '+label(b):delta<=0&&change>=0&&(delta||change)?'Keep '+label(a):'Weigh the tradeoff';
 $('verdict').innerHTML='<h2>'+icon('trend',22)+title+'</h2><p>'+(a===b?'Choose a different model or thinking level to compare.':label(b)+' scores '+(delta===0?'the same':dec(Math.abs(delta))+(Math.abs(delta)===1?' point ':' points ')+(delta>0?'higher':'lower'))+(delta?' than ':' as ')+label(a)+'. '+(change?'Its '+noun+' is '+percent+(change>0?' higher.':' lower.'):'Both have the same '+noun+'.'))+'</p><button class="primary" id="back">Show '+(a!==b&&delta>=0&&change<=0?'alternative':'current')+' in matrix</button>';
 drawAcrossEfforts(a,b);
 $('back').onclick=()=>{if(delta>=0&&change<=0)current=other;other=alternative(current);location.hash='matrix'};
}
$('links').innerHTML=models.map((m,i)=>'<a href="https://artificialanalysis.ai/models/'+m.id+'" target="_blank" rel="noopener">'+symbol(i)+m.name+'</a>').join('');
$('rates').innerHTML='<thead><tr><th rowspan="2">Model</th><th colspan="3">API dollars</th><th colspan="3">Work / Codex credits</th></tr><tr>'+['Input','Cached','Output','Input','Cached','Output'].map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+models.map(m=>'<tr><th>'+m.name+'</th>'+m.rates.map(n=>'<td>$'+n.toFixed(2)+'</td>').join('')+m.rates.map(n=>'<td>'+count(n*25)+'</td>').join('')+'</tr>').join('')+'</tbody>';
showPage();
