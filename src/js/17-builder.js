/* ---------- workout builder: questions, then a workout that fits the time ---------- */
const WQ={
 type:{q:'What do you want to work on?',o:[['shooting','Shooting'],['handling','Ball handling'],['gym','Gym']]},
 place:{q:'Do you have a gym to go to, or will you train at home?',o:[['gym','I have a gym'],['home','At home']]},
 body:{q:'Which part of your body do you want to work on?',o:[['upper','Upper body'],['lower','Lower body'],['core','Core'],['full','Full body']]},
 space:{q:'Do you have a court to train on, or a tight space where you can only dribble in place?',o:[['court','I have a court'],['tight','Tight space, in place only']]},
 focus:{q:'Which shot do you want to focus on today?',o:[['form','My form'],['mid','Mid-range'],['finish','Finishing at the rim'],['three','Threes'],['all','All of it']]},
 balls:{q:'Do you have one ball or two?',o:[['2','Two balls'],['1','One ball']]},
 tennis:{q:'Do you have a tennis ball?',o:[['yes','Yes'],['no','No']]},
 reb:{q:'Do you have someone to rebound for you?',o:[['yes','Yes, I have a rebounder'],['no','No, I rebound myself']]},
 level:{q:'How hard do you want the workout to be?',o:[['high','High intensity'],['medium','Medium intensity'],['low','Low intensity']]},
 time:{q:'How much time do you have?',o:[['20','20 min'],['30','30 min'],['45','45 min'],['60','1 hour'],['90','1.5 hours'],['120','2 hours'],['150','2.5 hours'],['180','3 hours']]}};
const WFLOW={gym:['type','place','body','level','time'],handling:['type','space','balls','tennis','level','time'],shooting:['type','focus','reb','time']};
let wiz={a:{},i:0};
const wflow=()=>WFLOW[wiz.a.type]||['type'];
const RX={
 boom:/jump|bound|hop|plyo|depth|tuck|explosive|throw|slam|sprint|skater|broad|pogo|clap|med ball|medicine ball/i,
 core:/plank|dead ?bug|bird ?dog|pallof|carry|twist|rollout|hollow|crawl|chop|leg raise|v-up|crunch|anti-rotation|dragon|copenhagen/i,
 upper:/press|push-up|push up|row|pull|chin|raise|fly|curl|y-t-w|snow angel|face pull|external rotation|dip|swimmer|bench|landmine/i,
 move:/burst|explode|first step|retreat|stop-and-go|walk|meters|attack|cut/i};
function srcEx(pids,home){const out=[];
 for(const pid of pids){const p=PROGRAMS.find(x=>x.id===pid);if(!p)continue;
  p.groups.forEach((g,gi)=>g.ex.forEach((e0,i)=>{const id=exId(pid,gi,i),h=home&&HOMEX[id];
   out.push({n:h?.n||pick(e0.n),d:(h&&h.d)||pick(e0.d),w:(h&&h.w)||e0.w||'',g:g.g.replace(/^\d+\.\s*/,''),pid})}))}
 return out}
const uniq=a=>{const seen=new Set();return a.filter(x=>{const k=x.n.toLowerCase();if(seen.has(k))return false;seen.add(k);return true})};
// split "3 × 8 per leg" into sets and what one set is
const splitDose=d=>{const m=String(d).match(/^(\d+)\s*×\s*(.+)$/);return m?{s:+m[1],x:m[2]}:{s:0,x:String(d)}};
function workSecs(x,name){const two=PARTS[name]?.length||(/per (side|leg|arm|hand)|each way|of each/.test(x)?2:1);
 const m=x.match(/(\d+)(?:\s*to\s*(\d+))?\s*seconds/);if(m)return +(m[2]||m[1])*two;
 const n=Math.max(...(x.match(/\d+/g)||['8']).map(Number));return Math.min(70,Math.max(20,n*3.5))*two}
// fill the time: add exercises, then more sets, then extra rounds
function fillTime(T,fixedA,pool,fixedB){
 const t=x=>x.sets*(x.work+x.rest);
 let used=[...fixedA,...fixedB].reduce((a,x)=>a+t(x),0);const main=[];
 for(const x of pool){const y={...x};if(used+t(y)<=T){main.push(y);used+=t(y)}}
 for(let grew=true;grew;){grew=false;for(const x of main)if(x.adj&&x.sets<x.max&&used+x.work+x.rest<=T){x.sets++;used+=x.work+x.rest;grew=true}}
 const rounds=[main];
 while(rounds.length<12&&main.length&&main.length>=pool.length){const r=[];for(const x of pool){const y={...x};if(used+t(y)<=T){r.push(y);used+=t(y)}}if(!r.length)break;rounds.push(r)}
 return{rounds,used}}
function toGroups(fixedA,rounds,fixedB,fixedLabelA,fixedLabelB){
 const groups=[];let k=1;const push=(lab,x)=>{const last=groups.at(-1);if(last&&last.g.replace(/^\d+\.\s*/,'')===lab)last.ex.push(x);else groups.push({g:`${k++}. ${lab}`,ex:[x]})};
 const ex=x=>({n:x.n,d:x.s0===false?x.x:`${x.sets} × ${x.x}`,w:x.w,r:x.rest+' seconds'});
 fixedA.forEach(x=>push(fixedLabelA,ex(x)));
 rounds.forEach((r,ri)=>r.forEach(x=>push((rounds.length>1?`Round ${ri+1} · `:'')+x.g,ex(x))));
 fixedB.forEach(x=>push(fixedLabelB,ex(x)));
 return groups}
const mk=(x,sets,rest,max,lab)=>{const sd=splitDose(x.d);return{...x,x:sd.x,s0:sd.s?undefined:false,sets:sd.s?sets:1,adj:!!sd.s,max,rest,work:workSecs(sd.x,x.n),g:lab||x.g}};

function buildGym(a,T){
 const home=a.place==='home',L=a.level,sets={low:2,medium:3,high:4}[L],max=sets+1;
 const rest={low:60,medium:75,high:90}[L];
 const P={upper:[['upper'],['strA','strB','full','plyo','core']],lower:[['legs','lplyo'],['lmix','plyo','plyos','strA','strB','full']],
  core:[['core'],['full','strA','strB','upper','legs']],full:[['full','strA','strB'],['plyo','core','upper','legs']]}[a.body];
 const fits=x=>a.body==='upper'?RX.upper.test(x.n)||(RX.core.test(x.n)&&x.pid==='core'):a.body==='core'?RX.core.test(x.n)||x.pid==='core':a.body==='lower'?!RX.upper.test(x.n)&&!RX.core.test(x.n):true;
 let pool=uniq([...srcEx(P[0],home),...srcEx(P[1],home).filter(fits)]).filter(fits);
 if(L==='low')pool=pool.filter(x=>!RX.boom.test(x.n));
 const lab=x=>RX.boom.test(x.n)?'Power':RX.core.test(x.n)?'Core':'Strength';
 pool=pool.map(x=>mk(x,sets,RX.boom.test(x.n)?60:RX.core.test(x.n)?30:rest,max,lab(x)));
 const by=g=>pool.filter(x=>x.g===g),pq={low:0,medium:2,high:3}[L],cq=a.body==='core'?99:2;
 pool=a.body==='core'?[...by('Power').slice(0,Math.min(pq,1)),...by('Core'),...by('Strength').slice(0,3)]:[...by('Power').slice(0,pq),...by('Strength'),...by('Core').slice(0,cq)];
 const {rounds,used}=fillTime(T,[],pool,[]);
 const BODY={upper:'Upper body',lower:'Lower body',core:'Core',full:'Full body'}[a.body];
 const INT={high:`High intensity: ${sets} sets, ${home?'the hardest version you can do with good form':'a heavy weight you can still lift with good form'}, stop 1 or 2 reps before failure.`,
  medium:`Medium intensity: ${sets} sets, ${home?'slow and controlled':'a solid weight'}, leave about 3 reps in the tank.`,
  low:`Low intensity: ${sets} sets, ${home?'smooth and easy':'a light to moderate weight'}, no jumps, every rep controlled.`}[L];
 return{n:`${BODY} · ${home?'home':'gym'}`,t:`${BODY}, ${L} intensity, ${home?'at home':'in the gym'}`,cat:'gym',used,
  intro:`${INT} Power moves come first, while you are fresh, then strength, then core.${rounds.length>1?' The rounds repeat the same exercises, so you fill the time without new setups.':''}`,
  groups:toGroups([],rounds,[],'','')}}

function buildHandling(a,T){
 const L=a.level,sets={low:2,medium:3,high:3}[L],rest={low:30,medium:20,high:10}[L];
 const pids=a.space==='court'?['bhfull','bhspeed','bhcontrol','bhpace','bhtwo']:['bhstill','bhspeed','bhcontrol','bhtwo'];
 let pool=uniq(srcEx(pids,false)).filter(x=>!/around the world/i.test(x.n)&&!/warm-up/i.test(x.g));
 if(a.space==='tight')pool=pool.filter(x=>!RX.move.test(x.n));
 if(a.balls==='1')pool=pool.filter(x=>!/two balls|two-ball|one high, one low/i.test(x.n));
 if(a.tennis==='no')pool=pool.filter(x=>!/tennis/i.test(x.n));
 const warm={n:'Around the world: head, waist and legs',d:'2 × 30 seconds',w:'Wakes up the fingertips.'};
 const W=[mk(warm,2,15,2)];W[0].adj=false;
 pool=pool.map(x=>mk(x,sets,rest,sets+1));
 const {rounds,used}=fillTime(T,W,pool,[]);
 const INT={high:'High intensity: 3 sets, only 10 seconds of rest, as fast as you can without losing the ball.',medium:'Medium intensity: 3 sets with 20 seconds of rest. Fast, but in control.',low:'Low intensity: 2 sets with 30 seconds of rest. Clean, low dribbles.'}[L];
 return{n:`Ball handling · ${a.space==='court'?'court':'in place'}`,t:`Ball handling, ${L} intensity, ${a.space==='court'?'on a court':'in a tight space'}`,cat:'handling',used,
  intro:`${INT} One warm-up drill, then the workout.${a.space==='tight'?' Every drill is done in place.':''}${a.balls==='2'?' Two-ball drills are included.':''}${a.tennis==='yes'?' Keep the tennis ball close for the toss drills.':''}${rounds.length>1?' The rounds repeat the drills to fill your time.':''}`,
  groups:toGroups(W,rounds,[],'Warm-up','')}}

const SHX=[
 ['form','One-hand form shots from 5 spots, one meter from the rim','8 makes','Guide hand off. Only clean-form makes count.',.85],
 ['form','Form shots with the guide hand, same 5 spots','5 makes','Guide hand on the side of the ball, it never pushes.',.85],
 ['form','Form ladder: 5 makes close, one big step back, 5 more, up to 20 makes','20 makes','One angle per set, same form at every distance.',.7],
 ['form','Free throws with the same routine every time','8 makes','Same breath, same dribbles, same target.',.75],
 ['finish','Mikan drill: alternating hook layups under the rim','20 makes','Soft touch with both hands and quick feet.',.85],
 ['finish','Reverse Mikan: reverse layups on both sides of the rim','16 makes','Use the rim to protect the ball.',.75],
 ['finish','Layups at game speed from the wing','5 makes per side','Right hand on the right, left hand on the left.',.8],
 ['finish','Euro step finish','4 makes per side','Step one way, finish the other way.',.7],
 ['finish','Floaters from the middle of the lane','8 makes','Soft and high, over the shot blocker.',.55],
 ['finish','Power layup: jump stop, finish strong off two feet','8 makes','Finish through contact.',.75],
 ['finish','Inside-hand finish: the hand farther from the defender','4 makes per side','Finish around the shot blocker.',.65],
 ['mid','Mid-range around the world: both baselines, both elbows and the free throw line','10 makes','Every mid-range spot on the shot chart.',.5],
 ['mid','Elbow catch and shoot, both elbows','5 makes per side','Feet ready before the catch.',.5],
 ['mid','One-dribble pull-up jumper from the wing','3 makes per side','Quick stop and rise.',.45],
 ['mid','Two-dribble pull-up at the free throw line','3 makes per side','Attacking the middle, the most common pull-up.',.45],
 ['mid','Hesitation pull-up, Kevin Durant style','3 makes per side','Freeze the defender, then rise.',.45],
 ['mid','Curl jumper: run around a chair or cone, catch and shoot','3 makes per side','Shooting off a curl screen.',.45],
 ['mid','Block to block: shots just outside the lane, both sides','10 makes','Short jumpers, quick feet.',.6],
 ['mid','Baseline fadeaway from the block','3 makes per side','Turn, fade, high release.',.4],
 ['three','Ray Allen ladder: 5 lines (both corners, both wings, middle), climb from the rim to the three-point line','30 makes','Each step up a line is one make. A miss sends you back to the start of that line.',.6],
 ['three','7-spot threes: corner, wing, slot, top, slot, wing, corner. Make 2 in a row to move to the next spot','14 makes','Goal: under 25 shots.',.4],
 ['three','Rhythm threes: shoot fast, in rhythm, count your shots','8 makes','Goal: 8 makes in under 15 shots.',.4],
 ['three','Random spots: a partner calls the spot after every shot','6 makes','You never know where the next shot comes from.',.4],
 ['three','Shot fake, one dribble, three','3 makes per side','The fake gets the closeout to fly by.',.35],
 ['three','Step-back three','3 makes per side','Push off the front foot to create space.',.33],
 ['three','Flare three: step away from the cone, catch and shoot','3 makes per side','Fading to the open spot.',.37],
 ['three','Star drill: shots from the corner, baseline and wing, with a full-court sprint between shots','8 makes','Curry\'s goal: 8 makes in 10 shots.',.4],
 ['three','Transition three: sprint from half court, stop and shoot from the wing','5 makes','Shooting with game breathing.',.35]];
function buildShooting(a,T){
 const reb=a.reb==='yes',shotSecs=reb?4.5:8,rest=30;
 const one=(r,sets)=>{const per=/per side/.test(r[2])?2:1,m=+r[2].match(/\d+/)[0];
  return{n:r[1],x:r[2],w:r[3],g:{form:'Form',finish:'Finishing',mid:'Mid-range',three:'Threes'}[r[0]],sets,adj:true,max:sets+2,rest,work:Math.round(m*per/r[4]*shotSecs),makes:m*per}};
 const cats=a.focus==='all'?['finish','mid','three']:[a.focus];
 let pool=[];
 if(a.focus==='all'){const L=cats.map(c=>SHX.filter(r=>r[0]===c));for(let i=0;L.some(l=>l[i]);i++)L.forEach(l=>{if(l[i])pool.push(l[i])})}
 else pool=SHX.filter(r=>r[0]===a.focus);
 if(!reb)pool=pool.filter(r=>!/partner/i.test(r[1]+r[3]));
 pool=pool.map(r=>one(r,2));
 const W=a.focus==='form'?[]:[{...one(SHX[0],2),x:'4 makes',work:Math.round(4/.85*shotSecs),makes:4,adj:false}];
 const F=T>=30*60?[{n:'Free throws',x:'10 makes',w:'Finish with free throws, like the end of a game.',g:'Free throws',sets:2,adj:false,max:2,rest,work:Math.round(10/.75*shotSecs),makes:10}]:[];
 const {rounds,used}=fillTime(T,W,pool,F);const CO={Finishing:0,'Mid-range':1,Threes:2,Form:3};rounds.forEach(r=>r.sort((p,q)=>CO[p.g]-CO[q.g]));
 const shots=[...W,...rounds.flat(),...F].reduce((s,x)=>s+x.sets*x.makes,0);
 const FOC={form:'your form',mid:'the mid-range',finish:'finishing at the rim',three:'threes',all:'every kind of shot'}[a.focus];
 return{n:`Shooting · ${{form:'form',mid:'mid-range',finish:'finishing',three:'threes',all:'everything'}[a.focus]}`,t:`A shooting workout that focuses on ${FOC}`,cat:'shooting',used,shots,
  intro:`Every set is counted in makes, not time. ${reb?'Your rebounder passes you every ball, so you catch ready to shoot and get more makes in less time.':'With no rebounder, chase every ball and toss it out with backspin (a spin-out), so you catch on the move like in a game.'} ${W.length?'Start with a few form shots close to the rim, then':'Start right at the rim and'} shoot at game speed.${F.length?' Finish with free throws.':''}${rounds.length>1?' The rounds repeat the drills to fill your time.':''}`,
  groups:toGroups(W,rounds,F,'Warm-up','Free throws')}}

function buildWorkout(a){
 const T=+a.time*60,b=a.type==='gym'?buildGym(a,T):a.type==='handling'?buildHandling(a,T):buildShooting(a,T);
 const mins=Math.max(5,Math.round(b.used/60/5)*5);
 const p={id:'custom',n:b.n,t:b.t,cat:b.cat,kicker:'Built for you',time:`${mins} min`,freq:`About ${mins} minutes · you asked for ${WQ.time.o.find(o=>o[0]===a.time)[1]}`,
  intro:b.intro,groups:b.groups,shots:b.shots,ask:a};
setCustom(p);
 p.updated=Date.now();try{localStorage.setItem(CWK(),JSON.stringify(p))}catch(e){}
 if(db&&col)db.doc(cloudPath()+'/meta/custom').set({p:JSON.stringify(p),updated:p.updated}).catch(()=>{});
 const td=wlog[today()];if(td&&td.custom){delete td.custom;if(!Object.keys(td).length)delete wlog[today()];wpersist(today())}
 return p}

function drawBuild(){
 const flow=wflow(),key=flow[wiz.i],Q=WQ[key];
 const last=PROGRAMS.find(x=>x.id==='custom');
 $('menu').innerHTML=`<div class="wiz"><div class="wizdots">${(wiz.a.type?flow:[0,0,0,0,0]).map((_,j)=>`<i class="${j<wiz.i?'on':j===wiz.i?'cur':''}"></i>`).join('')}${wiz.a.type?'':'<span></span>'}</div>
  <div class="wizstep">${wiz.a.type?`Question ${wiz.i+1} of ${flow.length}`:'A few quick questions, then your workout'}</div><h2>${Q.q}</h2>
  <div class="wizopts${Q.o.length>4?' many':''}">${Q.o.map(([v,l])=>{const c=key==='type'&&CATS.find(x=>x[0]===v);return `<button data-wk="${key}" data-wv="${v}" aria-pressed="${wiz.a[key]===v}"${c?' class="wico"':''}>${c?`<svg viewBox="0 0 24 24" aria-hidden="true">${c[3]}</svg><span><b>${l}</b><small>${c[2]}</small></span>`:l}</button>`}).join('')}</div>
  ${wiz.i>0?'<button class="wizback" data-wiz="back">← Back</button>':''}</div>
  ${last?`<a class="tile wizlast" href="#w-custom" style="--c:var(--accent)"><b>Your last built workout</b><span>${last.n} · ${last.time}${last.shots?` · ${last.shots} makes`:''}</span></a>`:''}`;
}
let wizTap=null; // the last tap on a question: the second tap of a double tap must not answer the next one
document.addEventListener('click',e=>{
 const o=e.target.closest('[data-wk]');
 if(e.target.closest('[data-wk],[data-wiz]')){const l=wizTap;if(l&&e.timeStamp-l.t<350&&Math.hypot(e.clientX-l.x,e.clientY-l.y)<30)return;wizTap={t:e.timeStamp,x:e.clientX,y:e.clientY}}
 if(o){const k=o.dataset.wk;wiz.a[k]=o.dataset.wv;if(k==='type')wiz.a={type:o.dataset.wv};wiz.i++;
  if(wiz.i>=wflow().length){buildWorkout(wiz.a);wiz={a:{},i:0};location.hash='#w-custom';return}
  drawBuild();scrollTo(0,0);return}
 const b=e.target.closest('[data-wiz]');if(b&&b.dataset.wiz==='back'){wiz.i=Math.max(0,wiz.i-1);drawBuild()}
});


