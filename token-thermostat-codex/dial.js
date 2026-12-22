/* One angular coordinate per target, shared by the scale, ticks and labels. */
(() => {
  const angle = 38.4;
  const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const number = value => String(Math.round(value * 10) / 10);
  const name = row => row ? row.name.split(' · ')[0] : 'No match';
  const effort = row => row ? ({low:'Low',medium:'Medium',high:'High',xhigh:'Extra high',max:'Max'})[row.effort || row.e] || '' : '';
  function point(r, degrees) {
    const a = degrees * Math.PI / 180;
    return (200 + r * Math.sin(a)).toFixed(2)+' '+(254 - r * Math.cos(a)).toFixed(2);
  }
  function arc(r, a, width) {
    return 'M'+point(r,a-width)+' A'+r+' '+r+' 0 0 1 '+point(r,a+width);
  }
  function text(y, value, size, color, a=0, weight=700) {
    return `<text transform="rotate(${a} 200 254)" x="200" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}">${escape(value)}</text>`;
  }
  function side(direction, value, row) {
    const a = direction * angle;
    const color = direction < 0 ? 'var(--minAA)' : 'var(--maxAA)';
    const label = direction < 0 ? 'MINIMUM' : 'MAXIMUM';
    function curve(r, title, size, fill, weight=700) {
      const id = 'aa-'+label+r;
      return `<defs><path id="${id}" d="${arc(r,a,36)}"/></defs>
        <text font-size="${size}" font-weight="${weight}" fill="${fill}"><textPath href="#${id}" xlink:href="#${id}" startOffset="50%">${escape(title)}</textPath></text>`;
    }
    return curve(202,label,11,color) + text(81,value,value.length>3?22:28,color,a)
      + curve(104,label,10.5,color) + curve(87,name(row),Math.min(13,145/name(row).length),'var(--dialInk)')
      + `<path d="${arc(81,a,21)}" stroke="var(--dialMuted)" opacity=".6" fill="none"/>`
      + curve(68,effort(row),11.5,color,500);
  }
  function mark(a,y,length,width,color,opacity) {
    return `<path transform="rotate(${a} 200 254)" d="M200 ${y}v${length}" stroke="${color}" stroke-width="${width}" opacity="${opacity}" stroke-linecap="round"/>`;
  }
  let scale = '';
  const stops = [[85,175,255],[80,209,222],[98,237,159],[255,218,99],[255,107,108]];
  for(let i=-29;i<=29;i++){
    const pos = Math.min(4,Math.max(0,2+i/8)), j = Math.min(3,Math.floor(pos));
    const rgb = stops[j].map((v,k)=>Math.round(v+(stops[j+1][k]-v)*(pos-j)));
    const mix = Math.round((pos-j)*10000)/100;
    const from='var(--aaScale'+j+',rgb('+stops[j].join(',')+'))';
    const to='var(--aaScale'+(j+1)+',rgb('+stops[j+1].join(',')+'))';
    const paint='color-mix(in srgb,'+from+' '+(100-mix)+'%,'+to+')';
    scale += mark(i*angle/16,91,7,4.6,'rgb('+rgb.join(',')+')',Math.min(1,(30-Math.abs(i))/14))
      .replace('/>',' style="stroke:'+paint+'"/>');
  }
  let ticks = '';
  for(let i=-35;i<=35;i++){
    const color = i===-10?'var(--minAA)':i===10?'var(--maxAA)':'var(--dialInk)';
    ticks += mark(i*angle/10,128,i%5?4:8,Math.abs(i)===10?2:i%5?.8:1.5,color,Math.abs(i)===10?1:i%5?.26:.63);
  }
  function draw(node, band, best, rows, compare) {
    if(!band){node.replaceChildren();node.removeAttribute('aria-label');return}
    const {low,high}=endpoints(band,rows,compare);
    const max = number(band.max)+(band.open?'+':'');
    const opt = number(band.opt);
    const describe = r => r ? name(r)+' '+effort(r)+', '+number(r.score)+' AA' : 'No match';
    const warning = [band.open?'Upper limit unknown.':best && best.score>band.max?'Above estimated range.':'',band.review].filter(Boolean).join(' ');
    const summary = 'Minimum '+number(band.min)+', '+describe(low)+'. Optimal '+opt+', '+describe(best)+'. Maximum '+max+', '+describe(high)+'.';
    node.setAttribute('aria-label',summary+' '+warning);
    node.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 27 400 383" text-anchor="middle" aria-hidden="true">
      <defs>
        <radialGradient id="aaFace" cx="38%" cy="22%" r="80%"><stop stop-color="var(--dialTop)"/><stop offset="1" stop-color="var(--dialBase)"/></radialGradient>
        <linearGradient id="aaRim" x2=".2" y2="1"><stop stop-color="var(--dialRim)"/><stop offset=".38" stop-color="var(--dialTop)"/><stop offset="1" stop-color="var(--dialEdge)"/></linearGradient>
      </defs>
      ${scale}
      <circle cx="200" cy="254" r="141" fill="url(#aaRim)" style="filter:drop-shadow(0 5px 4px #0005)"/>
      <circle cx="200" cy="254" r="135" stroke="var(--dialEdge)" stroke-width="3" fill="url(#aaFace)"/>
      ${ticks}
      <path d="M188 115L200 102L212 115Z" fill="var(--dialRim)"/>
      <path d="M190 116L200 104L210 116Z" fill="var(--optAA)"/>
      ${text(47,'OPTIMAL',11,'var(--optAA)')}${text(81,opt,opt.length>3?29:38,'var(--optAA)')}
      ${side(-1,number(band.min),low)}${side(1,max,high)}
      ${text(241,best?'RECOMMENDED':'',11,'var(--dialMuted)',0,500)}
      ${text(275,name(best),Math.min(30,326/name(best).length),'var(--dialInk)')}
      ${best ? `<path d="M130 286h140" stroke="var(--dialMuted)" opacity=".55"/>
      <rect x="141" y="297" width="118" height="28" rx="7" fill="var(--dialBadge)"/>
      ${text(316,effort(best).toUpperCase(),14,'var(--badgeInk)')}
      ${text(351,number(best.score)+' AA points',14,'var(--dialMuted)',0,500)}` : ''}
    </svg>${warning?'<small>'+escape(warning)+'</small>':''}`;
  }

  // Comparison and dial use the same qualifying endpoint settings.
  function endpoints(band, rows, compare) {
    const pick = target => rows.filter(r=>Number.isFinite(r.score)&&r.score>=target&&Number.isFinite(r.cost)&&r.cost>0).sort(compare)[0];
    return band ? {low:pick(band.min),high:pick(band.max)} : {};
  }
  function tradeoff(node, band, best, rows, compare) {
    if(!node) return {};
    if(!band){node.hidden=true;node.replaceChildren();return {}}
    const {low,high}=endpoints(band,rows,compare);
    const entries=[['min','Minimum',low],['opt','Optimal',best],['max','Maximum',high]];
    const known=entries.filter(([, ,row])=>row);
    const positive=x=>Number.isFinite(x)&&x>0;
    const value=r=>r?r.cost:null;
    const fmt=x=>'$'+x.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:x<.01?4:2});
    const maxValue=Math.max(1e-12,...known.map(([, ,r])=>value(r)));
    const baseline=value(best);
    const same=(a,b)=>a&&b&&a.id!=null&&a.id===b.id;
    const signed=x=>(x>0?'+':x<0?'−':'')+Math.abs(x)+'%';
    const percent=x=>Math.round((x/baseline-1)*100);
    node.hidden=false;
    node.innerHTML='<div class="tradeoff-heading"><strong>Efficiency comparison</strong><span>AA benchmark cost / task · vs. optimal</span></div><div class="tradeoff-rows" role="list">'+entries.map(([key,label,row])=>{
      const amount=value(row);
      const delta=key==='opt'?(row?'Recommended':'No match'):!row?'No match':same(row,best)?'Same setting':positive(baseline)&&positive(amount)?signed(percent(amount)):'';
      const detail=key==='min'&&row&&row.score<band.opt?' · Below target':key==='max'&&band.open?' · Ceiling unknown':'';
      return '<div class="tradeoff-row tradeoff-'+key+'" role="listitem"><div class="tradeoff-top"><span>'+label+'</span><span class="tradeoff-delta">'+delta+'</span></div><div class="tradeoff-data"><span>'+escape(row?name(row)+' · '+effort(row):'No qualifying setting')+'</span><b>'+ (positive(amount)?fmt(amount):'—')+'</b></div>'+
      '<div class="tradeoff-track" aria-hidden="true"><span style="width:'+(positive(amount)?Math.min(100,amount/maxValue*100).toFixed(2):0)+'%"></span></div>'+
      '<div class="tradeoff-note">'+(row?number(row.score)+' AA'+detail:label==='Maximum'&&band.open?'Upper limit unknown':'')+'</div></div>';
    }).join('')+'</div>';
    if(best&&high&&!same(best,high)&&!band.open&&positive(baseline)&&positive(value(high))){
      const saving=Math.round((1-baseline/value(high))*100), gained=Math.round((high.score-best.score)*10)/10;
      if(saving>0&&gained>=0) node.innerHTML+='<div class="tradeoff-summary"><strong>'+saving+'% lower cost</strong><span> vs. maximum'+(gained>0?' · +'+gained+' AA to upgrade':'')+'</span></div>';
    }
    return {low,high};
  }

  globalThis.ThermoV2.draw = draw;
  globalThis.ThermoV2.tradeoff = tradeoff;
})();
