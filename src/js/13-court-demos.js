/* ---------- court demos: a top-down half court that shows the route of a shooting drill ---------- */
const HOOP=[50,9];
const SP={C3L:[9,8],C3R:[91,8],W3L:[17,36],W3R:[83,36],S3L:[31,49],S3R:[69,49],T3:[50,56],FT:[50,37],ELL:[41,35],ELR:[59,35],
 BML:[24,10],BMR:[76,10],WML:[28,27],WMR:[72,27],BLL:[39,15],BLR:[61,15],RL:[44,12],RR:[56,12],HC:[50,73],F1:[43,10],F2:[45,16],F3:[50,17.5],F4:[55,16],F5:[57,10]};
const P_=k=>Array.isArray(k)?k:SP[k];
const along=(a,b,f)=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];
// each script: start spot, then steps [action, target, caption]. Actions with a target move the player.
const CD=[
 [/reverse mikan/,{s:'RL',st:[['layup',0,'Reverse layup, right side'],['go','RR'],['layup',0,'Reverse layup, left side'],['go','RL']]}],
 [/mikan/,{s:[45,13],st:[['layup',0,'Right-hand hook'],['go',[55,13],'Step across'],['layup',0,'Left-hand hook'],['go',[45,13]]]}],
 [/form ladder/,{s:along(HOOP,SP.W3R,.18),st:[['shoot',0,'5 makes close'],['go',along(HOOP,SP.W3R,.4),'Step back'],['shoot',0,'5 more makes'],['go',along(HOOP,SP.W3R,.62),'Step back'],['shoot'],['go',along(HOOP,SP.W3R,.84),'Step back'],['shoot',0,'Up to 20 makes'],['go',along(HOOP,SP.W3R,.18),'Next angle']]}],
 [/one-hand form|form shots/,{s:'F1',st:[['shoot',0,'Form shot, one meter out'],['go','F2'],['shoot'],['go','F3'],['shoot',0,'Next spot after the makes'],['go','F4'],['shoot'],['go','F5'],['shoot'],['go','F1']]}],
 [/sprint baseline/,{s:[22,4],st:[['sprint',[22,92],'Sprint to the far baseline'],['sprint',[22,4],'Sprint back'],['go','FT','Walk to the line'],['shoot',0,'Free throw'],['shoot',0,'Make 2']]}],
 [/burpees, then/,{s:'FT',st:[['burpee',0,'5 burpees'],['shoot',0,'Free throw'],['shoot',0,'Make 2']]}],
 [/free throw/,{s:'FT',st:[['hesi',0,'Your routine: breath, dribbles'],['shoot',0,'Free throw'],['hesi',0,'Same routine'],['shoot']]}],
 [/layups at game speed/,{s:'W3R',st:[['dribble','RR','Drive from the wing'],['layup',0,'Right-hand layup'],['go','W3L','Run to the other wing'],['dribble','RL','Drive'],['layup',0,'Left-hand layup'],['go','W3R']]}],
 [/euro step/,{s:'T3',st:[['dribble',[50,30],'Attack the middle'],['dribble',[57,22],'Step one way'],['dribble',[46,14],'Step the other way'],['layup',0,'Finish'],['go','T3']]}],
 [/floater/,{s:'W3R',st:[['dribble',[55,25],'Drive into the lane'],['shoot',0,'Floater, soft and high'],['go','W3L'],['dribble',[45,25],'Drive'],['shoot',0,'Floater'],['go','W3R']]}],
 [/power layup/,{s:'W3L',st:[['dribble',[44,18],'Drive'],['hesi',0,'Jump stop, two feet'],['layup',0,'Power finish'],['go','W3L']]}],
 [/inside-hand/,{s:'W3R',st:[['dribble',[64,14],'Drive baseline'],['layup',0,'Finish with the inside hand'],['go','W3L'],['dribble',[36,14],'Drive baseline'],['layup',0,'Inside hand'],['go','W3R']]}],
 [/mid-range around/,{s:'BML',st:[['shoot',0,'Baseline'],['go','WML','Next spot'],['shoot',0,'Elbow area'],['go','FT'],['shoot',0,'Free throw line'],['go','WMR'],['shoot',0,'Elbow area'],['go','BMR'],['shoot',0,'Baseline'],['go','BML']]}],
 [/elbow catch/,{s:'ELL',st:[['shoot',0,'Catch and shoot, left elbow'],['go','ELR','Move to the other elbow'],['shoot',0,'Right elbow'],['go','ELL']]}],
 [/one-dribble pull-up/,{s:'W3R',st:[['dribble',[73,28],'One hard dribble'],['shoot',0,'Pull up'],['go','W3L','Other side'],['dribble',[27,28],'One dribble'],['shoot',0,'Pull up'],['go','W3R']]}],
 [/two-dribble pull-up/,{s:'T3',st:[['dribble',[50,46],'Dribble one'],['dribble','FT','Dribble two'],['shoot',0,'Pull up at the line'],['go','T3']]}],
 [/hesitation pull-up/,{s:'T3',st:[['dribble',[57,47],'Attack'],['hesi',0,'Hesi: freeze the defender'],['dribble','ELR','Explode'],['shoot',0,'Pull up'],['go','T3']]}],
 [/curl jumper/,{s:'BLL',cone:[[37,24]],st:[['go',[33,21],'Start under the basket'],['go',[36,29]],['go',[44,30],'Curl tight around the cone'],['go','FT'],['shoot',0,'Catch and shoot'],['go','BLL']]}],
 [/flare three/,{s:'FT',cone:[[63,31]],st:[['go',[58,27],'Step toward the cone'],['go',[70,36],'Fade away from it'],['go','W3R'],['shoot',0,'Catch and shoot the three'],['go','FT']]}],
 [/block to block/,{s:'BLL',st:[['shoot',0,'Left block'],['go','BLR','Quick feet across the lane'],['shoot',0,'Right block'],['go','BLL']]}],
 [/fadeaway/,{s:[61,16],st:[['fake',0,'Turn to the basket'],['carry',[66,10],'Fade back'],['shoot',0,'High release'],['go',[61,16]]]}],
 [/ray allen ladder/,{s:along(HOOP,SP.C3R,.2),st:[['shoot',0,'Make it, then step back'],['go',along(HOOP,SP.C3R,.4)],['shoot',0,'A miss sends you back'],['go',along(HOOP,SP.C3R,.6)],['shoot'],['go',along(HOOP,SP.C3R,.8)],['shoot'],['go','C3R'],['shoot',0,'Line done'],['go',along(HOOP,SP.W3R,.2),'Next line: the wing'],['shoot'],['go',along(HOOP,SP.W3R,.45)],['shoot'],['go',along(HOOP,SP.C3R,.2)]]}],
 [/hornacek/,{s:'C3L',st:[['shoot',0,'One shot per spot'],['sprint','W3L'],['shoot'],['sprint','S3L'],['shoot'],['sprint','T3'],['shoot'],['sprint','S3R'],['shoot'],['sprint','W3R'],['shoot'],['sprint','C3R'],['shoot',0,'Then back the other way'],['sprint','C3L']]}],
 [/7-spot|around the arc|threes around/,{s:'C3L',st:[['shoot',0,'Corner'],['shoot',0,'2 in a row to move on'],['go','W3L'],['shoot',0,'Wing'],['go','S3L'],['shoot',0,'Slot'],['go','T3'],['shoot',0,'Top'],['go','S3R'],['shoot'],['go','W3R'],['shoot'],['go','C3R'],['shoot',0,'Last spot'],['go','C3L']]}],
 [/relocation/,{s:'C3R',st:[['shoot',0,'Shoot'],['sprint','W3R','Relocate fast'],['shoot'],['sprint','T3','Relocate'],['shoot'],['sprint','C3R']]}],
 [/rhythm threes/,{s:'W3R',st:[['shoot',0,'Fast, in rhythm'],['shoot'],['shoot'],['go','S3R','Next spot'],['shoot'],['shoot'],['go','W3R']]}],
 [/random spots/,{s:'W3L',st:[['shoot',0,'Partner calls: left wing'],['go','C3R','Right corner!'],['shoot'],['go','T3','Top!'],['shoot'],['go','S3L','Left slot!'],['shoot'],['go','W3L']]}],
 [/shot fake/,{s:'W3R',st:[['fake',0,'Shot fake, the closeout flies by'],['dribble',[79,46],'One dribble to the side'],['shoot',0,'Three'],['go','W3R']]}],
 [/step-back/,{s:[65,41],st:[['dribble',[62,37],'Attack'],['carry','S3R','Step back behind the line'],['shoot',0,'Three'],['go',[65,41]]]}],
 [/star drill/,{s:'C3L',st:[['shoot',0,'Corner'],['sprint',[9,92],'Full-court sprint'],['sprint','BML','And back'],['shoot',0,'Baseline'],['sprint',[24,92],'Sprint'],['sprint','W3L','And back'],['shoot',0,'Wing'],['go','C3L']]}],
 [/transition three|half court/,{s:'HC',st:[['sprint','W3L','Sprint from half court'],['shoot',0,'Stop on balance, three'],['go','HC']]}],
 [/after a full-court sprint|one-minute threes right/,{s:[83,4],st:[['sprint',[83,92],'Full-court sprint'],['sprint','W3R','And back'],['shoot',0,'Three, tired'],['shoot']]}],
 [/defensive slides, then/,{s:[30,40],st:[['slide',[70,40],'Defensive slides'],['slide',[30,40],'Slide back'],['go','W3L'],['shoot',0,'Make a three']]}],
 [/pull-up game|pull-ups from anywhere/,{s:'T3',st:[['dribble','ELL','Attack'],['shoot',0,'Pull up'],['go','W3R'],['dribble','WMR','Attack'],['shoot',0,'Pull up'],['go','T3']]}]];
const courtFor=name=>{const s=String(name).toLowerCase();for(const [r,d] of CD)if(r.test(s))return d;return null};
const SPEED={go:.05,sprint:.085,dribble:.04,carry:.05,slide:.028};
const HOLD={shoot:1100,layup:850,fake:550,hesi:650,burpee:1100};
function courtPlan(d){if(d._plan)return d._plan;
 let pos=P_(d.s),t=0;const seg=[],route=[pos],shots=[],lines=[];
 const st0=P_(d.s);d.st.forEach(([a,to,cap],j)=>{
  if(SPEED[a]){const q=P_(to),ms=Math.max(300,Math.hypot(q[0]-pos[0],q[1]-pos[1])/SPEED[a]),back=j===d.st.length-1&&q[0]===st0[0]&&q[1]===st0[1];seg.push({a,t0:t,t1:t+ms,from:pos,to:q,cap:cap||(back?'Back to the start':'')});if(!back)lines.push({a,from:pos,to:q});t+=ms;pos=q;if(!back)route.push(q)}
  else{seg.push({a,t0:t,t1:t+HOLD[a],from:pos,to:pos,cap});t+=HOLD[a];if(a==='shoot'||a==='layup')shots.push(pos)}
 });
 seg.push({a:'wait',t0:t,t1:t+500,from:pos,to:pos});t+=500;
 return d._plan={seg,total:t,route,shots,lines}}
function courtSVG(d,cls){const pl=courtPlan(d);
 const shotDots=[...new Map(pl.shots.map(p=>[p.join(),p])).values()];
 return `<svg class="${cls||'court'}" viewBox="0 0 100 82" data-court="${CD.findIndex(x=>x[1]===d)}" aria-hidden="true">
 <rect x="0" y="0" width="100" height="82" class="cfl"/>
 <g class="cln"><rect x="2" y="3" width="96" height="73"/><rect x="40" y="3" width="20" height="34" class="cpaint"/><circle cx="50" cy="37" r="8"/>
 <path d="M7 3V18.3A44 44 0 0 0 93 18.3V3"/><path d="M42 76A8 8 0 0 1 58 76"/><line x1="44" y1="6" x2="56" y2="6"/></g>
 <circle cx="50" cy="9" r="2.3" class="crim"/><circle cx="50" cy="9" r="2.3" class="cswish" data-k="sw"/>
 ${pl.lines.map(l=>`<line class="cr cr-${l.a}" x1="${l.from[0]}" y1="${Math.min(80,l.from[1])}" x2="${l.to[0]}" y2="${Math.min(80,l.to[1])}"/>`).join('')}
 ${shotDots.map(p=>`<circle class="cspot" cx="${p[0]}" cy="${p[1]}" r="1.6"/>`).join('')}
 ${(d.cone||[]).map(([x,y])=>`<path class="ccone" d="M${x-2} ${y+2}L${x} ${y-2.6}L${x+2} ${y+2}Z"/>`).join('')}
 <g data-k="pl"><circle r="3.4" class="cpl"/><text class="cyou" y="1.3">You</text></g>
 <circle r="1.8" class="cball" data-k="b"/>
 <rect x="0" y="76" width="100" height="6" class="ccapbg"/><text x="50" y="80.4" class="ccap" data-k="cap"></text></svg>`}
let COURTS=[];
function courtsScan(root){COURTS=COURTS.filter(c=>c.el.isConnected);
 root.querySelectorAll('svg[data-court]').forEach(el=>{if(COURTS.some(c=>c.el===el))return;const d=CD[+el.dataset.court]?.[1];if(!d)return;
  const c={el,d,parts:{}};el.querySelectorAll('[data-k]').forEach(x=>c.parts[x.dataset.k]=x);el._vis=true;FIGOBS.observe(el);COURTS.push(c);drawCDemo(c,1800)})}
function drawCDemo(c,now){const pl=courtPlan(c.d),t=now%pl.total,s=pl.seg.find(x=>t>=x.t0&&t<x.t1)||pl.seg.at(-1),P=c.parts;
 const u=Math.min(1,(t-s.t0)/(s.t1-s.t0)),e=(1-Math.cos(Math.PI*u))/2;
 let p=[s.from[0]+(s.to[0]-s.from[0])*e,s.from[1]+(s.to[1]-s.from[1])*e];
 if(s.a==='burpee')p=[p[0],p[1]+Math.sin(u*Math.PI*4)*.8];
 const vis=[Math.min(97,Math.max(3,p[0])),Math.min(74,p[1])];
 P.pl.setAttribute('transform',`translate(${vis[0].toFixed(2)} ${vis[1].toFixed(2)})`);P.pl.style.opacity=p[1]>74?.35:1;
 let b=null,r=1.8;
 if(s.a==='shoot'||s.a==='layup'){const f=s.a==='layup'?.55:.65;
  if(u<f){const v=u/f;b=[p[0]+(HOOP[0]-p[0])*v,p[1]+(HOOP[1]-p[1])*v];r=1.8+(s.a==='layup'?.6:1.4)*Math.sin(Math.PI*v)}else{b=[HOOP[0],HOOP[1]+(u-f)*14];r=1.6}
  P.sw.style.opacity=u>f?Math.max(0,1-(u-f)*3):0}
 else{P.sw.style.opacity=0;
  if(['dribble','carry','fake','hesi'].includes(s.a)){const bounce=s.a==='dribble'||s.a==='hesi'?Math.abs(Math.sin(t/120)):0;b=[vis[0]+3.2,vis[1]+1.5];r=1.8-bounce*.5;if(s.a==='fake')r=1.8+Math.sin(u*Math.PI)*.9}}
 if(b){P.b.style.display='';P.b.setAttribute('cx',b[0].toFixed(2));P.b.setAttribute('cy',b[1].toFixed(2));P.b.setAttribute('r',r.toFixed(2))}else P.b.style.display='none';
 const cap=s.cap||({shoot:'Shoot',layup:'Layup',go:'Move',sprint:'Sprint',dribble:'Dribble',slide:'Slide',carry:'Move with the ball',wait:''}[s.a]||'');
 if(P.cap.textContent!==cap)P.cap.textContent=cap}
(function courtLoop(now){if(!RM.matches&&SET.anim)for(const c of COURTS)if(c.el.isConnected&&c.el._vis&&!document.hidden)drawCDemo(c,now);requestAnimationFrame(courtLoop)})(0);


/* extra figure templates for the home versions */
