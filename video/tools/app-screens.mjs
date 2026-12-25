import {createRequire} from 'node:module';import {writeFileSync} from 'node:fs';
const {chromium}=createRequire('@REPO@/')('playwright');const {buildPage}=await import('@REPO@/scripts/build.mjs');
const D='@WORK@/app/';
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,hasTouch:true});
await ctx.route('http://glt.test/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:buildPage().html}));
const day=n=>{const d=new Date();d.setDate(d.getDate()-n);return d.toISOString().slice(0,10)};
const P={c3r:.72,w3l:.42,w3r:.5,s3l:.36,s3r:.61,t3:.47,bml:.66,wml:.55,tm:.44,wmr:.7,bmr:.58,pl:.83,pr:.88,ft:0},s={};
[1,3,5,8,10,13,16].forEach((n,k)=>{const shots={};Object.entries(P).filter(e=>e[0]!=='ft').forEach(([id,p],i)=>{const a=10+((i*3+k)%5)*2;shots[id]={a,m:Math.max(0,Math.min(a,Math.round(a*(p-.09+k*-.012+.08+((i+k)%3-1)*.05))))}});s[day(n)]={shots}});
await ctx.addInitScript(s=>{if(localStorage.getItem('tour-v1'))return;for(const [k,v] of Object.entries({'tour-v1':'1','minimal-v1':'1','arena-v1':'1','skin-v1':'minimal','player-v1':'demo'}))localStorage.setItem(k,v);localStorage.setItem('shot-tracker-v1:demo',JSON.stringify(s))},s);
const p=await ctx.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://glt.test/',{waitUntil:'load'});await p.addStyleTag({content:'#cloudnote{display:none!important}'});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);
if(await p.locator('#gguest').isVisible())await p.click('#gguest'); // the sign-in screen
const shot=n=>p.screenshot({path:D+n+'.jpg',type:'jpeg',quality:92});
const pos={};const box=async(n,q)=>{pos[n]=await p.locator(q).first().boundingBox()};
await p.addStyleTag({content:'#btoast,#vkbsheet{display:none!important}'});

await p.click('.spot[data-id="ft"]',{force:true});await p.waitForTimeout(1300);await p.evaluate(()=>{const y=document.getElementById('sname').getBoundingClientRect().top;scrollTo(0,scrollY+y-120)});await p.waitForTimeout(700);await p.focus('#vtext');await p.waitForTimeout(500);await shot('r0');
let said='',n=0;for(const ch of 'IIIIIIIO'){said+=(said?' ':'')+(ch==='I'?'in':'out');await p.fill('#vtext',said);for(let q=0;q<40;q++){await p.waitForTimeout(30);if(await p.evaluate(()=>document.getElementById('vfeed').classList.contains('show')))break}await p.waitForTimeout(200);await shot('r'+(++n));console.log(n,await p.textContent('#sname'),await p.textContent('#spct'),await p.textContent('#sfrac'));await p.waitForFunction(()=>!document.getElementById('vfeed').classList.contains('show'),null,{timeout:4000})}
await b.close();
