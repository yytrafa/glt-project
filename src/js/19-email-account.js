/* ---------- email accounts on the standalone website (Firebase) ----------
   Inside Claude the page can't reach other servers, so there it keeps the Claude sign-in of 22-sign-in.js.
   These values identify the project and are public by design; firestore.rules is what protects the data.
   With an empty apiKey the website has no accounts and works as before. */
const FBCONF={apiKey:'AIzaSyAD-6qu2fWlkaEo_f-NyCsHzy3xg5Fcc5Q',authDomain:'glt-app-68c4f.firebaseapp.com',projectId:'glt-app-68c4f'};
const FBV='13.5.1';
const fbOn=()=>!!FBCONF.apiKey&&!(window.claude&&claude.use);
let fbP=null;
function fbLoad(){
 return fbP||(fbP=(async()=>{
  for(const n of ['app','auth','firestore'])await new Promise((ok,no)=>{const s=document.createElement('script');s.src=`https://www.gstatic.com/firebasejs/${FBV}/firebase-${n}-compat.js`;s.onload=ok;s.onerror=()=>{s.remove();no(Object.assign(new Error('Firebase did not load'),{code:'auth/network-request-failed'}))};document.head.append(s)});
  if(!firebase.apps.length)firebase.initializeApp(FBCONF);
 })().catch(e=>{fbP=null;throw e}));
}
// the signed-in user, once Firebase has read its saved session; null when signed out
async function fbUser(){await fbLoad();return new Promise((ok,no)=>{const off=firebase.auth().onAuthStateChanged(u=>{setTimeout(()=>off(),0);ok(u)},no)})}

/* ---------- the sign-in screen ---------- */
let gmode='new',gbusy=false,gnext=null;
function gsay(t,err){const e=$('gemsg');e.textContent=t||'';e.className='gnote'+(err?' err':'')}
function gsetMode(m){gmode=m;
 for(const b of document.querySelectorAll('[data-gmode]'))b.setAttribute('aria-pressed',String(b.dataset.gmode===m));
 $('gnickrow').hidden=m!=='new';$('gforgot').hidden=m==='new';$('gsubmit').textContent=m==='new'?'Create account':'Log in';
 $('gpass').autocomplete=m==='new'?'new-password':'current-password';gsay('')}
function gateOpen(m,note){
 $('gtitle').textContent='Welcome to GLT';$('gsub').textContent='With an account, your progress follows you to every device.';
 $('gclaude').hidden=true;$('gnote').hidden=true;$('gmailbox').hidden=false;$('gguest').hidden=false;$('gguestnote').hidden=false;
 $('gstep1').hidden=false;$('gstep2').hidden=true;$('gstep3').hidden=true;$('gpass').value='';
 gsetMode(m);if(note)gsay(note);
 $('gate').hidden=false;document.body.classList.add('gated');
}
const GERR={'auth/email-already-in-use':'This email already has an account. Tap Log in.','auth/invalid-email':'Check the email address.','auth/missing-email':'Enter your email.',
 'auth/weak-password':'Use a stronger password, at least 6 characters.','auth/password-does-not-meet-requirements':'Use a stronger password, with letters and numbers.',
 'auth/too-many-requests':'Too many tries. Wait a few minutes and try again.','auth/network-request-failed':'No connection. Check the internet and try again.','auth/user-disabled':'This account is turned off.'};
for(const c of ['invalid-credential','wrong-password','user-not-found','invalid-login-credentials'])GERR['auth/'+c]='Wrong email or password.';
const gerr=e=>GERR[e&&e.code]||'Something went wrong. Try again in a moment.';
async function gwork(fn){if(gbusy)return;gbusy=true;$('gsubmit').disabled=$('gforgot').disabled=$('gguest').disabled=true;gsay('One moment…');
 try{await fn()}catch(e){console.warn(e);gsay(gerr(e),1)}
 gbusy=false;$('gsubmit').disabled=$('gforgot').disabled=$('gguest').disabled=false}
for(const b of document.querySelectorAll('[data-gmode]'))b.addEventListener('click',()=>{if(!gbusy)gsetMode(b.dataset.gmode)});
$('geform').addEventListener('submit',e=>{e.preventDefault();
 const nick=$('gnick').value.trim(),mail=$('gemail').value.trim(),pass=$('gpass').value,isNew=gmode==='new';
 if(isNew&&nick.length<2)return gsay('Enter a player name, 2 to 20 characters.',1);
 if(!/^\S+@\S+\.\S+$/.test(mail))return gsay('Check the email address.',1);
 if(isNew?pass.length<6:!pass)return gsay(isNew?'Use at least 6 characters for the password.':'Enter your password.',1);
 gwork(async()=>{
  await fbLoad();const a=firebase.auth();
  const {user}=isNew?await a.createUserWithEmailAndPassword(mail,pass):await a.signInWithEmailAndPassword(mail,pass);
  if(isNew){usageCount('signup');await user.updateProfile({displayName:nick}).catch(()=>{})}
  gsay('');$('gpass').value='';
  gnext={uid:user.uid,name:isNew?nick:user.displayName||mail.split('@')[0].slice(0,20),email:user.email||mail};
  if(guestHasData()){$('gstep1').hidden=true;$('gstep3').hidden=false}else enterAccount(false);
 })});
$('gforgot').addEventListener('click',()=>{const mail=$('gemail').value.trim();
 if(!/^\S+@\S+\.\S+$/.test(mail))return gsay('Enter your email above, then tap this again.',1);
 gwork(async()=>{await fbLoad();
  try{await firebase.auth().sendPasswordResetEmail(mail)}catch(e){if(e.code!=='auth/user-not-found')throw e}
  gsay('If this email has an account, a link to choose a new password is on its way. Check spam too.')})});
$('gcarry').addEventListener('click',()=>{if($('gcarry').disabled)return;$('gcarry').disabled=$('gnocarry').disabled=true;enterAccount(true).finally(()=>{$('gcarry').disabled=$('gnocarry').disabled=false})});
$('gnocarry').addEventListener('click',()=>enterAccount(false));

/* ---------- moving between guest and account ---------- */
const lsJson=k=>{try{const x=JSON.parse(localStorage.getItem(k)||'null');return x&&typeof x==='object'?x:null}catch(e){return null}};
const carried=()=>{const l=lsJson('carried-v1');return Array.isArray(l)?l:[]};
function guestHasData(){if(carried().includes(player))return false;
 return Object.values(clean(lsJson('shot-tracker-v1:'+player))).some(v=>Object.keys(v.shots).length)||Object.keys(lsJson(LSW+':'+player)||{}).length>0||!!lsJson('custom-workout-v1:'+player)}
// adds the guest's progress to the account's copy on this device; connect() then uploads it. The guest copy is never deleted
async function carryGuest(){
 const from=player,g=clean(lsJson('shot-tracker-v1:'+from)),gw=lsJson(LSW+':'+from)||{},gc=lsJson('custom-workout-v1:'+from),gs=lsJson('streaks-v1:'+from);
 let base=clean(lsJson(LSK()));
 // same spot on the same day in both places: the shots add up, so the account's own numbers are needed first
 try{const snap=await Promise.race([firebase.firestore().collection(cloudPath()+'/sessions').get(),new Promise((_,no)=>setTimeout(()=>no(new Error('slow')),6000))]);
  const add={};for(const d of snap.docs){const v=d.data();if(v&&v.shots&&!v.deleted)add[d.id]={shots:v.shots}}base=mergeShots(base,clean(add))}catch(e){}
 for(const d in g){const sh={...((base[d]&&base[d].shots)||{})};for(const id in g[d].shots){const x=g[d].shots[id],o=sh[id]||{m:0,a:0};sh[id]={m:o.m+x.m,a:o.a+x.a}}base[d]={shots:sh}}
 localStorage.setItem(LSK(),JSON.stringify(base));
 localStorage.setItem(LSWK(),JSON.stringify(mergeDone(lsJson(LSWK())||{},gw)));
 if(gc&&!lsJson(CWK()))localStorage.setItem(CWK(),JSON.stringify(gc));
 if(gs&&!lsJson(STKK()))localStorage.setItem(STKK(),JSON.stringify(gs));
 avCarry(from);
 localStorage.setItem('carried-v1',JSON.stringify([...carried(),from]));
 player='guest-'+Array.from({length:8},()=>Math.floor(Math.random()*36).toString(36)).join('');remember(player);
}
async function enterAccount(carry){
 acct=gnext;gnext=null;
 if(carry)try{await carryGuest()}catch(e){console.warn(e)}
 try{localStorage.setItem(GK,JSON.stringify({fb:acct.uid,name:acct.name,email:acct.email}))}catch(e){}
 reloadPlayer();route();gateDone();
}
// back to the guest of this device. The account's copy stays here, so shots that were not uploaded yet are not lost
function leaveAccount(){acct=null;db=null;try{localStorage.removeItem(GK)}catch(e){}reloadPlayer();route()}

/* ---------- Settings ---------- */
function accountBox(){
 if(acct)return`<section class="sset"><h2>Account</h2><p>Signed in as <b>${esc(acct.email)}</b>. Your progress is saved to your account.</p>
  <form class="urow" id="aform"><input id="ain" value="${esc(acct.name)}" maxlength="20" autocomplete="off" spellcheck="false" aria-label="Player name"><button type="submit">Save</button></form><div class="uerr" id="aerr" role="status"></div>
  <div class="sopts"><button type="button" id="asignout">Sign out</button></div></section>`;
 const inClaude=!!(window.claude&&claude.use)&&(gGet()||{}).uid===null;
 if(inClaude)return`<section class="sset"><h2>Account</h2><p>You are using GLT as a guest.</p><button class="sguide" type="button" id="asignin">Sign in</button></section>`;
 if(!fbOn())return'';
 return`<section class="sset"><h2>Account</h2><p>You are using GLT as a guest, so your progress is only on this device.</p><button class="sguide" type="button" id="asignin">Create account or log in</button></section>`;
}
function accountEvents(){
 const i=$('asignin');if(i)i.addEventListener('click',()=>{if(fbOn())return gateOpen('new');try{localStorage.removeItem(GK)}catch(e){}gateStart()});
 if(!acct)return;
 $('aform').addEventListener('submit',async e=>{e.preventDefault();const n=$('ain').value.trim(),m=$('aerr');m.className='uerr';
  if(n.length<2){m.textContent='Use 2 to 20 characters.';return}
  m.textContent='Saving…';
  try{const u=await fbUser();if(!u||u.uid!==acct.uid)throw new Error('signed out');await u.updateProfile({displayName:n});
   acct.name=n;try{localStorage.setItem(GK,JSON.stringify({fb:acct.uid,name:n,email:acct.email}))}catch(x){}
   showPlayer();if(synced)setSync('Saved to your account');m.className='umsg';m.textContent='Saved.'}
  catch(x){m.textContent=gerr(x)}});
 $('asignout').addEventListener('click',async()=>{const b=$('asignout');b.disabled=true;
  try{await fbLoad();await firebase.auth().signOut()}catch(e){b.disabled=false;$('aerr').className='uerr';$('aerr').textContent=gerr(e);return}
  leaveAccount();gateOpen('login')});
}
