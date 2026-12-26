/* ---------- anonymous usage counts (standalone website only) ----------
   One document a day, stats/<UTC date>, holding only totals: no names, emails or device ids.
   open: devices that opened the app that day. guest / email: devices that used it that day as a guest / with an account.
   seconds: time the app was on the screen, all devices together.
   device: every device, once ever, on the day it was first counted. The sum over all days is the number of different devices.
   newdevice: devices that opened the app for the first time. Opening it from the home screen is not a new device.
   newguest: devices that joined as a guest for the first time. signup: accounts created.
   firestore.rules lets anyone add to today's totals in small steps and read them, nothing else. scripts/usage-report.mjs reads them. */
const UCK='counted-v1',UCHOST='yytrafa.github.io';
let ucQ=Promise.resolve();
const ucOn=()=>fbOn()&&location.hostname===UCHOST,ucDay=()=>new Date().toISOString().slice(0,10);
// add: {field: how much}. text/plain needs no CORS preflight, which a page that is closing would not live to finish
function ucSend(day,add){
 const base=`projects/${FBCONF.projectId}/databases/(default)/documents`;
 return fetch(`https://firestore.googleapis.com/v1/${base}:commit?key=${FBCONF.apiKey}`,{method:'POST',keepalive:true,headers:{'Content-Type':'text/plain'},
  body:JSON.stringify({writes:[{update:{name:`${base}/stats/${day}`,fields:{}},updateMask:{fieldPaths:[]},updateTransforms:Object.keys(add).map(n=>({fieldPath:n,increment:{integerValue:String(add[n])}}))}]})});
}
function usageCount(...names){
 if(!ucOn())return;
 ucQ=ucQ.then(async()=>{
  const day=ucDay(),was=lsJson(UCK)||{},today=was.day===day&&Array.isArray(was.today)?was.today:[],ever=Array.isArray(was.ever)?was.ever:[];
  // signup counts every time, newguest once per device, the others once a day
  const add=names.filter(n=>n==='signup'||!(n==='newguest'?ever:today).includes(n));
  if(!add.length)return;
  const r=await ucSend(day,Object.fromEntries(add.map(n=>[n,1])));
  if(!r.ok)return;                                              // not counted: tried again on the next open
  localStorage.setItem(UCK,JSON.stringify({day,today:[...today,...add.filter(n=>n!=='newguest'&&n!=='signup')],ever:[...ever,...add.filter(n=>n==='newguest')]}));
 }).catch(()=>{});
}
// Counted once per device, ever. What is due is marked on the device and stays marked until the count went through.
// Each is sent alone, so no count depends on another being accepted
const UCD='device-count-v1';
function usageDevice(){
 if(!ucOn())return;
 let c;
 try{c=lsJson(UCD);
  if(!c){
   const fresh=!lsJson(UCK)&&!gGet()&&!guestHasData(),home=fresh&&hsInstalled();   // a first open from the home screen: this phone was counted in its browser
   c={device:!home,newdevice:(fresh&&!home)||!!localStorage.getItem('new-device-v1')};
   localStorage.setItem(UCD,JSON.stringify(c));localStorage.removeItem('new-device-v1')}
 }catch(e){return}
 for(const n of ['device','newdevice'])if(c[n])ucQ=ucQ.then(async()=>{const r=await ucSend(ucDay(),{[n]:1});if(r.ok){c[n]=false;localStorage.setItem(UCD,JSON.stringify(c))}}).catch(()=>{});
}
// called on every open and again when the sign-in screen closes
function usageSeen(){
 const g=gGet();
 if(acct)usageCount('open','email');
 else if(g&&g.uid===null)usageCount('open','guest','newguest');
 else usageCount('open');
}
setTimeout(()=>{usageDevice();usageSeen()},0);

// time on screen: sent when the app is hidden or closed. An hour at most each time, so a forgotten tab doesn't distort the total
let ucShown=document.visibilityState==='visible'?performance.now():null;
function ucHide(){
 if(ucShown===null)return;
 const sec=Math.min(3600,Math.round((performance.now()-ucShown)/1000));ucShown=null;
 if(sec>0&&ucOn())ucSend(ucDay(),{seconds:sec}).catch(()=>{});
}
const ucShow=()=>{if(ucShown===null)ucShown=performance.now()};
document.addEventListener('visibilitychange',()=>document.visibilityState==='hidden'?ucHide():ucShow());
addEventListener('pagehide',ucHide);addEventListener('pageshow',ucShow);
