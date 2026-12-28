/* ---------- first-time guide: a few picture pages ---------- */
const TCOURT=(hl,extra='')=>`<svg viewBox="0 0 200 150" class="tcourt"><rect x="4" y="4" width="192" height="142" rx="12" fill="var(--floor)"/>
 <rect x="74" y="4" width="52" height="62" fill="var(--paint)"/><g fill="none" stroke="var(--court-line,#fff)" stroke-width="2"><rect x="74" y="4" width="52" height="62"/><circle cx="100" cy="66" r="18"/><path d="M22 4v34a78 78 0 0 0 156 0V4"/><circle cx="100" cy="18" r="5"/></g>
 ${[[22,30],[44,84],[70,108],[100,116],[130,108],[156,84],[178,30],[100,74]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="8" fill="${i===hl?'var(--go)':'rgba(255,255,255,.85)'}" stroke="rgba(0,0,0,.35)"/>`).join('')}
 ${hl>=0?`<circle cx="22" cy="30" r="13" fill="none" stroke="var(--accent)" stroke-width="2.5" class="tpulse"/>`:''}${extra}</svg>`;
const TFINGER=(x,y)=>`<g class="tfinger" transform="translate(${x} ${y})"><path d="M0 0c3-1 5 1 5 4v9l6 1c3 1 4 3 3 6l-3 10H2l-7-11c-1-2 1-4 3-3l2 2V4c0-2 0-3 0-4z" fill="#fff" stroke="#222" stroke-width="1.3"/></g>`;
const TVBOX=vCanListen?'Talk and count, no hands':'Count by voice';
const TOUR=[
 {t:'Welcome to GLT',d:'Green Light Training. Log every shot, follow workouts and watch yourself get better.',pic:()=>`<div class="tlogo">${(document.querySelector('header .logo')||{outerHTML:''}).outerHTML}</div>`},
 {t:'1. Tap a spot',d:'Pick where you shoot from on the court.',pic:()=>TCOURT(0,TFINGER(26,34))},
 {t:'2. Made or missed',d:'Tap after every shot. The spot turns green as you shoot better.',pic:()=>`<div class="tmock"><div class="tbig">7<small>/10</small> <em>70%</em></div><div class="trow"><span class="tb go">Made +1</span><span class="tb miss">Missed +1</span></div><div class="tstreak">🔥 4 in a row</div></div>`},
 {t:'3. Just talk to the app',voice:1,steps:[...(vCanListen?['Tap “Talk and count, no hands”','Put the phone down']:['Tap the voice box','Tap the mic on your keyboard']),'Say the spot, then in or out after every shot'],tip:'Best with headphones that have a mic',pic:()=>`<div class="tvoice" id="tvoice">
  <div class="tvspot"><span class="tvdot"></span><b id="tvspot">Pick a spot</b><span class="tvnum"><b id="tvm">0</b> made · <b id="tva">0</b> shots</span></div>
  <div class="tvbubble" id="tvbub">🎤 …</div>
  <div class="tvbox" id="tvbox"><span id="tvtxt" class="tvph">${TVBOX}</span><span class="tcaret"></span></div>
  <div class="tvkb" id="tvkb"><i></i><i></i><i></i><i></i><i></i><i></i><i class="sp"></i><span class="tvmic" id="tvmic"><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></span></div>
  <div class="tvok" id="tvok">✓ Saved: 2 of 3 from the left corner</div>
  <svg class="tvfinger" id="tvfinger" viewBox="-8 -2 26 34">${TFINGER(0,0).replace('class="tfinger"','')}</svg>
 </div>`},
 {t:'4. Pick a workout',d:'Shooting, ball handling, gym or recovery. Press Start and follow the timer.',pic:()=>`<div class="tmock"><div class="tgrid"><span>Shooting</span><span>Ball handling</span><span class="on">Gym</span><span>Recovery</span></div><div class="ttimer"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="34" fill="none" stroke="var(--line)" stroke-width="7"/><circle cx="40" cy="40" r="34" fill="none" stroke="var(--go)" stroke-width="7" stroke-dasharray="214" stroke-dashoffset="70" transform="rotate(-90 40 40)" stroke-linecap="round"/><text x="40" y="47" text-anchor="middle" font-size="20" font-weight="800" fill="var(--ink)">0:24</text></svg></div></div>`},
 {t:'5. Build your own',d:'Answer a few questions and get a workout made for you.',pic:()=>`<div class="tmock"><div class="tq">How much time do you have?</div><div class="topts"><span>20 min</span><span class="on">45 min</span><span>1 hour</span></div><div class="tbtnw">Build my workout</div></div>`},
 {t:'6. See your progress',d:'Stats, charts and every session saved, so you see exactly how you improve.',pic:()=>`<div class="tmock tstats"><div class="tkpis"><span><b>64%</b>Overall</span><span><b>41%</b>Threes</span><span><b>12</b>Sessions</span></div><svg viewBox="0 0 240 90" class="tline"><g stroke="var(--line)" stroke-width="1"><path d="M0 22H240M0 52H240M0 82H240"/></g><path d="M6 70L40 62L74 66L108 50L142 44L176 36L210 28L234 18" fill="none" stroke="var(--go)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" class="tdraw"/>${[[6,70],[40,62],[74,66],[108,50],[142,44],[176,36],[210,28],[234,18]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.5" fill="var(--go)"/>`).join('')}</svg><div class="tbars">${[['Corners',72],['Wings',58],['Top',44],['Free throws',85]].map(([n,v])=>`<div><i>${n}</i><span><em style="width:${v}%"></em></span><b>${v}%</b></div>`).join('')}</div></div>`},
 {t:'7. Dress your player',d:'Every make earns money. Spend it on clothes for your own player.',pic:()=>`<div class="tplayer"><img src="${avImg('full',150,210,{look:{},yaw:-.4})}" alt=""><div><span><b>$5</b>Three</span><span><b>$3</b>Midrange</span><span><b>$2</b>Free throw</span><span><b>$1</b>Paint</span></div></div>`}
];
let tI=0;
/* voice page demo: tap box -> tap mic -> speak -> counts update */
let tvT=[];
function tvStop(){tvT.forEach(clearTimeout);tvT=[]}
function tvRun(){tvStop();const v=$('tvoice');if(!v)return;const pg=v.closest('.tpage'),st=pg.querySelectorAll('.tsteps li');
 const at=(ms,f)=>tvT.push(setTimeout(f,ms));
 const step=k=>st.forEach((li,i)=>li.classList.toggle('on',i===k));
 const fin=(x,y,tap)=>{const f=$('tvfinger');f.style.left=x;f.style.top=y;f.classList.toggle('tap',!!tap)};
 const reset=()=>{v.className='tvoice';$('tvspot').textContent='Pick a spot';$('tvm').textContent=0;$('tva').textContent=0;$('tvtxt').textContent=TVBOX;$('tvtxt').className='tvph';$('tvbub').textContent='🎤 …';step(-1);fin('70%','108%');$('tvfinger').style.opacity=1};
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){v.className='tvoice listen done'+(vCanListen?'':' kb');$('tvspot').textContent='Left corner';$('tvm').textContent=2;$('tva').textContent=3;$('tvtxt').textContent='left corner in in out';$('tvtxt').className='';$('tvbub').textContent='“left corner, in, in, out”';step(2);return}
 reset();
 at(400,()=>{step(0);fin('50%','46%')});
 at(1100,()=>{fin('50%','46%',1);v.classList.add('focus')});
 at(1500,()=>{fin('50%','46%');v.classList.add(vCanListen?'listen':'kb')});
 at(2100,()=>{step(1);if(vCanListen)$('tvfinger').style.opacity=0;else fin('86%','80%')});
 at(2800,()=>{fin('86%','80%',1);v.classList.add('listen')});
 at(3300,()=>{step(2);$('tvfinger').style.opacity=0});
 const words=[['left corner',()=>{$('tvspot').textContent='Left corner';v.classList.add('spot')}],['in',()=>{$('tvm').textContent=1;$('tva').textContent=1}],['in',()=>{$('tvm').textContent=2;$('tva').textContent=2}],['out',()=>{$('tva').textContent=3}]];
 let said='';words.forEach(([w,f],k)=>at(3700+k*1100,()=>{said+=(said?' ':'')+w;$('tvbub').textContent='“'+w+'”';$('tvbub').classList.remove('pop');void $('tvbub').offsetWidth;$('tvbub').classList.add('pop');$('tvtxt').textContent=said;$('tvtxt').className='';f();const n=w==='out'?$('tva'):w==='in'?$('tvm'):null;if(n){n.parentNode.classList.remove('bump');void n.offsetWidth;n.parentNode.classList.add('bump')}}));
 at(8400,()=>v.classList.add('done'));
 at(11000,tvRun)}

function tourShow(){const tr=$('ttrack');tr.innerHTML=TOUR.map((p,i)=>`<section class="tpage" aria-hidden="${i!==0}"><div class="tpic">${p.pic()}</div><h2>${p.t}</h2>${p.steps?`<ol class="tsteps">${p.steps.map(x=>`<li>${x}</li>`).join('')}</ol>`:`<p>${p.d}</p>`}${p.tip?`<p class="ttip">🎧 ${p.tip}</p>`:''}</section>`).join('');
 $('tdots').innerHTML=TOUR.map((_,i)=>`<button aria-label="Page ${i+1}"></button>`).join('');
 $('tdots').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>tGo(i));
 $('tour').hidden=false;document.body.classList.add('gated');tGo(0)}
function tGo(i){tvStop();setTimeout(()=>{if(TOUR[tI]&&TOUR[tI].voice&&!$('tour').hidden)tvRun()},380);tI=Math.max(0,Math.min(TOUR.length-1,i));$('ttrack').style.transform=`translateX(${-tI*100}%)`;
 $('ttrack').querySelectorAll('.tpage').forEach((p,k)=>p.setAttribute('aria-hidden',k!==tI));
 $('tdots').querySelectorAll('button').forEach((b,k)=>b.setAttribute('aria-current',k===tI));
 $('tnext').textContent=tI===TOUR.length-1?"Let's go":'Next';$('tskip').style.visibility=tI===TOUR.length-1?'hidden':'visible'}
function tourEnd(){tvStop();$('tour').hidden=true;document.body.classList.remove('gated');try{localStorage.setItem('tour-v1','1')}catch(e){}}
function tourMaybe(){let seen=null;try{seen=localStorage.getItem('tour-v1')}catch(e){}if(!seen)tourShow()}
$('tnext').addEventListener('click',()=>tI===TOUR.length-1?tourEnd():tGo(tI+1));
$('tskip').addEventListener('click',tourEnd);
{let x0=null;$('tour').addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});
 $('tour').addEventListener('touchend',e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>40)tGo(tI+(dx<0?1:-1))})}
document.addEventListener('keydown',e=>{if($('tour').hidden)return;if(e.key==='ArrowRight')tGo(tI+1);if(e.key==='ArrowLeft')tGo(tI-1);if(e.key==='Escape')tourEnd()});


