/* ---------- my player: the figure you dress with the money your makes earn ----------
   Money is never stored: it is every make ever logged times its price, minus what the clothes cost when they were bought.
   So undo, deleting a session and syncing between devices always leave the right balance.
   Item ids are saved with players: never rename or reuse one. A new price applies only to new purchases. */
const PAY={'3':5,m:3,f:2,p:1};
const PSLOTS=['top','bottom','shoes','head','face','arms','neck','back','ball'];
const gold=['#fff1a8','#f2c230','#c98a10'],galaxy=['#5b2bb5','#2a1a6e','#0d0b2e'],city=['#ff5da2','#8a3ffc','#241a5e'],fire='#1a1412';
const jersey=(c,trim,ink,o)=>({t:'tank',sleeve:'none',c,trim,v:1,art:(x,W,H,S,n,side)=>{o&&o.bg&&o.bg(x,W,H,S);if(side==='f'&&!(o&&o.noword))PA.text(x,o&&o.word||'GLT',W/2,56,30,S(ink),o&&o.edge&&S(o.edge));PA.text(x,n,W/2,side==='f'?116:96,side==='f'?88:112,S(ink),o&&o.edge&&S(o.edge));PA.rect(x,0,H-9,W,5,S(trim))},side:(x,W,H,S)=>{o&&o.bg&&o.bg(x,W,H,S);PA.rect(x,W/2-9,0,18,H,S(trim))}});
const hoodie=(c,ink,o)=>({t:'hoodie',hood:1,neck:false,sleeve:'long',c,...o,art:(x,W,H,S,n,side)=>{o&&o.bg&&o.bg(x,W,H,S);if(side!=='f')return;const d=S(pfShade(Array.isArray(c)?c[1]:c,.78));
 PA.poly(x,[[W/2-34,0],[W/2+34,0],[W/2,30]],d);PA.poly(x,[[W/2-46,H-20],[W/2-34,H-70],[W/2+34,H-70],[W/2+46,H-20]],d);PA.line(x,[[W/2-14,20],[W/2-16,58]],S('#ffffff'),4);PA.line(x,[[W/2+14,20],[W/2+16,54]],S('#ffffff'),4);if(o&&o.word)PA.text(x,o.word,W/2,92,36,S(ink))}});
const stripe=(col,o)=>(x,W,H,S,side)=>{o&&o(x,W,H,S);if(side==='l'||side==='r')PA.rect(x,W/2-9,0,18,H,S(col))};
const swoosh=(col)=>(x,W,H,S,r)=>{const f=q=>r?W-q:q;PA.poly(x,[[f(W*.2),H],[f(W*.5),0],[f(W*.62),0],[f(W*.4),H]],S(col));PA.poly(x,[[f(W*.44),H],[f(W*.7),0],[f(W*.78),0],[f(W*.6),H]],S(col))};
const cap=(c,brim,o)=>({lid:1,make(P,h){const y=h.HY+.9;P.push({x:0,y,z:0,segs:[{h:.34,w:h.HW+.16,d:h.HD+.16,c,r:.32,art:{f:(x,W,H,S)=>o&&o.logo&&PA.text(x,'GLT',W/2,H*.33,25,S(o.logo))}},{h:.3,w:h.HW+.16,d:h.HD+.16,w1:h.HW-.35,d1:h.HD-.35,c,r:.32},{h:.05,w:.2,d:.2,c:brim,r:.08}]});
 const s=o&&o.flip?-1:1;P.push({x:0,y:y+.02,z:s*(h.HD/2+.08+.3),segs:[{h:.08,w:1.24,d:.6,c:brim,r:.24}]})}});
const band=c=>({make(P,h){P.push({x:0,y:h.HY+.84,z:0,segs:[{h:.2,w:h.HW+.09,d:h.HD+.09,c,r:.29}]})}});
const specs=(frame,lens,o)=>({side:frame,art:(x,W,H,S)=>{const m=W/2;for(const s of [-1,1]){const l=m+s*25-19;x.beginPath();x.roundRect(l,46,38,o&&o.tall||30,o&&o.r||9);if(lens){x.fillStyle=lens[0]==='#'?S(lens):lens;x.fill()}x.strokeStyle=S(frame);x.lineWidth=o&&o.w||5;x.stroke();if(o&&o.shine)PA.line(x,[[l+9,52],[l+6,66]],'rgba(255,255,255,.75)',4)}PA.line(x,[[m-6,56],[m+6,56]],S(frame),5);PA.line(x,[[0,56],[m-44,56]],S(frame),5);PA.line(x,[[m+44,56],[W,56]],S(frame),5)}});
const chain=(c,big)=>({art:(x,W,H,S)=>{x.beginPath();x.moveTo(W/2-38,-4);x.quadraticCurveTo(W/2-30,56,W/2,64);x.quadraticCurveTo(W/2+30,56,W/2+38,-4);x.strokeStyle=S(pfShade(c,.6));x.lineWidth=big?11:8;x.stroke();x.setLineDash([6,3]);x.strokeStyle=S(c);x.lineWidth=big?8:5;x.stroke();x.setLineDash([]);if(big){PA.dot(x,W/2,74,15,S(pfShade(c,.6)));PA.dot(x,W/2,74,12,S(c));PA.text(x,'G',W/2,75,19,S('#6b4600'))}}});
const starry=(x,W,H,S)=>PA.stars(x,W,H,S);
const ITEMS=[
 // tops
 {id:'top-white',c:'tops',n:'White tee',p:0,s:{t:'tee',c:'#fafafa'}},
 {id:'top-black',c:'tops',n:'Black tee',p:20,s:{t:'tee',c:'#23242a'}},
 {id:'top-practice',c:'tops',n:'Practice tank',p:30,s:jersey('#9aa1ab','#ffffff','#ffffff',{noword:1})},
 {id:'top-stripes',c:'tops',n:'Striped tee',p:45,s:{t:'tee',c:'#ffffff',art:(x,W,H,S)=>{for(let y=30;y<H;y+=36)PA.rect(x,0,y,W,17,S('#2f6fd6'))},side:(x,W,H,S)=>{for(let y=30;y<H;y+=36)PA.rect(x,0,y,W,17,S('#2f6fd6'))}}},
 {id:'top-shooter',c:'tops',n:'Shooting shirt',p:70,s:{t:'long',sleeve:'long',c:'#1d3b7c',sc:'#1d3b7c',cuff:'#ffffff',art:(x,W,H,S,n,s)=>s==='f'?PA.text(x,'GLT',W/2,84,52,S('#ffffff')):PA.text(x,'SHOOTER',W/2,60,36,S('#ffffff')),arm:stripe('#ffffff')}},
 {id:'top-home',c:'tops',n:'Home jersey',p:90,s:jersey('#ffffff','#1fa35c','#14733f')},
 {id:'top-away',c:'tops',n:'Away jersey',p:90,s:jersey('#17804a','#ffffff','#ffffff')},
 {id:'top-street',c:'tops',n:'Street jersey',p:160,s:jersey('#1d1d22','#ff7a1a','#ff7a1a')},
 {id:'top-hoodie',c:'tops',n:'Gray hoodie',p:230,s:hoodie('#8d939d','#ffffff')},
 {id:'top-green',c:'tops',n:'Green Light hoodie',p:350,s:hoodie('#1d1f24','#3ddc84',{word:'GLT',cuff:'#3ddc84'})},
 {id:'top-dye',c:'tops',n:'Tie-dye tee',p:450,s:{t:'tee',c:'#ff7f7f',sc:'#a78bfa',art:(x,W,H,S)=>PA.dye(x,W,H,S),side:(x,W,H,S)=>PA.dye(x,W,H,S),arm:(x,W,H,S)=>PA.dye(x,W,H,S)}},
 {id:'top-varsity',c:'tops',n:'Varsity jacket',p:700,s:{t:'jacket',sleeve:'long',neck:false,c:'#8f1d2c',sc:'#f3ead8',cuff:'#8f1d2c',art:(x,W,H,S,n,s)=>{if(s==='f'){PA.poly(x,[[W/2-22,0],[W/2+22,0],[W/2,34]],S('#ffffff'));PA.line(x,[[W/2,34],[W/2,H]],S('#5e0f1a'),4);for(let y=56;y<H;y+=36)PA.dot(x,W/2+9,y,5,S('#f3ead8'));PA.text(x,'G',W*.24,74,58,S('#f3ead8'))}else PA.text(x,'GLT',W/2,82,74,S('#f3ead8'));PA.rect(x,0,H-16,W,5,S('#f3ead8'))}}},
 {id:'top-puffer',c:'tops',n:'Puffer jacket',p:950,s:{t:'jacket',puff:1,sleeve:'long',neck:false,c:'#ff8a1f',sc:'#ff8a1f',art:(x,W,H,S)=>PA.text(x,'GLT',W*.27,H*.55,24,S('#ffffff'))}},
 {id:'top-fire',c:'tops',n:'On fire jersey',p:1500,s:jersey(fire,'#ffb020','#ffffff',{bg:PA.flames,edge:'#1a1412'})},
 {id:'top-city',c:'tops',n:'City night jersey',p:2400,s:jersey(city,'#3ff2e3','#ffffff',{bg:(x,W,H,S)=>PA.skyline(x,W,H,S,'#120c38'),edge:'#241a5e'})},
 {id:'top-gold',c:'tops',n:'Solid gold jersey',p:5000,s:jersey(gold,'#fffbe0','#6b4600',{edge:'#fff1a8'})},
 {id:'top-galaxy',c:'tops',n:'Galaxy hoodie',p:8000,s:hoodie(galaxy,'#ffffff',{word:'GLT',bg:starry,arm:starry,side:starry,cuff:'#ff5da2'})},
 // bottoms
 {id:'bot-gray',c:'bottoms',n:'Gray shorts',p:0,s:{t:'shorts',c:'#8a8f98'}},
 {id:'bot-black',c:'bottoms',n:'Black shorts',p:20,s:{t:'shorts',c:'#23242a'}},
 {id:'bot-home',c:'bottoms',n:'Home shorts',p:60,s:{t:'shorts',c:'#ffffff',art:stripe('#1fa35c')}},
 {id:'bot-away',c:'bottoms',n:'Away shorts',p:60,s:{t:'shorts',c:'#17804a',art:stripe('#ffffff')}},
 {id:'bot-street',c:'bottoms',n:'Street shorts',p:110,s:{t:'shorts',c:'#1d1d22',sock:'#23242a',art:stripe('#ff7a1a')}},
 {id:'bot-sweats',c:'bottoms',n:'Sweatpants',p:130,s:{t:'pants',c:'#8d939d'}},
 {id:'bot-jeans',c:'bottoms',n:'Ripped jeans',p:280,s:{t:'pants',c:'#3b5f96',cuff:'#9db7dc',art:(x,W,H,S,s)=>{if(s==='f'){for(const y of [66,76,86])PA.line(x,[[30,y],[62,y+2]],S('#dfe9f7'),4)}PA.line(x,[[W/2,0],[W/2,s==='l'||s==='r'?H:0]],S('#28446f'),3)}}},
 {id:'bot-camo',c:'bottoms',n:'Camo joggers',p:420,s:{t:'pants',c:'#6d7650',cuff:'#2f3524',art:(x,W,H,S)=>PA.camo(x,W,H,S,['#454d32','#9a9a70','#2f3524'])}},
 {id:'bot-fire',c:'bottoms',n:'On fire shorts',p:1100,s:{t:'shorts',c:fire,sock:'#23242a',art:(x,W,H,S)=>PA.flames(x,W,H,S)}},
 {id:'bot-city',c:'bottoms',n:'City night shorts',p:1700,s:{t:'shorts',c:['#8a3ffc','#241a5e'],art:(x,W,H,S)=>PA.skyline(x,W,H,S,'#120c38')}},
 {id:'bot-gold',c:'bottoms',n:'Solid gold shorts',p:3500,s:{t:'shorts',c:gold,art:stripe('#fffbe0')}},
 {id:'bot-galaxy',c:'bottoms',n:'Galaxy joggers',p:5500,s:{t:'pants',c:galaxy,cuff:'#ff5da2',art:starry}},
 // shoes
 {id:'shoe-white',c:'shoes',n:'White basics',p:0,s:{c:'#f3f4f6',sole:'#b9bfca',lace:'#b9bfca',art:swoosh('#b9bfca'),art2:()=>{}}},
 {id:'shoe-black',c:'shoes',n:'Black lows',p:35,s:{c:'#25262c',sole:'#ffffff',art:swoosh('#8d939d')}},
 {id:'shoe-red',c:'shoes',n:'Red high-tops',p:90,s:{c:'#d3222f',sole:'#ffffff',high:1,toe:'#ffffff',lace:'#ffffff',art:swoosh('#ffffff'),art2:()=>{}}},
 {id:'shoe-green',c:'shoes',n:'Green lights',p:170,s:{c:'#1fc267',sole:'#0b5a26',high:1,lace:'#ffffff',art:swoosh('#ffffff'),art2:()=>{}}},
 {id:'shoe-neon',c:'shoes',n:'Neon runners',p:320,s:{c:'#e8ff2b',sole:'#ff3d8b',art:swoosh('#ff3d8b')}},
 {id:'shoe-retro',c:'shoes',n:'Retro highs',p:650,s:{c:'#f5f2ea',sole:'#f5f2ea',high:1,toe:'#1d3b7c',lace:'#1d3b7c',art:swoosh('#1d3b7c'),art2:(x,W,H,S)=>PA.rect(x,0,0,W,12,S('#1d3b7c'))}},
 {id:'shoe-ice',c:'shoes',n:'Ice cold',p:1300,s:{c:['#ffffff','#8fdcff'],sole:'#38bdf8',high:1,lace:'#38bdf8',art:swoosh('#38bdf8'),art2:()=>{}}},
 {id:'shoe-fire',c:'shoes',n:'Flame highs',p:2200,s:{c:fire,sole:'#ffb020',high:1,lace:'#ffb020',art:(x,W,H,S)=>PA.flames(x,W,H,S),art2:(x,W,H,S)=>PA.rect(x,0,0,W,10,S('#ffb020'))}},
 {id:'shoe-gold',c:'shoes',n:'Solid gold highs',p:6000,s:{c:gold,sole:'#fffbe0',high:1,lace:'#ffffff',art:swoosh('#fffbe0'),art2:()=>{}}},
 {id:'shoe-galaxy',c:'shoes',n:'Galaxy highs',p:9000,s:{c:galaxy,sole:'#3ff2e3',high:1,lace:'#ff5da2',art:(x,W,H,S,r)=>{PA.stars(x,W,H,S);swoosh('#ff5da2')(x,W,H,S,r)},art2:starry}},
 // head
 {id:'head-band',c:'head',n:'White headband',p:15,s:band('#ffffff')},
 {id:'head-green',c:'head',n:'Green headband',p:25,s:band('#1fc267')},
 {id:'head-cap',c:'head',n:'Black cap',p:60,s:cap('#23242a','#23242a',{logo:'#3ddc84'})},
 {id:'head-flip',c:'head',n:'Backwards cap',p:85,s:cap('#d3222f','#ffffff',{flip:1})},
 {id:'head-beanie',c:'head',n:'Beanie',p:140,s:{lid:1,make(P,h){P.push({x:0,y:h.HY+.86,z:0,segs:[{h:.26,w:h.HW+.2,d:h.HD+.2,c:'#ffffff',r:.32},{h:.4,w:h.HW+.12,d:h.HD+.12,w1:h.HW-.1,d1:h.HD-.1,c:'#2f6fd6',r:.32},{h:.18,w:h.HW-.1,d:h.HD-.1,w1:.6,d1:.55,c:'#2f6fd6',r:.3}]});P.push({x:0,y:h.HY+1.7,z:0,segs:[{h:.14,w:.3,d:.3,w1:.44,d1:.44,c:'#ffffff',r:.2},{h:.16,w:.44,d:.44,w1:.24,d1:.24,c:'#ffffff',r:.2}]})}}},
 {id:'head-bucket',c:'head',n:'Bucket hat',p:260,s:{lid:1,make(P,h){const c='#ff5da2';P.push({x:0,y:h.HY+.84,z:0,segs:[{h:.2,w:h.HW+.62,d:h.HD+.62,w1:h.HW+.2,d1:h.HD+.2,c:pfShade(c,.88),r:.45},{h:.5,w:h.HW+.14,d:h.HD+.14,w1:h.HW-.12,d1:h.HD-.12,c,r:.34}]})}}},
 {id:'head-goldband',c:'head',n:'Gold headband',p:800,s:band('#f2c230')},
 {id:'head-crown',c:'head',n:'Champion crown',p:10000,s:{sits:1,make(P,h){const y=h.y,w=1.42,d=1.28,c='#f7c42e';P.push({x:0,y,z:0,segs:[{h:.24,w,d,c,top:'#a3162a',r:.27,art:{f:(x,W,H,S)=>[.3,.5,.7].forEach((k,i)=>PA.dot(x,W*k,12,6,S(['#38bdf8','#ff3d5a','#38bdf8'][i])))}}]});
  for(const [x,z] of [[-.5,.55],[0,.55],[.5,.55],[-.5,-.55],[0,-.55],[.5,-.55],[-.62,0],[.62,0]])P.push({x,y:y+.24,z,segs:[{h:.3,w:.26,d:.14,w1:.08,d1:.08,c,r:.03},{h:.09,w:.12,d:.12,c:'#fff1a8',r:.05}]})}}},
 {id:'head-halo',c:'head',n:'Shooting star halo',p:15000,s:{sits:1,make(P,h){const y=h.y+.42;P.push({box:[-.8,.8,y-.05,y+.05,-.8,.8],draw(c,at,S,dir){const N=40,q=[];for(let i=0;i<=N;i++){const a=i/N*Math.PI*2;q.push(at(Math.cos(a)*.76,y,Math.sin(a)*.76))}for(const [col,w] of [['rgba(255,226,110,.35)',.3],['#ffd84a',.15],['#fffbe0',.06]])PA.line(c,q,col,w*S);
  for(let i=0;i<5;i++){const a=i/5*Math.PI*2+.3,[X,Y]=at(Math.cos(a)*.76,y,Math.sin(a)*.76),R=.17*S;c.beginPath();for(let k=0;k<10;k++){const b=-Math.PI/2+k*Math.PI/5,r=k%2?R*.45:R;c.lineTo(X+Math.cos(b)*r,Y+Math.sin(b)*r)}c.closePath();c.fillStyle='#fff6b8';c.fill();c.strokeStyle='#d99a10';c.lineWidth=.025*S;c.stroke()}}})}}},
 // extras
 {id:'arm-bands',c:'extras',slot:'arms',n:'Wristbands',p:15,s:{t:'band',both:1,c:'#ffffff'}},
 {id:'face-clear',c:'extras',slot:'face',n:'Clear glasses',p:40,s:specs('#23242a','rgba(255,255,255,.18)')},
 {id:'arm-black',c:'extras',slot:'arms',n:'Shooting sleeve',p:65,s:{t:'sleeve',c:'#1d1d22'}},
 {id:'back-pack',c:'extras',slot:'back',n:'Backpack',p:120,s:{t:'pack',c:'#d3222f',straps:'#8f1620'}},
 {id:'face-sport',c:'extras',slot:'face',n:'Sport goggles',p:150,s:specs('#1fc267','rgba(160,255,210,.35)',{w:8,tall:32,r:13,shine:1})},
 {id:'face-shades',c:'extras',slot:'face',n:'Black shades',p:300,s:specs('#121214','#1c1c22',{shine:1})},
 {id:'neck-silver',c:'extras',slot:'neck',n:'Silver chain',p:400,s:chain('#e3e8ee')},
 {id:'arm-fire',c:'extras',slot:'arms',n:'Fire sleeve',p:900,s:{t:'sleeve',c:fire,art:(x,W,H,S)=>PA.flames(x,W,H,S)}},
 {id:'neck-gold',c:'extras',slot:'neck',n:'Big gold chain',p:1900,s:chain('#f7c42e',1)},
 {id:'face-gold',c:'extras',slot:'face',n:'Gold shades',p:2600,s:specs('#e0a816','#3a2a08',{shine:1,w:6})},
 {id:'back-cape',c:'extras',slot:'back',n:'Hero cape',p:4000,s:{t:'cape',c:['#e02438','#7d0f1e'],fold:'#7d0f1e',trim:'#f7c42e',art:(x,W,H,S)=>PA.text(x,'GLT',W/2,H*.36,64,S('#f7c42e'))}},
 // basketballs
 {id:'ball-orange',c:'balls',slot:'ball',n:'Basketball',p:25,s:{c:['#ff9d4d','#e06a16']}},
 {id:'ball-street',c:'balls',slot:'ball',n:'Street ball',p:120,s:{c:['#5a5f6b','#2b2e36'],line:'#ff7a1a'}},
 {id:'ball-money',c:'balls',slot:'ball',n:'Money ball',p:600,s:{c:['#7dffb0','#17a357'],line:'#ffffff'}},
 {id:'ball-ice',c:'balls',slot:'ball',n:'Ice ball',p:1600,s:{c:['#ffffff','#7fd4ff'],line:'#2f8fd0'}},
 {id:'ball-gold',c:'balls',slot:'ball',n:'Gold ball',p:4200,s:{c:['#fff6c4','#eab420'],line:'#8a5c08'}},
 {id:'ball-galaxy',c:'balls',slot:'ball',n:'Galaxy ball',p:7500,s:{c:['#8a4bff','#1c1456'],line:'#ff5da2',stars:1}}
];
const PCATS=[['look','Look'],['tops','Tops'],['bottoms','Bottoms'],['shoes','Shoes'],['head','Head'],['extras','Extras'],['balls','Balls']];
for(const i of ITEMS)i.slot=i.slot||{tops:'top',bottoms:'bottom',shoes:'shoes',head:'head'}[i.c];
const itemOf=id=>ITEMS.find(i=>i.id===id);
const tierOf=p=>p>=2000?['legend','Legendary']:p>=500?['rare','Rare']:p>=100?['popular','Popular']:['basic','Basic'];
const usd=n=>'$'+Math.round(n).toLocaleString('en-US');

/* ---------- money and level ---------- */
let AV={own:{},wear:{},look:{...PLOOK},updated:0};
const AVK=()=>'avatar-v1:'+pkey();
function earned(){let t=0;for(const d in sessions)for(const s of SPOTS){const x=sessions[d].shots[s.id];if(x)t+=x.m*PAY[s.t]}return t}
const spent=()=>Object.values(AV.own).reduce((a,p)=>a+p,0);
const money=()=>Math.max(0,earned()-spent());                       // deleting shots after spending them can't go below zero
const owns=i=>i.p===0||AV.own[i.id]!=null;
const levelAt=l=>50*l*(l-1);                                         // money ever earned that opens level l: 0, 100, 300, 600, 1,000…
function levelOf(e){let l=1;while(levelAt(l+1)<=e)l++;return l}
const LNAMES=[[20,'Legend'],[15,'MVP'],[10,'All-Star'],[6,'Starter'],[3,'Sixth man'],[1,'Rookie']];
const levelName=l=>LNAMES.find(x=>l>=x[0])[1];

/* ---------- saved with the player, on the device and in the account ---------- */
function avClean(v){v=v&&typeof v==='object'?v:{};const o={own:{},wear:{},look:{...PLOOK},updated:+v.updated||0};
 for(const k in v.own||{})if(/^[a-z]+-[a-z0-9]+$/.test(k)&&+v.own[k]>=0)o.own[k]=+v.own[k];
 for(const s of PSLOTS){const i=itemOf((v.wear||{})[s]);if(i&&i.slot===s&&(i.p===0||o.own[i.id]!=null))o.wear[s]=i.id}
 const l=v.look||{};if(PSKIN[l.skin])o.look.skin=+l.skin;if(PHAIRC[l.hairc])o.look.hairc=+l.hairc;if(PHAIR.some(h=>h[0]===l.hair))o.look.hair=l.hair;if(PFACE.some(h=>h[0]===l.face))o.look.face=l.face;if(l.num>=0&&l.num<=99)o.look.num=Math.floor(+l.num);
 return o}
// clothes from both places are kept; what is worn follows the latest change
function avMerge(a,b){const n=b.updated>a.updated?b:a;return avClean({own:{...a.own,...b.own},wear:n.wear,look:n.look,updated:n.updated})}
function avLoad(){AV=avClean(lsJson(AVK()));AVTRY=null;avImgs.clear()}
function avLocal(){try{localStorage.setItem(AVK(),JSON.stringify(AV))}catch(e){}}
let avT;
function avSave(){AV.updated=Date.now();avLocal();avImgs.clear();drawChip();drawWallet();clearTimeout(avT);avT=setTimeout(avSync,800)}
// reads the account's copy before writing, so two devices never erase each other's clothes
async function avSync(){if(!db||!col)return;const me=pkey();
 try{const ref=db.doc(cloudPath()+'/meta/avatar'),sn=await ref.get();if(me!==pkey())return;
  const r=avClean(sn&&sn.exists?sn.data():null),m=avMerge(AV,r),s=v=>JSON.stringify([Object.entries(v.own).sort(),PSLOTS.map(k=>v.wear[k]||''),v.look]);
  if(s(m)!==s(AV)){AV=m;avLocal();avImgs.clear();drawChip();drawWallet();if(!$('v-player').hidden)drawPlayer()}
  if(s(m)!==s(r)&&m.updated)await ref.set({own:m.own,wear:m.wear,look:m.look,updated:m.updated})}catch(e){}}
function avCarry(from){const g=lsJson('avatar-v1:'+from);if(g)localStorage.setItem(AVK(),JSON.stringify(avMerge(avClean(lsJson(AVK())),avClean(g))))}

/* ---------- pictures of the player ---------- */
let AVTRY=null;                                                     // item being tried on, not saved
const avImgs=new Map();
function wearing(tryId){const w={};for(const s of PSLOTS){const i=itemOf(AV.wear[s]);if(i)w[s]=i.s}const t=itemOf(tryId);if(t)w[t.slot]=t.s;return w}
const sleeved=()=>{const t=itemOf(AV.wear.top);return !!t&&t.s.sleeve==='long'};
const puffed=()=>{const t=itemOf(AV.wear.top);return !!t&&!!t.s.puff};        // a puffer jacket has no room for a chain
const VIEWS={full:[3.02,7.1],face:[4.75,2.35],top:[3.05,3.1],bottom:[1.35,3],shoes:[.62,2.1],head:[5.15,2.7],arms:[2.8,3],neck:[3.4,2.5],back:[2.7,4.6],ball:[1.65,1.7]};
function avImg(view,w,h,o){o=o||{};const key=[view,w,h,o.item,o.yaw,o.look&&JSON.stringify(o.look)].join('|');if(avImgs.has(key))return avImgs.get(key);
 const c=document.createElement('canvas'),k=2;c.width=w*k;c.height=h*k;const [y,span]=VIEWS[view];
 const it=itemOf(o.item),yaw=o.yaw??(it&&(it.slot==='back'||it.id==='head-flip')?Math.PI-.55:it&&it.id==='arm-black'||it&&it.id==='arm-fire'?.6:-.42);
 const scale=h*k/span,f=c.getContext('2d');let cx=w*k/2;if(view==='ball')cx-=1.5*Math.cos(yaw)*scale;if(view==='arms')cx+=1.05*scale;
 const on=wearing(o.item);if(view==='arms'&&sleeved()||view==='neck'&&puffed())on.top=itemOf('top-practice').s;   // the jacket would hide it
 pfDraw(f,pfParts({...AV.look,...o.look},on),{yaw,pitch:.14,scale,cx,cy:h*k/2,y});
 const u=c.toDataURL();avImgs.set(key,u);return u}
try{document.fonts.load('800 20px "Barlow Condensed"').then(()=>avImgs.clear()).catch(()=>{})}catch(e){}
function drawChip(){const i=$('avchip');if(!i)return;const l=levelOf(earned());i.innerHTML=`<img src="${avImg('face',46,46,{yaw:-.3})}" alt=""><i>${l}</i>`;i.setAttribute('aria-label',`My player, level ${l}`)}

/* ---------- the screen ---------- */
let pcat='tops',pyaw=-.4,pspin=0,pjoy=0,pdrag=null,prunning=false,shownMoney='';
function drawStage(now){const c=$('pcanvas');if(!c)return;const w=c.clientWidth,h=c.clientHeight,k=Math.min(2,devicePixelRatio||1);if(!w)return;
 if(c.width!==Math.round(w*k)||c.height!==Math.round(h*k)){c.width=Math.round(w*k);c.height=Math.round(h*k)}
 const f=c.getContext('2d');f.clearRect(0,0,c.width,c.height);const live=SET.anim&&!RM.matches,t=now/1000,joy=live&&now<pjoy;
 const hop=joy?Math.abs(Math.sin(t*7))*.35:0,scale=c.height/7.35;
 f.save();f.translate(c.width/2,c.height-scale*.52);f.scale(1,.3);const g=f.createRadialGradient(0,0,0,0,0,scale*2);g.addColorStop(0,'rgba(0,0,0,.42)');g.addColorStop(1,'rgba(0,0,0,0)');f.fillStyle=g;f.fillRect(-scale*2,-scale*2,scale*4,scale*4);f.restore();
 pfDraw(f,pfParts(AV.look,wearing(AVTRY),{swing:live?Math.sin(t*1.7)*.09:.04,arms:joy?2.75:null}),{yaw:pyaw+pspin,pitch:.14,scale,cx:c.width/2,cy:c.height-scale*.55,y:-hop})}
function stageLoop(now){if($('v-player').hidden||document.hidden){prunning=false;return}
 if(pspin&&!pdrag){pspin*=.93;if(Math.abs(pspin)<.01)pspin=0}
 if(pdrag||pspin||now<pjoy||now-(stageLoop.t||0)>30||now<stageLoop.t){stageLoop.t=now;drawStage(now)}
 if(SET.anim&&!RM.matches)requestAnimationFrame(stageLoop);else prunning=false}
function stageStart(){if(prunning)return;prunning=true;requestAnimationFrame(stageLoop)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!$('v-player').hidden)stageStart()});
function drawPlayer(){
 const e=earned(),l=levelOf(e),a=levelAt(l),b=levelAt(l+1);
 $('playerbox').innerHTML=`<section class="pprog"><div class="pline"><span>${usd(b-e)} more to level ${l+1}</span><b>Level ${l+1}</b></div><div class="pxp"><i style="width:${(e-a)/(b-a)*100}%"></i></div>
  <div class="pstats"><b>${usd(e)}</b><span>earned ever</span></div></section>
 <div class="pdress" id="pdress"><section class="pstage"><div class="pinfo"><b class="pname2">${esc(who())}</b><span class="plevel">Level ${l} · ${levelName(l)}</span></div><div class="pmoney" id="pmoney"></div>
  <canvas id="pcanvas" role="img" aria-label="Your player. Drag to turn"></canvas><div class="pact" id="pact"></div></section>
 <div class="pcats" role="group" aria-label="Shop">${PCATS.map(([k,n])=>`<button type="button" data-pcat="${k}">${n}</button>`).join('')}</div></div>
 <div id="pshop"></div>
 <section class="ppay"><h2>Every make pays</h2><div class="ppays">${[['3','Three'],['m','Midrange'],['f','Free throw'],['p','Paint']].map(([k,n])=>`<div><b>${usd(PAY[k])}</b><span>${n}</span></div>`).join('')}</div></section>`;
 const c=$('pcanvas');
 c.addEventListener('pointerdown',v=>{pdrag={x:v.clientX,y:pyaw+pspin};pyaw+=pspin;pspin=0;try{c.setPointerCapture(v.pointerId)}catch(x){}});
 c.addEventListener('pointermove',v=>{if(!pdrag)return;pyaw=pdrag.y+(v.clientX-pdrag.x)/70;if(!prunning)drawStage(performance.now())});
 for(const n of ['pointerup','pointercancel'])c.addEventListener(n,()=>{pdrag=null});
 drawShop();stageStart()}
function drawShop(){
 $('pmoney').textContent=usd(money());
 for(const b of document.querySelectorAll('[data-pcat]'))b.setAttribute('aria-pressed',String(b.dataset.pcat===pcat));
 const m=money();
 if(pcat==='look'){const L=AV.look,pick=(k,v,on,body,label)=>`<button type="button" data-look="${k}" data-v="${v}" aria-pressed="${on}" aria-label="${label}">${body}</button>`;
  $('pshop').innerHTML=`<p class="pfree">Free to change, any time.</p>
  <h3>Skin</h3><div class="pdots">${PSKIN.map((c,i)=>pick('skin',i,L.skin===i,`<i style="background:${c}"></i>`,'Skin '+(i+1))).join('')}</div>
  <h3>Hair</h3><div class="pgrid small">${PHAIR.map(([k,n])=>pick('hair',k,L.hair===k,`<img src="${avImg('head',84,76,{look:{hair:k}})}" alt=""><span>${n}</span>`,n)).join('')}</div>
  <h3>Hair color</h3><div class="pdots">${PHAIRC.map((c,i)=>pick('hairc',i,L.hairc===i,`<i style="background:${c}"></i>`,'Hair color '+(i+1))).join('')}</div>
  <h3>Face</h3><div class="pgrid small">${PFACE.map(([k,n])=>pick('face',k,L.face===k,`<img src="${avImg('face',84,76,{look:{face:k},yaw:-.12})}" alt=""><span>${n}</span>`,n)).join('')}</div>
  <h3><label for="pnum">Jersey number</label></h3><input id="pnum" class="pnum" type="number" inputmode="numeric" min="0" max="99" value="${L.num}">`;
  $('pnum').addEventListener('change',()=>{const n=Math.max(0,Math.min(99,Math.floor(+$('pnum').value||0)));$('pnum').value=n;AV.look.num=n;avSave();if(!prunning)drawStage(0)})}
 else $('pshop').innerHTML=`<div class="pgrid">${ITEMS.filter(i=>i.c===pcat).map(i=>{const o=owns(i),on=worn(i),t=tierOf(i.p);
  return`<button type="button" class="pitem t-${t[0]}${AVTRY===i.id?' try':''}${on?' on':''}${!o&&i.p>m?' far':''}" data-item="${i.id}"><em>${t[1]}</em><img src="${avImg(i.slot,100,96,{item:i.id})}" alt=""><b>${i.n}</b><span>${on?'Wearing':o?'Yours':usd(i.p)}</span></button>`}).join('')}</div>`;
 drawBar()}
// a free item counts as worn when its slot is empty: it is what the player starts with
const worn=i=>AV.wear[i.slot]===i.id||(i.p===0&&!AV.wear[i.slot]);
function drawBar(){const i=itemOf(AVTRY),e=$('pact');if(!i){e.innerHTML='<span>Tap clothes to try them on</span>';return}
 const need=i.p-money(),o=owns(i),on=worn(i);
 e.innerHTML=`<span><b>${i.n}</b><small>${i.slot==='arms'&&sleeved()?'Hidden under your long sleeves':i.slot==='neck'&&puffed()?'Hidden under your puffer jacket':o?'Yours':need>0?`${usd(need)} more to go`:'Trying it on'}</small></span>${on?(i.p?'<button type="button" data-pdo="off">Take off</button>':''):o?'<button type="button" data-pdo="wear">Wear</button>':`<button type="button" data-pdo="buy" ${need>0?'disabled':''}>Buy ${usd(i.p)}</button>`}`}
function avRefresh(){drawShop();if(!prunning)drawStage(performance.now())}
let pdoAt=-1e3;                                                        // the button changes under the finger: a fast double tap on Buy must not also take it off
$('v-player').addEventListener('click',ev=>{const q=s=>ev.target.closest(s);let b;
 if(b=q('[data-pcat]')){pcat=b.dataset.pcat;AVTRY=null;const y=$('playerbox').querySelector('.pprog').getBoundingClientRect().bottom+scrollY;avRefresh();if(scrollY>y)scrollTo(0,y);return}
 if(b=q('[data-look]')){const k=b.dataset.look;AV.look[k]=k==='skin'||k==='hairc'?+b.dataset.v:b.dataset.v;avSave();avRefresh();return}
 if(b=q('[data-item]')){const i=itemOf(b.dataset.item);AVTRY=AVTRY===i.id?null:i.id;pyaw=i.slot==='back'||i.id==='head-flip'?Math.PI-.5:-.4;avRefresh();return}
 if(b=q('[data-pdo]')){const i=itemOf(AVTRY),d=b.dataset.pdo;if(!i||ev.timeStamp-pdoAt<500)return;pdoAt=ev.timeStamp;
  if(d==='off')delete AV.wear[i.slot];
  else{if(d==='buy'){if(owns(i)||i.p>money())return;AV.own[i.id]=i.p;shotSound(1);if(i.slot!=='back'){pspin=-Math.PI*2}pjoy=performance.now()+1700}AV.wear[i.slot]=i.id}
  avSave();avRefresh()}});

/* ---------- on the shooting screen: money, sound, level up ---------- */
function drawWallet(){const e=$('wallet');if(!e)return;const s=SPOTS.find(x=>x.id===sel),t=usd(money());
 e.innerHTML=`<b>${t}</b><span>${s?`${usd(PAY[s.t])} for every make here`:'Every make pays'}</span>`}
function payFly(n){const e=$('payfly');e.textContent='+'+usd(n);e.classList.remove('go');void e.offsetWidth;e.classList.add('go')}
function shotFx(id,m,a){drawWallet();const s=SPOTS.find(x=>x.id===id);if(m)payFly(m*PAY[s.t]);if(a)shotSound(m>0)}
let sndAt=0;
// a cash register for a make, a soft falling thump for a miss. Shots counted together by voice play one after the other
function shotSound(made){if(!SET.shot)return;const a=audio();if(!a)return;try{
 const t=Math.max(a.currentTime+.01,sndAt);if(t-a.currentTime>2)return;sndAt=t+(made?.3:.24);
 const noise=(at,dur,type,f,vol)=>{const n=a.createBufferSource(),b=a.createBuffer(1,Math.ceil(a.sampleRate*dur),a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**2;n.buffer=b;const q=a.createBiquadFilter(),g=a.createGain();q.type=type;q.frequency.value=f;g.gain.value=vol;n.connect(q);q.connect(g);g.connect(a.destination);n.start(at)};
 const osc=(at,dur,type,f0,f1,vol,hold)=>{const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f0,at);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,at+dur*.8);g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+.006);if(hold)g.gain.setValueAtTime(vol,at+hold);g.gain.exponentialRampToValueAtTime(.0001,at+dur);o.connect(g);g.connect(a.destination);o.start(at);o.stop(at+dur+.03)};
 if(made){noise(t,.05,'bandpass',3200,.5);noise(t+.07,.06,'highpass',5000,.35);for(const [f,v,d] of [[2093,.2,.6],[2637,.17,.7],[4186,.08,.45],[5588,.05,.3]])osc(t+.1,d,'sine',f,f,v);osc(t+.17,.7,'sine',3136,3136,.12)}
 else{osc(t,.42,'triangle',470,135,.3,.2);osc(t,.36,'sine',235,80,.2,.15);noise(t,.14,'lowpass',700,.35)}}catch(e){}}
// iPhones allow sound only after a touch, and pause it when the app was in the background
for(const n of ['pointerup','keydown'])document.addEventListener(n,()=>{if(SET.shot&&(!actx||actx.state!=='running'))audio()});
let pTimer;
function btoast(title,name,text){const t=$('btoast');t.innerHTML=`<img src="${avImg('face',52,52,{yaw:-.3})}" alt=""><div><small>${title}</small><b>${name}</b><span>${text}</span></div>`;
 t.hidden=false;t.classList.remove('show');void t.offsetWidth;t.classList.add('show');clearTimeout(pTimer);pTimer=setTimeout(()=>{t.classList.remove('show');setTimeout(()=>t.hidden=true,350)},4200)}
// after every change of the shots
function playerCheck(){try{drawWallet();const l=levelOf(earned());if(l!==playerCheck.l||pkey()!==playerCheck.k){playerCheck.l=l;playerCheck.k=pkey();drawChip()}
 if(!$('v-player').hidden&&$('playerbox').firstChild){const s=[earned(),pkey(),who()].join();if(s!==shownMoney){shownMoney=s;drawPlayer()}}
 if(document.body.classList.contains('gated'))return;
 const key='level-seen-v1:'+pkey(),seen=+localStorage.getItem(key)||0;if(l<=seen||!earned())return;localStorage.setItem(key,l);
 if(!seen){btoast('Meet your player',`You already have ${usd(money())}`,'Your makes paid. Open My player to go shopping')}
 else btoast('Level up',`Level ${l} · ${levelName(l)}`,'Your makes are paying off')}catch(e){console.warn(e)}}
