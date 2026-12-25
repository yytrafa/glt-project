/* ---------- settings ---------- */
const SKINS=[['minimal','Minimal',['#ffffff','#111111','#d9d3c9']],['arena','Arena',['#0d1a36','#ffb020','#e3bd8c']],['street','Streetball',['#1a1a1a','#e63946','#f2f2f2']],['night','Night',['#0e1116','#3d7bfd','#cfe0ff']],['arcade','Arcade'],['blue','Blue'],['broadcast','Broadcast'],['green','Green'],['pastel','Pastel'],['sunset','Sunset'],['yellow','Yellow',['#ffd400','#0a3d91','#f4f6fb']]];
function drawSettings(){
 const cur=document.documentElement.getAttribute('data-skin')||'minimal';
 const opt=(k,v,l,on)=>`<button data-set="${k}" data-v="${v}" aria-pressed="${on}">${l}</button>`;
 $('setbox').innerHTML=`
 <section class="sset"><h2>How to use the app</h2><p>A few quick pages that show the basics.</p><button class="sguide" id="sguide">Show the guide</button></section> ${accountBox()}${acct?'':`<section class="sset"><h2>Username</h2><p>Your shots and workouts are saved under this name. Switch names to see someone else's progress.</p>
  <form class="urow" id="uform"><input id="uin" value="${esc(player)}" maxlength="20" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Username"><button type="submit">Save</button></form><div class="uerr" id="uerr"></div></section>`}
 <section class="sset"><h2>Design</h2><p>The colors of the whole app.</p><div class="sopts">${SKINS.map(([k,l])=>`<button data-skin-set="${k}" aria-pressed="${cur===k}"><span class="sw" data-sw="${k}"></span>${l}</button>`).join('')}</div></section>
 <section class="sset"><h2>Sound</h2><p>The bell at the end of every countdown and the ticks in the last seconds.</p><div class="sopts">${opt('sound',1,'On',SET.sound)}${opt('sound',0,'Off',!SET.sound)}</div></section>
 <section class="sset"><h2>Voice counting</h2><p>The language you speak when you count makes by voice.</p><div class="sopts"><button data-vlang="en-US" aria-pressed="${SET.vlang!=='he-IL'}">English: in / out</button><button data-vlang="he-IL" aria-pressed="${SET.vlang==='he-IL'}">עברית: נכנס / החטאתי</button></div></section>
 <section class="sset"><h2>Animations</h2><p>The moving figures and the court demos. Turn off to save battery.</p><div class="sopts">${opt('anim',1,'On',SET.anim)}${opt('anim',0,'Off',!SET.anim)}</div></section>
 <section class="sset"><h2>Rest between sets</h2><p>Changes every rest in the guided timer.</p><div class="sopts">${opt('rest',.75,'Shorter',SET.rest==.75)}${opt('rest',1,'Normal',SET.rest==1)}${opt('rest',1.25,'Longer',SET.rest==1.25)}</div></section>
 <section class="sset"><h2>Get-ready countdown</h2><p>Seconds before the first exercise starts.</p><div class="sopts">${[3,5,10].map(n=>opt('ready',n,n+' seconds',SET.ready==n)).join('')}</div></section>
 <section class="sset"><h2>Where you usually train</h2><p>The version of the gym workouts you see first.</p><div class="sopts"><button data-place="gym" aria-pressed="${place==='gym'}">Gym</button><button data-place="home" aria-pressed="${place==='home'}">Home · no equipment</button></div></section>`;
 // swatches: read each design's colors
 const root=document.documentElement,keep=root.getAttribute('data-skin');
 for(const [k] of SKINS){root.setAttribute('data-skin',k);const cs=getComputedStyle(root);const c=['--hdr','--accent','--floor'].map(v=>cs.getPropertyValue(v).trim());$('setbox').querySelector(`[data-sw="${k}"]`).innerHTML=c.map(x=>`<i style="background:${x}"></i>`).join('')}
 root.setAttribute('data-skin',keep);
 $('sguide').addEventListener('click',tourShow);
 accountEvents();
 if(!acct)$('uform').addEventListener('submit',e=>{e.preventDefault();const n=$('uin').value.trim();if(!PRE.test(n)){$('uerr').textContent='Use 2 to 20 letters, numbers, - or _';return}
  if(n===player){$('uerr').className='umsg';$('uerr').textContent='That is already your username.';return}
  (async()=>{const g=gGet();
   try{if(g&&g.uid&&window.claude){const d=await claude.use('db');if(d){const ref=d.doc('players/'+n+'/meta/owner');const sn=await ref.get();
     if(sn&&sn.exists&&sn.data().uid&&sn.data().uid!==g.uid){$('uerr').className='uerr';$('uerr').textContent='This username belongs to another account';return}
     if(!(sn&&sn.exists))await ref.set({uid:g.uid,created:Date.now()}).catch(()=>{})}}}catch(x){}
   if(g){g.name=n;try{localStorage.setItem(GK,JSON.stringify(g))}catch(x){}}
   $('uerr').className='umsg';$('uerr').textContent='Saved. Now showing '+n+'\'s progress.';if(window.__switchPlayer)window.__switchPlayer(n)})()});
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-set]');
 if(b){const k=b.dataset.set,v=+b.dataset.v;SET[k]=(k==='sound'||k==='anim')?!!v:v;saveSet();
  if(k==='anim')for(const g of FIGLIST)drawFig(g,0);
  drawSettings();return}
 const vl=e.target.closest('[data-vlang]');if(vl){SET.vlang=vl.dataset.vlang;saveSet();drawSettings();return}
 const sk=e.target.closest('[data-skin-set]');
 if(sk){document.documentElement.setAttribute('data-skin',sk.dataset.skinSet);try{localStorage.setItem('skin-v1',sk.dataset.skinSet)}catch(x){}drawSettings();if(typeof render==='function')try{render()}catch(x){}}
 if(e.target.closest('#setbox [data-place]'))setTimeout(drawSettings,0);
});
