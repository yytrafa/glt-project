/* ---------- anonymous usage counts (standalone website only) ----------
   One document a day, stats/<UTC date>, holding only totals: no names, emails or device ids.
   open: devices that opened the app that day. guest / email: devices that used it that day as a guest / with an account.
   newguest: devices that joined as a guest for the first time. signup: accounts created.
   firestore.rules lets anyone add 1 and read the totals, nothing else. scripts/usage-report.mjs reads them. */
const UCK='counted-v1',UCHOST='yytrafa.github.io';
let ucQ=Promise.resolve();
function usageCount(...names){
 if(!fbOn()||location.hostname!==UCHOST)return;
 ucQ=ucQ.then(async()=>{
  const day=new Date().toISOString().slice(0,10),was=lsJson(UCK)||{},today=was.day===day&&Array.isArray(was.today)?was.today:[],ever=Array.isArray(was.ever)?was.ever:[];
  // signup counts every time, newguest once per device, the others once a day
  const add=names.filter(n=>n==='signup'||!(n==='newguest'?ever:today).includes(n));
  if(!add.length)return;
  const base=`projects/${FBCONF.projectId}/databases/(default)/documents`;
  const r=await fetch(`https://firestore.googleapis.com/v1/${base}:commit?key=${FBCONF.apiKey}`,{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},
   body:JSON.stringify({writes:[{update:{name:`${base}/stats/${day}`,fields:{}},updateMask:{fieldPaths:[]},updateTransforms:add.map(n=>({fieldPath:n,increment:{integerValue:'1'}}))}]})});
  if(!r.ok)return;                                              // not counted: tried again on the next open
  localStorage.setItem(UCK,JSON.stringify({day,today:[...today,...add.filter(n=>n!=='newguest'&&n!=='signup')],ever:[...ever,...add.filter(n=>n==='newguest')]}));
 }).catch(()=>{});
}
// called on every open and again when the sign-in screen closes
function usageSeen(){
 const g=gGet();
 if(acct)usageCount('open','email');
 else if(g&&g.uid===null)usageCount('open','guest','newguest');
 else usageCount('open');
}
setTimeout(usageSeen,0);
