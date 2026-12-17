'use strict';
// No provider rate is treated as a task-specific measurement.
const taskFactors=['Reasoning','Ambiguity','Judgment','Context','Precision','Consequences','Autonomy','Specialization'];
const objectives={balance:'Balanced',cost:'Lowest cost',out:'Fewest tokens'};
const scenarioDefaults={complexity:1,stakes:1,volume:1,delta:0,tolerance:2,objective:'balance',dollars:0,tokens:0,requireObserved:false};
function taskTarget(task,s){
 const base=10+2*task.ratings.reduce((a,b)=>a+b,0);
 const change=[(s.complexity-1)*8,(s.stakes-1)*4,(s.volume-1)*2];
 const suggested=Math.max(1,Math.min(85,base+change.reduce((a,b)=>a+b,0)));
 const target=Math.max(1,Math.min(85,suggested+s.delta));
 return {base,change,suggested,target,min:Math.max(0,target-s.tolerance),upper:target+s.tolerance};
}
function trialKey(task,s){return [task.id,s.complexity,s.stakes,s.volume].join('/')}
function projected(r,trial){
 const measured=trial&&trial.n>0;
 const p=measured?trial.ok/trial.n:1;
 const dollars=measured&&trial.usd!=null?trial.usd:r.cost;
 const tokens=measured&&trial.tokens!=null?trial.tokens:r.out;
 const redo=measured?trial.correction||0:0;
 const ec=p?(dollars+(1-p)*redo)/p:Infinity;
 const et=p?tokens/p:Infinity;
 return {...r,trial,p:measured?p:null,ec,et,balance:Math.sqrt(ec*et),attemptUSD:dollars,attemptTokens:tokens}
}
const axisValue=(r,k)=>k==='cost'?r.ec:k==='out'?r.et:r.balance;
function calculate(task,s,rows,logs={}){
 const bounds=taskTarget(task,s),history=logs[trialKey(task,s)]||{};
 const allRows=rows.filter(r=>Number.isFinite(r.score)&&r.out>0&&r.cost>0&&!['none','persistent'].includes(r.e)).map(r=>projected(r,history[r.id]));
 const options=allRows.filter(r=>Number.isFinite(r.ec)&&(!s.requireObserved||r.p!=null)&&(!s.dollars||r.ec<=s.dollars+1e-9)&&(!s.tokens||r.et<=s.tokens+1e-9));
 const sort=(a,b)=>axisValue(a,s.objective)-axisValue(b,s.objective)||b.score-a.score||a.ec-b.ec||a.et-b.et;
 const viable=options.filter(r=>r.score>=bounds.min).sort(sort);
 const best=viable[0],strongest=viable.slice().sort((a,b)=>b.score-a.score||sort(a,b))[0];
 const step=best?viable.filter(r=>r.score>best.score&&r.score>=Math.min(bounds.upper,best.score+3))[0]||viable.find(r=>r.score>best.score):null;
 const upgrade=best?viable.find(r=>r.score>best.score):null;
 return {...bounds,best,step,strongest,upgrade,allRows,options,viable,sort,status:best?'Estimated':'Insufficient evidence'};
}
function plainWords(text){
 return text.toLowerCase().replace(/e-mail/g,'email').replace(/[^a-z0-9]+/g,' ').trim().split(/ +/).filter(w=>w&&!/^(?:i|a|the|to|please|want|need|my|me|for|of|an|on|in|do|can|you|it|this|and|with|is|some|our|at|from|that)$/.test(w)).map(w=>w.replace(/ies$/,'y').replace(/(ing|ed|s)$/,'').replace(/e$/,'').replace(/([a-z])\1$/,'$1'))
}
function matchTasks(raw){
 const a=plainWords(raw),full=' '+a.join(' ')+' ';
 if(!a.length)return [];
 return catalog.map(t=>{
  const candidates=[t.name,...t.keywords].map(plainWords);
  const rank=Math.max(...candidates.map(parts=>{
   const yes=parts.filter(w=>a.includes(w)).length;
   const phrase=full.includes(' '+parts.join(' ')+' ');
   return (yes===parts.length?8:0)+yes*3+(phrase?3:0)-(parts.length-yes);
  }));
  return {t,rank}
 }).filter(x=>x.rank>1).sort((a,b)=>b.rank-a.rank||a.t.id-b.t.id)
}
function inferScenario(text){
 const s={...scenarioDefaults};
 if(/complex|complicated|detailed|multi.step|conflicting|difficult|intricate|several sources|ambiguous/i.test(text))s.complexity=2;
 else if(/simple|routine|quick|brief|straightforward/i.test(text))s.complexity=0;
 if(/critical|high.stakes|binding|court filing|irreversible|final approval|sensitive|high risk/i.test(text))s.stakes=2;
 else if(/low.stakes|low risk|internal only|rough draft/i.test(text))s.stakes=0;
 if(/large|lengthy|extensive|long|many files|bulk|hundreds|thousands|\b([3-9]\d|\d{3,})[ -]*(pages?|files?|documents?)\b/i.test(text))s.volume=2;
 else if(/short|one page|single page|few lines/i.test(text))s.volume=0;
 return s
}
