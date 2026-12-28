/* ---------- stats ---------- */
function drawStats(per){
 const all=sum(per,()=>true),t3=sum(per,s=>s.t==='3'),mid=sum(per,s=>s.t==='m'),pnt=sum(per,s=>s.t==='p'),ft=sum(per,s=>s.t==='f');
 const fg=sum(per,s=>s.t!=='f');
 const efg=fg.a?Math.round((fg.m+.5*t3.m)/fg.a*100)+'%':'–';
 const nSess=Object.keys(sessions).filter(d=>inRange(d)&&sessTotals(sessions[d]).a).length;
 $('stitle').textContent='Your stats · '+rangeName();
 const K=[
  {n:'Overall',v:pctTxt(all.m,all.a),s:`${all.m} of ${all.a}`,main:1},
  {n:'Threes',v:pctTxt(t3.m,t3.a),s:`${t3.m} of ${t3.a}`},
  {n:'Midrange',v:pctTxt(mid.m,mid.a),s:`${mid.m} of ${mid.a}`},
  {n:'At the rim',v:pctTxt(pnt.m,pnt.a),s:`${pnt.m} of ${pnt.a}`},
  {n:'Free throws',v:pctTxt(ft.m,ft.a),s:`${ft.m} of ${ft.a}`},
  {n:'Effective FG% (eFG)',v:efg,s:'A three counts 1.5×'},
  {n:'Sessions',v:nSess,s:all.a?`Avg ${Math.round(all.a/Math.max(nSess,1))} shots`:'None yet'}
 ];
 $('kpis').innerHTML=`<div class="board"><div class="bmain"><span>Overall</span><b>${K[0].v}</b><small>${K[0].s} · ${nSess} ${nSess===1?'session':'sessions'}</small></div></div>
 <div class="bgrid">${K.slice(1,5).map(k=>`<div><span>${k.n}</span><b>${k.v}</b><small>${k.s}</small></div>`).join('')}</div>`;

 $('zones').innerHTML=ZONES.map(z=>{const x=sum(per,s=>s.z===z.z);const c=color(x.m,x.a);
  return `<div class="zone" style="border-inline-start:5px solid ${c}"><span>${z.n}</span><b>${pctTxt(x.m,x.a)}</b><small>${x.a?x.m+'/'+x.a:'No shots'}</small></div>`}).join('');

 const shot=SPOTS.filter(s=>s.t!=='f'&&per[s.id].a>=5).sort((a,b)=>per[b.id].m/per[b.id].a-per[a.id].m/per[a.id].a);
 const stkCard=STK.best>0?`<div class="stk"><span>Longest streak</span><b>${STK.best} in a row${STK.bestSpot?' · '+(SPOTS.find(x=>x.id===STK.bestSpot)||{n:''}).n:''}</b></div>`:'';
 $('hl').innerHTML=(shot.length>=2?`<div><span>Best spot</span><b>${shot[0].n} · ${pctTxt(per[shot[0].id].m,per[shot[0].id].a)}</b></div><div class="cold"><span>Worth working on</span><b>${shot.at(-1).n} · ${pctTxt(per[shot.at(-1).id].m,per[shot.at(-1).id].a)}</b></div>`:'<div style="grid-column:1/-1"><span>Best and weakest spot</span><b>Show up after at least 5 shots at two field spots</b></div>')+stkCard;

 const list=SPOTS.filter(s=>per[s.id].a).sort((a,b)=>per[b.id].m/per[b.id].a-per[a.id].m/per[a.id].a||per[b.id].a-per[a.id].a);
 $('bars').innerHTML=list.length?list.map(s=>{const p=per[s.id];return `<button class="bar" data-id="${s.id}"><span>${s.n}</span><span class="track"><span class="fill" style="display:block;width:${p.m/p.a*100}%;background:${color(p.m,p.a)}"></span></span><span class="v">${pct(p.m,p.a)}% <small>${p.m}/${p.a}</small></span></button>`}).join(''):'<div class="empty">No shots in this time range yet.</div>';

 const days=Object.keys(sessions).filter(d=>sessTotals(sessions[d]).a).sort().reverse();
 const tb=$('hist').tBodies[0];
 tb.innerHTML=days.length?days.map(d=>{const t=sessTotals(sessions[d]);return `<tr><td>${esc(fmtDate(d))}</td><td>${t.m}/${t.a}</td><td><b>${pctTxt(t.m,t.a)}</b></td><td>${t.a3?t.m3+'/'+t.a3:'–'}</td><td class="del"><button data-del="${esc(d)}">Delete</button></td></tr>`}).join(''):'<tr><td colspan="5" class="empty">No sessions yet.</td></tr>';
 drawTrend();
}

function drawTrend(){
 const svg=$('trend');const W=svg.clientWidth||400,H=220,P={l:46,r:12,t:12,b:26};
 const days=Object.keys(sessions).filter(d=>inRange(d)&&sessTotals(sessions[d]).a).sort().slice(-20);
 svg.style.height=days.length<2?'70px':'';if(days.length<2){svg.innerHTML=`<text x="${W/2}" y="38" text-anchor="middle">Log a second session to see your trend</text>`;return}
 const iw=W-P.l-P.r,ih=H-P.t-P.b;
 const X=i=>P.l+8+(i/(days.length-1))*(iw-16);
 const Y=v=>P.t+ih-(v/100)*ih;
 let g='';
 for(const v of [0,25,50,75,100])g+=`<line x1="${P.l}" x2="${W-P.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${P.l-8}" y="${Y(v)+4}" text-anchor="end">${v}%</text>`;
 const pts=days.map((d,i)=>{const t=sessTotals(sessions[d]);return{x:X(i),all:t.m/t.a*100,t3:t.a3?t.m3/t.a3*100:null,d}});
 const line=(k,c)=>{const ps=pts.filter(p=>p[k]!=null);if(!ps.length)return'';return `<polyline fill="none" stroke="${c}" stroke-width="2.5" stroke-linejoin="round" points="${ps.map(p=>p.x+','+Y(p[k])).join(' ')}"/>`+ps.map(p=>`<circle cx="${p.x}" cy="${Y(p[k])}" r="3.5" fill="${c}"/>`).join('')};
 g+=line('t3','var(--cold)')+line('all','var(--accent)');
 // counted back from the newest session, at least 40px apart, so two dates never print over each other
 const step=Math.max(Math.ceil(days.length/6),Math.ceil(40/(X(1)-X(0))));
 pts.forEach((p,i)=>{if((days.length-1-i)%step===0){const [,m,d]=p.d.split('-');g+=`<text x="${p.x}" y="${H-6}" text-anchor="middle">${d}/${m}</text>`}});
 svg.innerHTML=g;
}

function render(){setTimeout(playerCheck,0);try{drawStreak()}catch(e){}const per=agg();drawCourt(per);drawEntry(per);drawStats(per);
 document.querySelectorAll('.range button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.r===range))}

