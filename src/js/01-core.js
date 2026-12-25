const SPOTS=[
 {id:'c3l',n:'Left corner three',x:5,y:12,t:'3',z:'c3'},
 {id:'w3l',n:'Left wing three',x:24,y:67,t:'3',z:'w3'},
 {id:'s3l',n:'Left slot three',x:44.5,y:81,t:'3',z:'s3'},
 {id:'t3',n:'Top of the key three',x:75,y:90,t:'3',z:'t3'},
 {id:'s3r',n:'Right slot three',x:105.5,y:81,t:'3',z:'s3'},
 {id:'w3r',n:'Right wing three',x:126,y:67,t:'3',z:'w3'},
 {id:'c3r',n:'Right corner three',x:145,y:12,t:'3',z:'c3'},
 {id:'bml',n:'Left baseline midrange',x:30,y:16,t:'m',z:'bm'},
 {id:'wml',n:'Left wing midrange',x:34,y:46,t:'m',z:'wm'},
 {id:'tm',n:'Top of the key midrange',x:75,y:74,t:'m',z:'tm'},
 {id:'wmr',n:'Right wing midrange',x:116,y:46,t:'m',z:'wm'},
 {id:'bmr',n:'Right baseline midrange',x:120,y:16,t:'m',z:'bm'},
 {id:'pl',n:'Left block',x:60,y:27,t:'p',z:'p'},
 {id:'pr',n:'Right block',x:90,y:27,t:'p',z:'p'},
 {id:'ft',n:'Free throw',x:75,y:58,t:'f',z:'f'}
];
const ZONES=[
 {z:'c3',n:'Corner threes'},{z:'w3',n:'Wing threes'},{z:'s3',n:'Slot threes'},{z:'t3',n:'Top threes'},
 {z:'bm',n:'Baseline midrange'},{z:'wm',n:'Wing midrange'},
 {z:'tm',n:'Top midrange'},{z:'p',n:'At the rim'},{z:'f',n:'Free throws'}
];
const TYPE={'3':'Three-pointer','m':'Midrange','p':'In the paint','f':'Free throw'};
const PRE=/^[A-Za-z0-9_-]{2,20}$/;
// a new visitor gets a random guest name of their own; data from before usernames existed still opens as Rafa11
const isGuest=n=>/^guest-[a-z0-9]{8}$/.test(n);
let player='guest-'+Array.from({length:8},()=>Math.floor(Math.random()*36).toString(36)).join('');
try{const x=localStorage.getItem('player-v1');if(x&&PRE.test(x))player=x;else if(['shot-tracker-v1','workout-log-v1','custom-workout-v1'].some(k=>localStorage.getItem(k)))player='Rafa11'}catch(e){}
// signed in with email (standalone website): {uid,name,email}. Read here so the account's own data is on screen at once
let acct=null;try{const g=JSON.parse(localStorage.getItem('gate-v1')||'null');if(g&&typeof g.fb==='string'&&g.fb)acct={uid:g.fb,name:String(g.name||'Player'),email:String(g.email||'')}}catch(e){}
const pkey=()=>acct?'acct-'+acct.uid:player;                        // whose data this device shows; longer than any username, so they never mix
const who=()=>acct?acct.name:player;                               // the name on screen
const cloudPath=()=>acct?'users/'+acct.uid:'players/'+player;      // where it lives in the database
// data saved before usernames existed belongs to Rafa11: merged in (never overwritten), day by day
const tot=v=>{let a=0;for(const k in (v&&v.shots)||{})a+=(+v.shots[k].a||0);return a};
function mergeDay(a,b){const sh={...((a&&a.shots)||{})};for(const id in (b&&b.shots)||{}){const x=b.shots[id];if(!sh[id]||(+x.a||0)>(+sh[id].a||0))sh[id]=x}return{shots:sh}}
function mergeShots(base,add){const out={...base};for(const d in add||{})out[d]=out[d]?mergeDay(out[d],add[d]):add[d];return out}
function mergeDone(base,add){const out={...base};for(const d in add||{}){const day={...(out[d]||{})};for(const pid in add[d]||{})day[pid]=[...new Set([...(day[pid]||[]),...(add[d][pid]||[])])];out[d]=day}return out}
try{if(!localStorage.getItem('restore-v2')){
 const j=k=>{try{const x=JSON.parse(localStorage.getItem(k)||'{}');return x&&typeof x==='object'?x:{}}catch(e){return{}}};
 localStorage.setItem('shot-tracker-v1:Rafa11',JSON.stringify(mergeShots(j('shot-tracker-v1:Rafa11'),j('shot-tracker-v1'))));
 localStorage.setItem('workout-log-v1:Rafa11',JSON.stringify(mergeDone(j('workout-log-v1:Rafa11'),j('workout-log-v1'))));
 localStorage.setItem('restore-v2','1');localStorage.removeItem('moved-v1');
}}catch(e){}
// (the old 19 Dec restore now lives in the account, so nothing is seeded on a new device)
const LSK=()=>'shot-tracker-v1:'+pkey();
const $=i=>document.getElementById(i);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

let sessions={};   // date -> {shots:{id:{m,a}}}
let sel=null, range='all', undo=[], db=null, col=null, dirty=new Set(), timers={}, synced=false;

function today(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function dayDiff(s){const [y,m,d]=s.split('-').map(Number);const a=new Date(y,m-1,d),b=new Date();b.setHours(0,0,0,0);return Math.round((b-a)/864e5)}
function fmtDate(s){const [y,m,d]=s.split('-');return d+'/'+m+'/'+y.slice(2)}
function pct(m,a){return a?Math.round(m/a*100):null}
function pctTxt(m,a){const p=pct(m,a);return p==null?'–':p+'%'}
// smooth scale: deep blue at 0%, through light blue and warm orange, pure red only at 100%
const SCALE=[[0,[29,78,196]],[.3,[86,138,226]],[.5,[214,226,246]],[.6,[250,226,200]],[.8,[240,142,78]],[1,[214,40,32]]];
function rgbAt(p){p=Math.max(0,Math.min(1,p));for(let i=1;i<SCALE.length;i++){const[a,A]=SCALE[i-1],[b,B]=SCALE[i];if(p<=b){const u=(p-a)/(b-a);return A.map((v,k)=>Math.round(v+(B[k]-v)*u))}}return SCALE.at(-1)[1]}
function color(m,a){if(!a)return'var(--none)';const c=rgbAt(m/a);return`rgb(${c.join(',')})`}
function inkOn(m,a){if(!a)return'#1b1a19';const[r,g,b]=rgbAt(m/a);return(.299*r+.587*g+.114*b)<150?'#fff':'#1b1a19'}
function inRange(date){if(range==='all')return true;if(range==='today')return date===today();return dayDiff(date)<+range}

function loadLocal(){sessions={};try{const j=JSON.parse(localStorage.getItem(LSK())||'{}');if(j&&typeof j==='object')sessions=clean(j)}catch(e){}}
function saveLocal(){try{localStorage.setItem(LSK(),JSON.stringify(sessions))}catch(e){}}
function clean(o){const out={};for(const [k,v] of Object.entries(o||{})){if(!/^\d{4}-\d\d-\d\d$/.test(k)||!v||typeof v!=='object')continue;const shots={};for(const s of SPOTS){const x=v.shots&&v.shots[s.id];if(x){const a=Math.max(0,+x.a|0),m=Math.min(a,Math.max(0,+x.m|0));if(a)shots[s.id]={m,a}}}out[k]={shots}}return out}

function agg(){const per={};for(const s of SPOTS)per[s.id]={m:0,a:0};
 for(const [d,v] of Object.entries(sessions)){if(!inRange(d))continue;for(const [id,x] of Object.entries(v.shots)){if(per[id]){per[id].m+=x.m;per[id].a+=x.a}}}return per}
function sum(per,f){let m=0,a=0;for(const s of SPOTS)if(f(s)){m+=per[s.id].m;a+=per[s.id].a}return{m,a}}
function sessTotals(v){let m=0,a=0,m3=0,a3=0;for(const s of SPOTS){const x=v.shots[s.id];if(!x)continue;m+=x.m;a+=x.a;if(s.t==='3'){m3+=x.m;a3+=x.a}}return{m,a,m3,a3}}

