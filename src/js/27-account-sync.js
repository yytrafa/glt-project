/* ---------- username + account storage ---------- */
let unsubs=[],uidP=null;
const known=()=>{try{const l=JSON.parse(localStorage.getItem('players-v1')||'[]');return Array.isArray(l)?l.filter(x=>PRE.test(x)):[]}catch(e){return[]}};
function remember(n){const l=known().filter(x=>x!==n);l.unshift(n);try{localStorage.setItem('players-v1',JSON.stringify(l.slice(0,8)));localStorage.setItem('player-v1',n)}catch(e){}}
function showPlayer(){$('pname').textContent=player;$('plist').innerHTML=known().filter(x=>x!==player).map(x=>`<button type="button" data-p="${esc(x)}">${esc(x)}</button>`).join('')}
function cloudNote(k){const e=$('cloudnote');if(!e)return;if(!k){e.hidden=true;return}
 e.hidden=false;e.className='cloudnote '+k;
 e.textContent=k==='load'?'Loading your shots from your account…':k==='device'?'Your shots are saved only in this browser, on this device. Clearing the browser data deletes them.':'Not connected to your account, so only the shots saved on this phone are shown. Open the app in Claude while signed in to see all your sessions.'}
async function connect(){
 unsubs.forEach(f=>{try{f&&f()}catch(e){}});unsubs=[];col=null;wcol=null;synced=false;wsynced=false;dirty.clear();wdirty.clear();
 const me=player;
 const local=()=>{if(me===player){setSync('Saved on this device only');cloudNote(window.claude?.use?'off':'device')}};
 cloudNote('load');
 const to=setTimeout(local,10000);
 try{
  if(!window.claude?.use)return local();
  db=db||await claude.use('db');const user=await claude.use('user');
  if(!db){clearTimeout(to);return local()}
  if(me!==player)return;
  // progress saved under the old per-account path moves to Rafa11 once
  if(player==='Rafa11'&&user){try{if(!localStorage.getItem('moved-v1')){uidP=uidP||await user.id();
   const [o1,o2]=await Promise.all([db.collection('data/users/'+uidP+'/sessions').get(),db.collection('data/users/'+uidP+'/workouts').get()]);
   {const add={};for(const d of o1.docs){const v=d.data();if(v&&v.shots)add[d.id]={shots:v.shots}}sessions=mergeShots(sessions,clean(add))}
   {const add={};for(const d of o2.docs){const v=d.data();if(v&&v.done)add[d.id]=v.done}wlog=mergeDone(wlog,add)}
   wlog=wclean(wlog);saveLocal();wsaveLocal();localStorage.setItem('moved-v1','1')}}catch(e){}}
  col=db.collection('players/'+player+'/sessions');
  unsubs.push(col.onSnapshot(snap=>{
   if(me!==player)return;clearTimeout(to);
   if(snap.metadata?.fromCache&&!snap.docs.length)return;
   const remote={},gone=new Set();
   for(const doc of snap.docs){const v=doc.data();if(v&&v.deleted){gone.add(doc.id);continue}if(v&&v.shots)remote[doc.id]={shots:v.shots}}
   const merged=clean(remote),pushUp=[];
   for(const d of dirty){if(sessions[d])merged[d]=sessions[d];else delete merged[d]}
   for(const d of Object.keys(sessions)){if(dirty.has(d)||gone.has(d))continue;if(!merged[d]){merged[d]=sessions[d];pushUp.push(d);continue}const m=mergeDay(merged[d],sessions[d]);if(JSON.stringify(m.shots)!==JSON.stringify(merged[d].shots)){merged[d]=m;pushUp.push(d)}}
   synced=true;sessions=merged;pushUp.forEach(persist);saveLocal();render();setSync('Saved to your account');cloudNote(null);
  },local));
  db.doc('players/'+player+'/meta/custom').get().then(sn=>{if(me!==player||!sn||!sn.exists)return;const v=sn.data();let c=null;try{c=JSON.parse(v.p)}catch(e){}
   let loc=null;try{loc=JSON.parse(localStorage.getItem(CWK())||'null')}catch(e){}
   if(c&&(!loc||(c.updated||0)>(loc.updated||0))){try{localStorage.setItem(CWK(),JSON.stringify(c))}catch(e){}setCustom(c);if(!$('v-workouts').hidden)wrender()}
   else if(loc&&(!c||(loc.updated||0)>(c.updated||0)))db.doc('players/'+player+'/meta/custom').set({p:JSON.stringify(loc),updated:loc.updated||Date.now()}).catch(()=>{})}).catch(()=>{});
  db.doc('players/'+player+'/meta/streaks').get().then(sn=>{if(me===player&&sn&&sn.exists)stkMerge(sn.data());else if(me===player&&STK.best)stkSave()}).catch(()=>{});
  wcol=db.collection('players/'+player+'/workouts');
  unsubs.push(wcol.onSnapshot(snap=>{
   if(me!==player)return;
   if(snap.metadata?.fromCache&&!snap.docs.length)return;
   const remote={};
   for(const doc of snap.docs){const v=doc.data();if(v&&v.done)remote[doc.id]=v.done}
   let merged=wclean(remote);const pushUp=[];
   for(const d of wdirty){if(wlog[d])merged[d]=wlog[d];else delete merged[d]}
   for(const d of Object.keys(wlog))if(!wdirty.has(d)){const before=JSON.stringify(merged[d]||{});merged=mergeDone(merged,{[d]:wlog[d]});if(JSON.stringify(merged[d])!==before)pushUp.push(d)}
   wsynced=true;wlog=merged;pushUp.forEach(wpersist);wsaveLocal();
   if(!$('v-workouts').hidden){const y=scrollY;drawProg();scrollTo(0,y)}
  },()=>{}));
 }catch(e){clearTimeout(to);local()}
}
function switchPlayer(n){
 if(!PRE.test(n)){$('perr').textContent='Use 2 to 20 letters, numbers, - or _';return}
 $('perr').textContent='';$('pform').hidden=true;$('playerbtn').setAttribute('aria-expanded','false');
 if(n===player)return;
 Object.values(timers).forEach(clearTimeout);Object.values(wtimers).forEach(clearTimeout);player=n;remember(n);undo=[];sel=null;loadLocal();loadCustom();stkLoad();wloadLocal();showPlayer();render();wrender();setSync('Loading your data…');connect();
}
$('playerbtn').addEventListener('click',()=>{const o=$('pform').hidden;$('pform').hidden=!o;$('playerbtn').setAttribute('aria-expanded',String(o));if(o){$('pinput').value=player;$('perr').textContent='';$('pinput').focus();$('pinput').select()}});
$('pcancel').addEventListener('click',()=>{$('pform').hidden=true;$('playerbtn').setAttribute('aria-expanded','false')});
$('pform').addEventListener('submit',e=>{e.preventDefault();switchPlayer($('pinput').value.trim())});
$('plist').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b)switchPlayer(b.dataset.p)});
window.__switchPlayer=switchPlayer;
remember(player);showPlayer();connect();
