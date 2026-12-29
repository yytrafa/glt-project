const LSW='workout-log-v1',LSL='workout-level-v1';
let wlog={};      // date -> {progId:[exId,...]}
let prog='agility',lvl=2,wcol=null,wdirty=new Set(),wtimers={},wsynced=false;
const exId=(p,g,i)=>p+'.'+g+'.'+i;
const allIds=p=>p.groups.flatMap((g,gi)=>g.ex.map((e,i)=>exId(p.id,gi,i)));
const pick=(v)=>Array.isArray(v)?v[lvl]:v;

try{const old=localStorage.getItem('custom-workout-v1');if(old&&!localStorage.getItem('custom-workout-v1:Rafa11'))localStorage.setItem('custom-workout-v1:Rafa11',old);localStorage.removeItem('custom-workout-v1')}catch(e){}
const CWK=()=>'custom-workout-v1:'+pkey();
function setCustom(c){const i=PROGRAMS.findIndex(x=>x.id==='custom');if(i>=0)PROGRAMS.splice(i,1);if(c&&Array.isArray(c.groups)&&c.groups.length)PROGRAMS.push({...c,id:'custom'})}
function loadCustom(){let c=null;try{c=JSON.parse(localStorage.getItem(CWK())||'null')}catch(e){}setCustom(c)}
loadCustom();stkLoad();
function wclean(o){const out={};for(const [d,v] of Object.entries(o||{})){if(!/^\d{4}-\d\d-\d\d$/.test(d)||!v||typeof v!=='object')continue;const day={};
 for(const p of PROGRAMS){const ids=new Set(allIds(p));const got=Array.isArray(v[p.id])?v[p.id].filter(x=>ids.has(x)):[];if(got.length)day[p.id]=[...new Set(got)]}
 if(Object.keys(day).length)out[d]=day}return out}
const LSWK=()=>LSW+':'+pkey();
function wloadLocal(){wlog={};try{wlog=wclean(JSON.parse(localStorage.getItem(LSWK())||'{}'))}catch(e){}}
wloadLocal();
function wsaveLocal(){try{localStorage.setItem(LSWK(),JSON.stringify(wlog))}catch(e){}}

const MENU=[
 {tab:'recovery',g:'Recovery',d:'Mobility and stretching. No equipment, any small space.',c:'#5fb4ff',ids:['rcpost','rcflow','rcgame','rcankle']},
 {tab:'shooting',g:'Shooting workouts',d:'Researched shooting workouts. You need a ball and a hoop.',c:'var(--warm)',ids:['shfull','shform','shspot','shdribble','shmove','shfatigue','shtest']},
 {g:'Lower body',d:'Strength, plyos, or both mixed together',c:'var(--accent)',ids:['legs','lplyo','lmix']},
 {g:'Upper body and core',d:'Strength work for the upper body and the trunk',c:'var(--hot)',ids:['upper','core']},
 {g:'Athletic skills',d:'Moving and jumping like a basketball player',c:'var(--cold)',ids:['agility','plyo','plyos']},
 {g:'Full sessions',d:'Complete workouts that mix everything',c:'var(--hot)',ids:['strA','strB','full']},
 {tab:'handling',g:'Full sessions',d:'All three skills in one workout',c:'var(--accent)',ids:['bhfull','bhstill']},
 {tab:'handling',g:'Focused drills',d:'One skill at a time',c:'var(--warm)',ids:['bhspeed','bhcontrol','bhpace','bhtwo']}];
let wtab=(()=>{try{return localStorage.getItem('workout-cat-v1')||'gym'}catch(e){return 'gym'}})();
const tabOf=id=>(MENU.find(m=>m.ids.includes(id))?.tab)||(PROGRAMS.find(p=>p.id===id)?.cat)||'gym';
let wview='menu';
const CATS=[['handling','Ball handling workout','Speed, control, change of pace','<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18M5.6 5.6c3 3 3 9.8 0 12.8M18.4 5.6c-3 3-3 9.8 0 12.8"/>'],
 ['shooting','Shooting workout','Form, catch and shoot, off the dribble','<path d="M4 4h16M7 4v3a5 5 0 0 0 10 0V4"/><path d="M9 12l1 8M15 12l-1 8M12 12v8"/>'],
 ['gym','Gym workout','Strength, plyos, agility, core','<path d="M6 8v8M3 10v4M18 8v8M21 10v4M6 12h12"/>'],
 ['recovery','Recovery','Mobility and stretching','<path d="M12 3c2.5 3 2.5 6 0 9-2.5-3-2.5-6 0-9z"/><path d="M4 11c3.5.5 6 2.6 8 6.5-3.8.4-6.6-1.6-8-6.5zM20 11c-3.5.5-6 2.6-8 6.5 3.8.4 6.6-1.6 8-6.5z"/><path d="M12 17.5V21"/>']];
function catPicker(){return `<div class="catpick"><h2>What do you want to train?</h2><div class="cats" role="group" aria-label="Workout type">${CATS.map(([k,n,d,ic])=>`<button data-cat="${k}" aria-pressed="${wtab===k}"><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg><b>${n}</b><span>${d}</span></button>`).join('')}</div></div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-cat]');if(!b)return;wtab=b.dataset.cat;try{localStorage.setItem('workout-cat-v1',wtab)}catch(x){}wrender()});
function placeSwitch(){return `<div class="place" role="group" aria-label="Where you train"><button data-place="gym" aria-pressed="${place==='gym'}">Gym</button><button data-place="home" aria-pressed="${place==='home'}">Home · no equipment</button></div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-place]');if(!b)return;place=b.dataset.place;try{localStorage.setItem('workout-place-v1',place)}catch(x){}wrender()});
function drawProgs(){
 if(wview==='build'){drawBuild();return}
 const td=wlog[today()]||{};
 $('menu').innerHTML=catPicker()+(wtab==='gym'?`<div class="placebar"><div><b>Where are you training?</b><span>${place==='home'?'Home: only you and your sneakers, in a small space.':'Gym: dumbbells, bars, boxes and medicine balls.'}</span></div>${placeSwitch()}</div>`:'')+MENU.filter(m=>(m.tab||'gym')===wtab).map(m=>`<section class="mgrp"><h2>${m.g}</h2><p>${m.d}</p><div class="tiles">${m.ids.map(id=>{const p=PROGRAMS.find(x=>x.id===id);const tot=allIds(p).length,n=(td[id]||[]).length;
  return `<a class="tile" href="#w-${id}" style="--c:${m.c}"><b>${p.n}</b><span>${p.t}</span><span class="tm"><span>${tot} exercises · ${p.shots?`<b class="shots">${p.shots} makes</b>`:p.time}</span>${n?`<em>${n}/${tot} today</em>`:''}</span>${n?`<span class="tb"><i style="width:${n/tot*100}%"></i></span>`:''}</a>`}).join('')}</div></section>`).join('');
}
function drawProg(){
 const p=PROGRAMS.find(x=>x.id===prog);if(!p){if(location.hash==='#w-'+prog)location.hash=prog==='custom'?'#build':'#workouts';prog=null;return}const done=new Set((wlog[today()]||{})[p.id]||[]);
 const ids=allIds(p);const n=ids.filter(i=>done.has(i)).length;
 const grp=MENU.find(m=>m.ids.includes(p.id));
 let h=`<div class="kicker">${grp?grp.g:(p.kicker||'')}${usesPlace(p.id)?(place==='home'?' · At home':' · In the gym'):''}</div><h2>${p.n}</h2>${usesPlace(p.id)?placeSwitch():''}<div class="freq">${p.freq}</div>${p.shots?`<div class="shotsbig"><b>${p.shots}</b> makes in this workout</div>`:''}<p class="intro">${p.intro}</p>
 <div class="pbar"><span>Today: ${n} of ${ids.length} exercises</span><span class="track"><span class="fill" style="width:${n/ids.length*100}%"></span></span></div>${p.stages?p.groups.map((g,gi)=>`<button class="startall" data-timer="${exId(p.id,gi,0)}">${PLAY}Stage ${gi+1}${g.note?' · '+g.note.split(' · ')[0].toLowerCase():''}</button>`).join(''):`<button class="startall" data-timer="${ids[0]}">${PLAY}Start workout</button>`}`;
 p.groups.forEach((g,gi)=>{
  h+=`<div class="grp"><h3>${g.g}</h3>${g.note?`<div class="gnote">${g.note}</div>`:''}${g.pair?'<div class="gnote">Alternate: one set of each, then rest</div>':''}`;
  g.ex.forEach((e0,i)=>{const id=exId(p.id,gi,i);const on=done.has(id);const e=eff(p.id,id,e0);
   h+=`<label class="ex${on?' done':''}"><input type="checkbox" data-ex="${id}"${on?' checked':''}><div><div class="nm">${pick(e.n)}</div><div class="meta"><b>${pick(e.d)}</b>${e.r?`<span>Rest ${e.r}</span>`:''}</div>${e.w?`<div class="why">${e.w}</div>`:''}${courtFor(pick(e.n))?courtSVG(courtFor(pick(e.n))):''}${timerBtn(p,e,id)}</div>${courtFor(pick(e.n))?'':figSVG(figFor(pick(e.n)))}</label>`});
  h+='</div>'});
 if(p.steps)h+=`<div class="grp"><h3>Progression</h3><ol class="steps">${p.steps.map(x=>`<li>${x}</li>`).join('')}</ol></div>`;
 $('prog').innerHTML=h;figsScan($('prog'));courtsScan($('prog'));
}
function drawSide(){if(!$('wkn'))return;
 const days=[];for(let k=6;k>=0;k--){const d=new Date();d.setDate(d.getDate()-k);const key=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');days.push({key,lbl:['S','M','T','W','T','F','S'][d.getDay()]})}
 const active=days.filter(d=>wlog[d.key]&&Object.keys(wlog[d.key]).length).length;
 $('wkn').textContent=active;$('wknl').textContent=active===1?'training day in the last 7 days':'training days in the last 7 days';
 $('days').innerHTML=days.map(d=>`<div><i class="${wlog[d.key]?'on':''}"></i>${d.lbl}</div>`).join('');
 const rec=Object.keys(wlog).sort().reverse().slice(0,5);
 $('recent').innerHTML=rec.length?rec.map(d=>`<li><b>${esc(fmtDate(d))}</b><span>${Object.keys(wlog[d]).map(id=>{const p=PROGRAMS.find(x=>x.id===id);return p?p.n+' ('+wlog[d][id].length+')':''}).join(', ')}</span></li>`).join(''):'<li><span>No exercises ticked yet. Tick an exercise when you finish it.</span></li>';
}
function drawStatic(){
 $('srcs').innerHTML=SRCS.map(([t,u])=>`<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('');
}
function wrender(){drawProgs();drawProg();drawSide()}

// ticks from this device and from the account, by the same rules as joinDay
function joinDone(mine,was,cloud,less){const out={};
 for(const p of new Set([...Object.keys(mine),...Object.keys(cloud)])){const X=mine[p]||[],W=was[p]||[],C=cloud[p]||[],
  l=[...new Set([...X,...C])].filter(i=>C.includes(i)===W.includes(i)?X.includes(i):C.includes(i)||!less.includes(i));if(l.length)out[p]=l}
 return out}
function wpersist(d){
 wsaveLocal();if(!wcol)return;
 wdirty.add(d);clearTimeout(wtimers[d]);
 wtimers[d]=setTimeout(async()=>{wtimers[d]=0;
  try{const v=wlog[d]||{},was=seen.done[d]||{},less=Object.keys(was).flatMap(p=>was[p].filter(x=>!(v[p]||[]).includes(x)));   // less: unticked here
   await wcol.doc(d).set({date:d,done:v,less,updated:Date.now()});setSync('Saved to your account')}
  catch(e){setSync('Saving to your account failed. Your data is saved on this device.')}
  finally{wdirty.delete(d)}},700);
}
