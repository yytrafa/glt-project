/* ---------- stick-figure demos: head + 5 limbs, animated from keyframes ---------- */
const FK=['n','p','le','lh','re','rh','lk','lf','rk','rf','b','b2'];
const SB={n:[50,25],p:[50,53],le:[48,39],lh:[48,53],re:[53,39],rh:[54,53],lk:[49,73],lf:[48,94],rk:[52,73],rf:[54,94]};   // side view, facing right
const FB={n:[50,25],p:[50,53],le:[43,38],lh:[41,52],re:[57,38],rh:[59,52],lk:[46,73],lf:[45,94],rk:[54,73],rf:[55,94]};   // front view
const S=o=>({...SB,...o}),F=o=>({...FB,...o});
const mv=(q,dx,dy)=>{const r={};for(const k in q)r[k]=[q[k][0]+dx,q[k][1]+dy];return r};
const mir=q=>{const sw={le:'re',lh:'rh',re:'le',rh:'lh',lk:'rk',lf:'rf',rk:'lk',rf:'lf'};const r={};for(const k in q)r[sw[k]||k]=[100-q[k][0],q[k][1]];return r};
const lift=(q,dy,keep=[])=>{const r={};for(const k in q)r[k]=keep.includes(k)?q[k]:[q[k][0],q[k][1]+dy];return r};
const box=(x,y,w,h)=>`<rect class="prop" x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5"/>`;

const JUMP_LOW=S({n:[56,42],p:[44,66],le:[50,52],lh:[42,60],re:[51,52],rh:[43,60],lk:[56,74],lf:[50,94],rk:[58,75],rf:[53,94]});
const JUMP_AIR=S({n:[50,9],p:[50,37],le:[52,-3],lh:[54,-15],re:[53,-3],rh:[55,-15],lk:[50,57],lf:[49,76],rk:[53,57],rf:[55,76]});
const DRIB=F({n:[47,32],p:[48,58],le:[38,42],lh:[33,50],re:[57,44],rh:[64,54],lk:[42,76],lf:[39,94],rk:[56,76],rf:[60,94]});
const LOWF=F({n:[50,36],p:[50,62],le:[38,44],lh:[30,52],re:[62,44],rh:[70,52],lk:[38,76],lf:[32,94],rk:[62,76],rf:[68,94]});
const NARF={...LOWF,lk:[44,77],lf:[42,94],rk:[56,77],rf:[58,94]};
const ONELEG=F({n:[50,34],p:[50,62],le:[40,40],lh:[33,48],re:[60,40],rh:[67,46],lk:[46,78],lf:[45,94],rk:[58,72],rf:[63,84]});
const plankLine=(ny,tap)=>{const hy=92-28*(92-ny)/58;return S({n:[70,ny],p:[40,hy],lk:[26,92-14*(92-ny)/58],lf:[12,92],rk:[27,92-15*(92-ny)/58],rf:[13,92],le:[70,ny+13],lh:[70,94],re:tap?[76,ny-2]:[71,ny+13],rh:tap?[66,ny-6]:[71,94]})};
const LUNGE_A=S({n:[50,36],p:[48,64],le:[49,50],lh:[47,62],re:[51,50],rh:[53,62],lk:[64,72],lf:[64,94],rk:[40,84],rf:[28,92]});
const LUNGE_B={...LUNGE_A,lk:[40,84],lf:[28,92],rk:[64,72],rf:[64,94]};

const FIGS={
 stand:{d:1600,f:[S({}),S({n:[50,24],le:[48,38],re:[53,38]})]},
 squat:{d:900,f:[S({le:[55,38],lh:[60,32],re:[57,40],rh:[62,34]}),S({n:[56,46],p:[40,70],le:[62,56],lh:[66,50],re:[64,58],rh:[68,52],lk:[58,72],lf:[50,94],rk:[61,73],rf:[53,94]})]},
 hinge:{d:1000,f:[S({le:[51,42],lh:[53,60],re:[53,42],rh:[55,60]}),S({n:[74,42],p:[47,52],le:[74,54],lh:[73,66],re:[76,54],rh:[75,66],lk:[51,73],lf:[50,94],rk:[53,73],rf:[54,94]})]},
 deadlift:{d:1000,props:`<line class="prop" x1="52" y1="80" x2="76" y2="80"/>`,f:[S({n:[66,44],p:[42,62],le:[65,58],lh:[64,78],re:[67,58],rh:[66,78],lk:[56,74],lf:[50,94],rk:[58,75],rf:[53,94]}),S({le:[51,42],lh:[53,62],re:[53,42],rh:[55,62]})]},
 split:{d:1000,props:box(12,80,22,6),f:[S({n:[52,24],p:[50,52],le:[51,38],lh:[51,52],re:[53,38],rh:[53,52],lk:[62,72],lf:[64,94],rk:[40,68],rf:[25,80]}),S({n:[50,36],p:[48,64],le:[49,50],lh:[49,64],re:[51,50],rh:[51,64],lk:[64,72],lf:[64,94],rk:[38,80],rf:[25,80]})]},
 stepup:{d:1100,props:box(58,82,32,12),f:[S({n:[50,26],p:[48,54],lk:[62,64],lf:[68,82],rk:[48,74],rf:[46,94],le:[48,40],lh:[47,54],re:[51,40],rh:[52,54]}),S({n:[64,14],p:[64,42],lk:[66,62],lf:[68,82],rk:[60,60],rf:[58,78],le:[63,28],lh:[62,42],re:[65,28],rh:[66,42]})]},
 latlunge:{d:900,f:(()=>{const a=F({le:[44,36],lh:[50,44],re:[56,36],rh:[50,44]}),b=F({n:[58,36],p:[60,64],le:[52,46],lh:[58,54],re:[64,46],rh:[58,54],lk:[44,80],lf:[28,94],rk:[72,76],rf:[72,94]});return[a,b,a,mir(b)]})()},
 pushup:{d:800,f:[plankLine(66),S({n:[70,82],p:[40,87],lk:[27,89],lf:[12,92],rk:[28,89],rf:[13,92],le:[60,86],lh:[70,94],re:[61,86],rh:[71,94]})]},
 row:{d:900,props:box(64,70,28,4),f:[S({n:[66,40],p:[40,54],lk:[44,74],lf:[46,94],rk:[38,74],rf:[34,94],le:[66,54],lh:[66,68],re:[70,54],rh:[72,70]}),S({n:[66,40],p:[40,54],lk:[44,74],lf:[46,94],rk:[38,74],rf:[34,94],le:[54,46],lh:[62,56],re:[70,54],rh:[72,70]})]},
 pullup:{d:1000,noGround:1,props:`<line class="prop" x1="22" y1="2" x2="78" y2="2"/>`,f:[F({n:[50,30],p:[50,58],le:[39,16],lh:[37,3],re:[61,16],rh:[63,3],lk:[48,78],lf:[47,96],rk:[52,78],rf:[53,96]}),F({n:[50,16],p:[50,44],le:[33,18],lh:[37,3],re:[67,18],rh:[63,3],lk:[47,62],lf:[44,78],rk:[53,62],rf:[56,78]})]},
 press:{d:900,f:[F({le:[36,34],lh:[38,22],re:[64,34],rh:[62,22]}),F({le:[40,10],lh:[42,-3],re:[60,10],rh:[58,-3]})]},
 pallof:{d:900,props:`<line class="prop thin" x1="-4" y1="37" x2="58" y2="37"/>`,f:[S({le:[56,38],lh:[60,36],re:[57,40],rh:[61,38]}),S({le:[66,36],lh:[77,36],re:[67,38],rh:[78,38]})]},
 facepull:{d:900,f:[S({le:[64,30],lh:[77,26],re:[65,31],rh:[78,27]}),S({le:[42,26],lh:[55,18],re:[43,27],rh:[56,19]})]},
 extrot:{d:900,f:[F({le:[43,40],lh:[51,46]}),F({le:[43,40],lh:[29,44]})]},
 plank:{d:700,f:[plankLine(66),plankLine(66,1)]},
 sideplank:{d:1200,props:box(2,84,22,10),f:[plankLine(68),S({...plankLine(68),p:[40,84]})]},
 deadbug:{d:1000,noHeadDir:0,f:[{n:[72,86],p:[44,86],le:[72,72],lh:[72,58],re:[73,72],rh:[73,58],lk:[44,68],lf:[30,68],rk:[45,68],rf:[31,68]},{n:[72,86],p:[44,86],le:[84,80],lh:[96,76],re:[73,72],rh:[73,58],lk:[44,68],lf:[30,68],rk:[30,84],rf:[12,86]}]},
 calf:{d:700,f:[S({}),lift(S({lf:[50,94],rf:[56,94]}),-6,['lf','rf'])]},
 jump:{d:420,f:[S({}),JUMP_LOW,JUMP_AIR,JUMP_LOW]},
 tuck:{d:400,f:[JUMP_LOW,{...JUMP_AIR,lk:[64,32],lf:[52,46],rk:[66,34],rf:[54,48]},JUMP_LOW]},
 pogo:{d:220,f:[S({le:[50,40],lh:[54,52],re:[52,40],rh:[56,52]}),lift(S({le:[50,40],lh:[54,52],re:[52,40],rh:[56,52]}),-8)]},
 linehop:{d:200,props:`<line class="prop" x1="50" y1="86" x2="50" y2="94"/>`,f:[mv(F({}),-10,0),mv(F({}),0,-7),mv(F({}),10,0),mv(F({}),0,-7)]},
 lateral:{d:380,f:[mv(ONELEG,-20,0),mv(F({le:[42,30],lh:[38,20],re:[58,30],rh:[62,20]}),0,-14),mv(mir(ONELEG),20,0),mv(F({le:[42,30],lh:[38,20],re:[58,30],rh:[62,20]}),0,-14)]},
 onelegjump:{d:420,f:[S({lk:[56,72],lf:[60,94],rk:[44,74],rf:[36,90]}),JUMP_LOW,{...JUMP_AIR,rk:[64,30],rf:[60,46]},S({})]},
 boxjump:{d:420,props:box(62,78,30,16),f:[mv(S({}),-18,0),mv(JUMP_LOW,-18,0),mv({...JUMP_AIR,lk:[60,52],lf:[54,66],rk:[62,52],rf:[56,66]},2,-6),mv(JUMP_LOW,26,-16),mv(S({}),26,-16)]},
 depth:{d:420,props:box(4,78,28,16),f:[mv(S({}),-32,-16),mv(S({lk:[56,70],lf:[62,84]}),-12,-14),mv(JUMP_LOW,8,0),mv(JUMP_AIR,8,-4),mv(JUMP_LOW,8,0)]},
 splitjump:{d:380,f:[LUNGE_A,lift({...S({le:[44,26],lh:[40,14],re:[56,26],rh:[60,14]})},-14),LUNGE_B,lift({...S({le:[44,26],lh:[40,14],re:[56,26],rh:[60,14]})},-14)]},
 snapdown:{d:520,f:[lift(S({le:[52,12],lh:[53,0],re:[53,12],rh:[54,0]}),-5,['lf','rf']),JUMP_LOW,JUMP_LOW]},
 slide:{d:320,f:[mv(LOWF,-12,0),mv(NARF,0,0),mv(LOWF,12,0),mv(NARF,0,0)]},
 sprint:{d:230,f:[S({n:[56,26],p:[50,54],le:[44,40],lh:[46,52],re:[62,38],rh:[68,28],lk:[62,66],lf:[58,82],rk:[46,74],rf:[40,94]}),S({n:[56,26],p:[50,54],le:[62,38],lh:[68,28],re:[44,40],rh:[46,52],lk:[46,74],lf:[40,94],rk:[62,66],rf:[58,82]})]},
 dribble:{d:240,ball:1,f:[{...DRIB,b:[67,60]},{...DRIB,re:[58,48],rh:[65,62],b:[67,89]}]},
 dribble2:{d:240,ball:2,f:[{...DRIB,lh:[33,54],le:[40,44],b:[67,60],b2:[32,89]},{...DRIB,re:[58,48],rh:[65,62],b:[67,89],le:[40,44],lh:[33,62],b2:[32,60]}]},
 crossover:{d:260,ball:1,f:[{...DRIB,le:[40,46],lh:[36,60],re:[58,46],rh:[64,58],b:[67,63]},{...DRIB,le:[40,46],lh:[38,62],re:[58,46],rh:[62,62],b:[50,89]},{...DRIB,le:[40,46],lh:[35,58],re:[58,46],rh:[62,62],b:[32,63]},{...DRIB,le:[40,46],lh:[38,62],re:[58,46],rh:[62,62],b:[50,89]}]},
 aroundworld:{d:300,ball:1,f:[F({rh:[63,50],re:[60,40],lh:[52,54],b:[66,50]}),F({rh:[54,58],lh:[46,58],b:[50,60]}),F({lh:[37,50],le:[40,40],rh:[48,54],b:[34,50]}),F({rh:[56,46],lh:[44,46],b:[50,44]})]},
 hesi:{d:380,ball:1,f:[{...S({n:[50,26],p:[48,54],re:[56,40],rh:[62,52],le:[46,40],lh:[44,50]}),b:[64,58]},{...S({n:[50,26],p:[48,54],re:[56,42],rh:[62,58],le:[46,40],lh:[44,50]}),b:[64,89]},{...mv(S({n:[62,40],p:[50,62],re:[66,52],rh:[72,66],le:[58,50],lh:[54,58],lk:[64,72],lf:[66,94],rk:[44,76],rf:[34,94]}),6,0),b:[80,89]},{...S({n:[50,26],p:[48,54],re:[56,40],rh:[62,52],le:[46,40],lh:[44,50]}),b:[64,58]}]},
 chestpass:{d:500,ball:1,f:[S({le:[54,40],lh:[60,36],re:[55,41],rh:[61,37],b:[65,36]}),S({le:[66,35],lh:[77,34],re:[67,36],rh:[78,35],b:[96,32]})]},
 overhead:{d:520,ball:1,f:[S({le:[46,12],lh:[42,0],re:[47,12],rh:[43,0],b:[42,-6]}),S({le:[60,12],lh:[72,12],re:[61,13],rh:[73,13],b:[94,14]})]},
 slam:{d:480,ball:1,f:[lift(S({le:[52,12],lh:[54,0],re:[53,12],rh:[55,0],b:[55,-6]}),-4,['lf','rf']),S({n:[66,44],p:[44,58],le:[70,58],lh:[70,74],re:[71,58],rh:[71,74],lk:[56,74],lf:[50,94],rk:[58,75],rf:[53,94],b:[71,88]})]},
 rotthrow:{d:500,ball:1,f:[F({le:[42,42],lh:[33,56],re:[50,44],rh:[37,58],b:[31,59]}),F({le:[56,30],lh:[66,22],re:[60,32],rh:[70,22],b:[90,14]})]},
 balance:{d:1400,f:[F({le:[38,36],lh:[28,40],re:[62,36],rh:[72,40],rk:[58,66],rf:[60,82]}),mv(F({le:[38,36],lh:[28,40],re:[62,36],rh:[72,40],rk:[58,66],rf:[60,82],lf:[43,94]}),2,0)]},
 nordic:{d:1100,f:[{n:[46,34],p:[42,62],le:[52,44],lh:[48,40],re:[53,45],rh:[49,41],lk:[40,90],lf:[20,92],rk:[41,90],rf:[21,92]},{n:[82,66],p:[58,80],le:[84,78],lh:[88,90],re:[85,79],rh:[89,91],lk:[40,90],lf:[20,92],rk:[41,90],rf:[21,92]}]},
 march:{d:450,f:[S({lk:[62,64],lf:[60,80],rh:[55,58]}),S({rk:[62,64],rf:[60,80],rh:[55,58]})]},
 stretch:{d:1400,f:[S({n:[52,38],p:[50,66],lk:[64,74],lf:[66,94],rk:[40,84],rf:[28,94],le:[56,52],lh:[62,68],re:[57,52],rh:[63,68]}),S({n:[55,40],p:[54,69],lk:[66,74],lf:[66,94],rk:[42,86],rf:[28,94],le:[59,54],lh:[64,70],re:[60,54],rh:[65,70]})]}
};
const FIGRULES=[
 [/dead bug/,'deadbug'],[/copenhagen|side plank/,'sideplank'],[/plank/,'plank'],[/push-up|bench press|chest press/,'pushup'],[/nordic/,'nordic'],
 [/pull-up|pulldown/,'pullup'],[/row/,'row'],[/face pull/,'facepull'],[/external rotation/,'extrot'],[/pallof/,'pallof'],[/press/,'press'],
 [/romanian|rdl/,'hinge'],[/deadlift/,'deadlift'],[/split jump/,'splitjump'],[/bulgarian|split squat/,'split'],[/lateral lunge/,'latlunge'],[/step-up/,'stepup'],
 [/calf raise/,'calf'],[/balance/,'balance'],[/stretch/,'stretch'],[/march|hold/,'march'],[/slam/,'slam'],[/rotational|rotation to a wall|medicine ball rotation/,'rotthrow'],
 [/overhead medicine|overhead pass/,'overhead'],[/chest pass/,'chestpass'],[/box drill|slides|mirror|drop step|side-to-side catch/,'slide'],[/depth jump/,'depth'],
 [/onto a low box|box jump/,'boxjump'],[/tuck/,'tuck'],[/pogo/,'pogo'],[/line hops|dot drill/,'linehop'],[/skater|lateral bound|lateral hop/,'lateral'],
 [/one-step approach/,'onelegjump'],[/snap-down/,'snapdown'],[/jump|rebound/,'jump'],[/reaction|tennis ball drop|sprint/,'sprint'],
 [/two balls|two-ball/,'dribble2'],[/around the world/,'aroundworld'],[/hesitation|stop-and-go|retreat|clap|slow and fast/,'hesi'],
 [/crossover|between the legs|behind the back|combo|v-dribble|in-and-out|figure 8|spider/,'crossover'],[/dribble|pound/,'dribble'],[/squat/,'squat']];
const figFor=name=>{const s=String(name).toLowerCase();for(const [r,k] of FIGRULES)if(r.test(s))return k;return'stand'};

function figSVG(key,cls='fig'){
 const d=FIGS[key]||FIGS.stand;
 const L=(k,c)=>`<line class="sg ${c}" data-k="${k}"/>`,B=k=>`<g data-k="${k}"><circle class="ball" r="5"/><path class="seam" d="M-5 0H5M0-5V5M-3.4-3.6Q0 0-3.4 3.6M3.4-3.6Q0 0 3.4 3.6"/></g>`;
 return `<svg class="${cls}" viewBox="-5 -16 110 114" data-fig="${key}" aria-hidden="true">${d.noGround?'':'<line class="gnd" x1="-5" y1="95" x2="105" y2="95"/><ellipse class="shad" data-k="sd" cx="50" cy="95" rx="14" ry="2.6"/>'}${d.props||''}<g class="bk">${L('la1','ua')}${L('la2','fa')}${L('ll1','th')}${L('ll2','sh')}</g>${L('ll1x','th')}${L('t','torso')}${L('rl1','th')}${L('rl2','sh')}${L('ra1','ua')}${L('ra2','fa')}<circle data-k="h" r="7.2"/>${d.ball?B('b'):''}${d.ball===2?B('b2'):''}</svg>`;
}
const RM=matchMedia('(prefers-reduced-motion: reduce)');
const FIGOBS=new IntersectionObserver(es=>es.forEach(e=>e.target._vis=e.isIntersecting));
let FIGLIST=[];
function figsScan(root){
 FIGLIST=FIGLIST.filter(f=>f.el.isConnected);
 root.querySelectorAll('svg[data-fig]').forEach(el=>{if(FIGLIST.some(f=>f.el===el))return;
  const g={el,def:FIGS[el.dataset.fig]||FIGS.stand,parts:{}};el.querySelectorAll('[data-k]').forEach(x=>g.parts[x.dataset.k]=x);
  el._vis=true;FIGOBS.observe(el);FIGLIST.push(g);drawFig(g,0)});
}
function poseAt(def,t){const f=def.f,n=f.length,c=(t/def.d)%n,i=Math.floor(c),u=c-i,e=(1-Math.cos(Math.PI*u))/2,a=f[i],b=f[(i+1)%n],r={};
 for(const k of FK){if(!a[k])continue;const B=b[k]||a[k];r[k]=[a[k][0]+(B[0]-a[k][0])*e,a[k][1]+(B[1]-a[k][1])*e]}return r}
function drawFig(g,t){const q=poseAt(g.def,t),P=g.parts;
 const seg=(k,a,b)=>{const e=P[k];if(!e)return;e.setAttribute('x1',q[a][0].toFixed(1));e.setAttribute('y1',q[a][1].toFixed(1));e.setAttribute('x2',q[b][0].toFixed(1));e.setAttribute('y2',q[b][1].toFixed(1))};
 seg('t','n','p');seg('la1','n','le');seg('la2','le','lh');seg('ra1','n','re');seg('ra2','re','rh');
 seg('ll1','p','lk');seg('ll2','lk','lf');seg('rl1','p','rk');seg('rl2','rk','rf');
 if(P.ll1x){P.ll1x.style.display='none'}
 if(P.sd){const low=Math.max(q.lf[1],q.rf[1],q.p[1]+10),h=Math.max(0,95-low);P.sd.setAttribute('cx',((q.lf[0]+q.rf[0]+q.p[0])/3).toFixed(1));P.sd.setAttribute('rx',Math.max(5,15-h*.3).toFixed(1));P.sd.style.opacity=Math.max(.04,.16-h*.004)}
 const dx=q.n[0]-q.p[0],dy=q.n[1]-q.p[1],L=Math.hypot(dx,dy)||1;P.h.setAttribute('cx',(q.n[0]+dx/L*8.5).toFixed(1));P.h.setAttribute('cy',(q.n[1]+dy/L*8.5).toFixed(1));
 for(const k of ['b','b2'])if(P[k]&&q[k])P[k].setAttribute('transform',`translate(${q[k][0].toFixed(1)} ${q[k][1].toFixed(1)}) rotate(${((t*.25)%360).toFixed(0)})`)
}
(function figLoop(now){if(!RM.matches&&SET.anim)for(const g of FIGLIST)if(g.el.isConnected&&g.el._vis&&!document.hidden)drawFig(g,now);requestAnimationFrame(figLoop)})(0);
