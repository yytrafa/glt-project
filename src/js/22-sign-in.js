/* ---------- sign in (first time on each device), then username ---------- */
const GK='gate-v1';let gUser=null;
function gGet(){try{return JSON.parse(localStorage.getItem(GK)||'null')}catch(e){return null}}
async function gateStart(){
 $('glogo').innerHTML=(document.querySelector('header .logo')||{outerHTML:''}).outerHTML;
 const saved=gGet();
 if(!(window.claude&&claude.use)){if(fbOn()&&!acct&&!(saved&&saved.uid===null))gateOpen('new');return}
 let u=null,id=null,prof=null;
 try{if(window.claude&&claude.use){u=await Promise.race([claude.use('user'),new Promise(r=>setTimeout(()=>r(null),8000))]);if(u){id=await u.id();if(id){const ps=await u.profiles([id]);prof=ps&&ps[id]||{}}}}}catch(e){}
 if(saved&&(saved.uid===null||saved.uid===id))return;           // already signed in on this device
 $('gate').hidden=false;document.body.classList.add('gated');$('gguest').hidden=false;
 if(!id){$('gcontt').textContent='Sign in to Claude with Google first';$('gnote').textContent='Tap Sign in at the top of the page, sign in with your Google account, then open the app again.';return}
 gUser={id,name:prof.name||'',email:prof.email||''};
 $('gcont').disabled=false;$('gcontt').textContent='Continue as '+(gUser.email||gUser.name||'you');
 $('gnote').textContent=gUser.name&&gUser.email?'Signed in as '+gUser.name:'';
}
$('gcont').addEventListener('click',()=>{$('gstep1').hidden=true;$('gstep2').hidden=false;$('gmail').textContent=gUser.email||gUser.name||'your account';$('gname').value=isGuest(player)?'':player;$('gname').focus()});
$('gguest').addEventListener('click',()=>{try{localStorage.setItem(GK,JSON.stringify({uid:null,name:player}))}catch(e){}gateDone()});
$('gform').addEventListener('submit',async e=>{e.preventDefault();const n=$('gname').value.trim();
 if(!PRE.test(n)){$('gerr').textContent='Use 2 to 20 letters, numbers, - or _';return}
 $('gerr').textContent='Checking…';
 try{const d=await claude.use('db');if(d){const ref=d.doc('players/'+n+'/meta/owner');const sn=await ref.get();
   if(sn&&sn.exists&&sn.data().uid&&sn.data().uid!==gUser.id){$('gerr').textContent='This username belongs to another account. Pick a different one';return}
   if(!(sn&&sn.exists))await ref.set({uid:gUser.id,created:Date.now()}).catch(()=>{})}}catch(x){}
 try{localStorage.setItem(GK,JSON.stringify({uid:gUser.id,name:n}))}catch(x){}
 if(n!==player&&window.__switchPlayer)window.__switchPlayer(n);
 gateDone()});
function gateDone(){$('gate').hidden=true;document.body.classList.remove('gated');usageSeen();try{render()}catch(e){}tourMaybe()}
setTimeout(()=>gateStart().then(()=>{if($('gate').hidden)tourMaybe()}),0);

