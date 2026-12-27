/* ---------- username + account storage ---------- */
let unsubs=[],uidP=null;
const known=()=>{try{const l=JSON.parse(localStorage.getItem('players-v1')||'[]');return Array.isArray(l)?l.filter(x=>PRE.test(x)):[]}catch(e){return[]}};
function remember(n){const l=known().filter(x=>x!==n);l.unshift(n);try{localStorage.setItem('players-v1',JSON.stringify(l.slice(0,8)));localStorage.setItem('player-v1',n)}catch(e){}}
function showPlayer(){$('pname').textContent=who();$('playerbtn').querySelector('span').textContent=acct?'Account':'Change';$('plist').innerHTML=known().filter(x=>x!==player).map(x=>`<button type="button" data-p="${esc(x)}">${esc(x)}</button>`).join('')}
function cloudNote(k){const e=$('cloudnote');if(!e)return;if(!k){e.hidden=true;return}
 e.hidden=false;e.className='cloudnote '+k;
 e.textContent=k==='load'?'Loading your shots from your account…':k==='acctoff'?'Can\'t reach your account right now. New shots are saved on this device and are added to your account when the connection is back.':k==='device'?'Your shots are saved only in this browser, on this device. Clearing the browser data deletes them.':'Not connected to your account, so only the shots saved on this phone are shown. Open the app in Claude while signed in to see all your sessions.'}
async function connect(){
 unsubs.forEach(f=>{try{f&&f()}catch(e){}});unsubs=[];col=null;wcol=null;synced=false;wsynced=false;dirty.clear();wdirty.clear();
 const me=pkey();
 if(seen.k!==me)seen={k:me,days:clean(sessions),done:wclean(wlog)};      // until the account answers: what this device had saved
 const local=()=>{if(me===pkey()){setSync('Saved on this device only');cloudNote(acct?'acctoff':window.claude?.use?'off':'device')}};
 cloudNote('load');
 const to=setTimeout(local,10000);
 try{
  let user=null;
  if(acct){
   const u=await fbUser();if(me!==pkey()){clearTimeout(to);return}
   if(!u||u.uid!==acct.uid){clearTimeout(to);leaveAccount();gateOpen('login','You were signed out. Log in again to see your progress.');return}
   db=firebase.firestore();
  }else{
   if(!window.claude?.use){clearTimeout(to);return local()}
   db=await claude.use('db');user=await claude.use('user');
  }
  if(!db){clearTimeout(to);return local()}
  if(me!==pkey())return;
  // progress saved under the old per-account path moves to Rafa11 once
  if(!acct&&player==='Rafa11'&&user){try{if(!localStorage.getItem('moved-v1')){uidP=uidP||await user.id();
   const [o1,o2]=await Promise.all([db.collection('data/users/'+uidP+'/sessions').get(),db.collection('data/users/'+uidP+'/workouts').get()]);
   {const add={};for(const d of o1.docs){const v=d.data();if(v&&v.shots)add[d.id]={shots:v.shots}}sessions=mergeShots(sessions,clean(add))}
   {const add={};for(const d of o2.docs){const v=d.data();if(v&&v.done)add[d.id]=v.done}wlog=mergeDone(wlog,add)}
   wlog=wclean(wlog);saveLocal();wsaveLocal();localStorage.setItem('moved-v1','1')}}catch(e){}}
  col=db.collection(cloudPath()+'/sessions');
  // Firebase may answer from an empty cache first, and reports the server's (still empty) answer only as a metadata change
  const watch=(c,ok,no)=>acct?c.onSnapshot({includeMetadataChanges:true},ok,no):c.onSnapshot(ok,no);
  unsubs.push(watch(col,snap=>{
   if(me!==pkey())return;clearTimeout(to);
   if(snap.metadata?.fromCache&&!snap.docs.length)return;
   const remote={},gone=new Set(),less={};
   for(const doc of snap.docs){const v=doc.data();if(v&&v.deleted){gone.add(doc.id);continue}if(v&&v.shots)remote[doc.id]={shots:v.shots};if(v&&synced&&Array.isArray(v.less))less[doc.id]=v.less}
   const merged=clean(remote),pushUp=[],was=seen.days;seen.days=clean(remote);
   for(const d of dirty)if(!sessions[d])delete merged[d];
   for(const d of Object.keys(sessions)){if(!merged[d]){if(gone.has(d)&&!dirty.has(d))continue;merged[d]=sessions[d];pushUp.push(d);continue}
    const m=joinDay(sessions[d].shots,(was[d]||{}).shots||{},merged[d].shots,less[d]||[]);if(JSON.stringify(clean({[d]:m}))!==JSON.stringify(clean({[d]:merged[d]}))){merged[d]=m;pushUp.push(d)}}
   synced=true;sessions=merged;pushUp.filter(d=>!timers[d]).forEach(persist);saveLocal();render();setSync('Saved to your account');cloudNote(null);
  },local));
  db.doc(cloudPath()+'/meta/custom').get().then(sn=>{if(me!==pkey()||!sn||!sn.exists)return;const v=sn.data();let c=null;try{c=JSON.parse(v.p)}catch(e){}
   let loc=null;try{loc=JSON.parse(localStorage.getItem(CWK())||'null')}catch(e){}
   if(c&&(!loc||(c.updated||0)>(loc.updated||0))){try{localStorage.setItem(CWK(),JSON.stringify(c))}catch(e){}setCustom(c);if(!$('v-workouts').hidden)wrender()}
   else if(loc&&(!c||(loc.updated||0)>(c.updated||0)))db.doc(cloudPath()+'/meta/custom').set({p:JSON.stringify(loc),updated:loc.updated||Date.now()}).catch(()=>{})}).catch(()=>{});
  db.doc(cloudPath()+'/meta/streaks').get().then(sn=>{if(me===pkey()&&sn&&sn.exists)stkMerge(sn.data());else if(me===pkey()&&STK.best)stkSave()}).catch(()=>{});
  avSync();
  wcol=db.collection(cloudPath()+'/workouts');
  unsubs.push(watch(wcol,snap=>{
   if(me!==pkey())return;
   if(snap.metadata?.fromCache&&!snap.docs.length)return;
   const remote={},less={},sorted=o=>JSON.stringify(Object.keys(o||{}).sort().map(p=>[p,[...o[p]].sort()]));
   for(const doc of snap.docs){const v=doc.data();if(v&&v.done)remote[doc.id]=v.done;if(v&&wsynced&&Array.isArray(v.less))less[doc.id]=v.less}
   const merged=wclean(remote),pushUp=[],was=seen.done;seen.done=wclean(remote);
   for(const d of new Set([...Object.keys(wlog),...wdirty])){const m=joinDone(wlog[d]||{},was[d]||{},merged[d]||{},less[d]||[]);if(sorted(m)===sorted(merged[d]))continue;
    if(Object.keys(m).length)merged[d]=m;else delete merged[d];pushUp.push(d)}
   wsynced=true;wlog=merged;pushUp.filter(d=>!wtimers[d]).forEach(wpersist);wsaveLocal();
   if(!$('v-workouts').hidden){const y=scrollY;drawProg();scrollTo(0,y)}
  },()=>{}));
 }catch(e){clearTimeout(to);local()}
}
function switchPlayer(n){
 if(!PRE.test(n)){$('perr').textContent='Use 2 to 20 letters, numbers, - or _';return}
 $('perr').textContent='';$('pform').hidden=true;$('playerbtn').setAttribute('aria-expanded','false');
 if(n===player)return;
 player=n;remember(n);reloadPlayer();
}
// shows the data of whoever is current now: after a username switch, a sign-in or a sign-out
function reloadPlayer(){
 Object.values(timers).forEach(clearTimeout);Object.values(wtimers).forEach(clearTimeout);timers={};wtimers={};undo=[];sel=null;loadLocal();avLoad();loadCustom();stkLoad();wloadLocal();showPlayer();render();wrender();setSync('Loading your data…');connect();
}
$('playerbtn').addEventListener('click',()=>{if(acct){location.hash='#settings';return}const o=$('pform').hidden;$('pform').hidden=!o;$('playerbtn').setAttribute('aria-expanded',String(o));if(o){$('pinput').value=player;$('perr').textContent='';$('pinput').focus();$('pinput').select()}});
$('pcancel').addEventListener('click',()=>{$('pform').hidden=true;$('playerbtn').setAttribute('aria-expanded','false')});
$('pform').addEventListener('submit',e=>{e.preventDefault();switchPlayer($('pinput').value.trim())});
$('plist').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b)switchPlayer(b.dataset.p)});
window.__switchPlayer=switchPlayer;
addEventListener('online',()=>{if(acct&&!synced)connect()});
remember(player);showPlayer();connect();
