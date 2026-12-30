/* ---------- guided timer: runs through the program from the chosen exercise ---------- */
const SIDES={'per hand':['Right hand','Left hand'],'per side':['Right side','Left side'],'per leg':['Right leg','Left leg'],'per arm':['Right arm','Left arm'],'of each':['First drill','Second drill']};
// drills that hold several drills or stretches: one timed part for each. By name, so built workouts get them too
const PARTS={'Weak-hand pound, in-and-out and V-dribble series':['Pound','In-and-out','V-dribble'],'Two balls at the same time, then alternating':['Same time','Alternating'],
 'Static stretches for the hips and calves':['Right hip','Left hip','Right calf','Left calf']};
const PREST={rcpost:10,rcflow:10,rcgame:10,rcankle:15,shform:20,shspot:30,shdribble:30,shmove:45,shfatigue:20,shfull:30,shtest:45,lplyo:35,lmix:80,plyos:35,plyo:65,strA:80,strB:80,legs:80,upper:80,full:80,core:20,bhpace:30};
const secsOf=t=>{const m=String(t||'').match(/(\d+)(?:\s*to\s*(\d+))?\s*seconds/);return m?+(m[2]||m[1]):0};
const restOf=(p,e)=>Math.max(5,Math.round((secsOf(e.r)||PREST[p.id]||20)*(SET.rest||1)/5)*5);
const sideOf=t=>Object.keys(SIDES).find(k=>t.trim().startsWith(k));
// steps for one exercise. work = timed, reps = tap Done when finished
// each set as its own list of steps (a set can hold a right side, a switch and a left side)
function exSets(p,e,id){
 const d=pick(e.d),name=pick(e.n),rest=restOf(p,e),sets=[];
 let m=d.match(/^(?:(\d+)\s*×\s*)?(\d+)(?:\s*to\s*(\d+))?\s*seconds(.*)$/);
 if(m){const n=+(m[1]||1),work=+(m[3]||m[2]),parts=PARTS[name]||SIDES[sideOf(m[4])];
  for(let i=1;i<=n;i++){const lab=n>1?`Set ${i} of ${n}`:'One set';
   sets.push(parts?parts.flatMap((x,j)=>[...(j?[{k:'switch',sec:5,l:`Next: ${x}`}]:[]),{k:'work',sec:work,l:`${lab} · ${x}`}]):[{k:'work',sec:work,l:lab}])}
 }else{
  m=d.match(/^(\d+)\s*×\s*(.+)$/);
  const n=m?+m[1]:1,raw=m?m[2]:d,what=/^\d+(\s*to\s*\d+)?$/.test(raw.trim())?raw.trim()+' reps':raw;
  for(let i=1;i<=n;i++)sets.push([{k:'reps',reps:what,l:n>1?`Set ${i} of ${n}`:'One set'}]);
 }
 sets.flat().forEach(x=>{x.id=id;x.name=name});sets[sets.length-1].at(-1).last=true;
 return{sets,rest,name};
}
function exSteps(p,e,id){const x=exSets(p,e,id),out=[];
 x.sets.forEach((c,i)=>{out.push(...c);if(i<x.sets.length-1)out.push({k:'rest',sec:x.rest,l:`Next: set ${i+2} of ${x.sets.length}`,id,name:x.name})});
 return{steps:out,rest:x.rest};
}
// a pair: one set of A, then straight into one set of B, then rest
function pairSteps(p,A,B){const a=exSets(p,A.e,A.id),b=exSets(p,B.e,B.id),n=Math.max(a.sets.length,b.sets.length),out=[];
 for(let i=0;i<n;i++){
  if(a.sets[i])out.push(...a.sets[i]);
  if(b.sets[i]){out.push({k:'switch',sec:10,l:'Straight into',id:B.id,name:b.name});out.push(...b.sets[i])}
  if(i<n-1)out.push({k:'rest',sec:a.rest,l:`Next: round ${i+2} of ${n}`,id:A.id,name:a.name});
 }
 return{steps:out,rest:a.rest};
}
function planFrom(pid,fromId){
 const p=PROGRAMS.find(x=>x.id===pid),units=[];
 // stages: 1 = every group is a workout of its own for other weeks, so the timer stays in the group it started in
 const only=p.stages?+fromId.split('.')[1]:null;
 p.groups.forEach((g,gi)=>{if(only!==null&&gi!==only)return;const items=g.ex.map((e,i)=>{const id=exId(p.id,gi,i);return{e:eff(p.id,id,e),id}});
  if(g.pair)for(let i=0;i<items.length;i+=2)units.push(items.slice(i,i+2));else items.forEach(x=>units.push([x]))});
 let k=units.findIndex(u=>u.some(x=>x.id===fromId));if(k<0)k=0;
 const build=u=>u.length===2?pairSteps(p,u[0],u[1]):exSteps(p,u[0].e,u[0].id);
 const steps=[{k:'ready',sec:SET.ready||5,l:'Starting soon',id:units[k][0].id,name:pick(units[k][0].e.n)},...build(units[k]).steps];
 for(let j=k+1;j<units.length;j++){const x=build(units[j]);
  steps.push({k:'rest',sec:x.rest,l:'Up next',id:units[j][0].id,name:pick(units[j][0].e.n)},...x.steps)}
 return steps;
}
const PLAY='<svg viewBox="0 0 10 12" aria-hidden="true"><path d="M0 0l10 6-10 6z"/></svg>';
function timerBtn(p,e,id){const timed=/seconds/.test(pick(e.d));
 return `<div class="acts"><button type="button" class="tbtn" data-timer="${id}" aria-label="Start the guided timer from this exercise">${PLAY}${timed?'Start timer':'Start from here'}</button></div>`}

let T=null,actx=null,tick=null,wake=null;
// keeps the screen on while the timer runs. The phone drops this when the app is in the background, so it is asked for again on return
function tAwake(){try{if(!wake)navigator.wakeLock?.request('screen').then(w=>{if(!T||wake)return w.release();wake=w;w.addEventListener('release',()=>{if(wake===w)wake=null})}).catch(()=>{})}catch(e){}}
const fmt=x=>{x=Math.max(0,Math.ceil(x));return Math.floor(x/60)+':'+String(x%60).padStart(2,'0')};
try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch(e){}
function audio(){try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();actx.resume?.()}catch(e){}return actx}
function tone(f,at,dur,vol){if(!SET.sound)return;const a=audio();if(!a)return;try{const o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.value=f;o.connect(g);g.connect(a.destination);const t=a.currentTime+at;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.start(t);o.stop(t+dur+.05)}catch(e){}}
function chime(){tone(1318.5,0,.6,.3);tone(1975.5,.12,.8,.22)}     // small bell at the end of every countdown
function finale(){tone(1046.5,0,.5,.3);tone(1318.5,.15,.5,.3);tone(1568,.3,.9,.3)}
function tickSound(){tone(880,0,.08,.12)}
function buzz(ms){try{navigator.vibrate?.(ms)}catch(e){}}
function tickEx(pid,id){const d=today(),day=wlog[d]||(wlog[d]={}),list=new Set(day[pid]||[]);if(list.has(id))return;list.add(id);day[pid]=[...list];wpersist(d);if(prog===pid&&!$('v-workouts').hidden){const y=scrollY;drawProg();drawSide();scrollTo(0,y)}}
function startTimer(id){
 audio();
 const pid=id.split('.')[0];
 T={pid,steps:planFrom(pid,id),i:0,end:0,left:0,paused:false,done:false};
 $('tbar').hidden=false;document.body.classList.add('timing');
 tAwake();
 runStep();clearInterval(tick);tick=setInterval(frame,200);
}
function runStep(){const st=T.steps[T.i];T.last=null;T.paused=false;
 $('tname').textContent=st.name;$('tphase').textContent=st.l;
 {const cd=courtFor(st.name),fk=cd?'court:'+st.name:figFor(st.name);if($('tfigbox').dataset.k!==fk){$('tfigbox').dataset.k=fk;$('tfigbox').innerHTML=cd?courtSVG(cd,'court tcourt'):figSVG(fk,'fig tfig');figsScan($('tfigbox'));courtsScan($('tfigbox'))}}
 $('tword').textContent={work:'Work',reps:'Work',rest:'Rest',switch:st.l==='Straight into'?'Go':'Switch',ready:'Get ready'}[st.k];
 $('tbar').className=st.k==='reps'?'work reps':st.k;
 if(st.k==='reps'){$('tphase').textContent=st.l+' · tap Done when you finish';$('ttime').textContent=st.reps;$('tfill').style.width='0';$('tpause').textContent='Done'}
 else{$('tpause').textContent='Pause';T.end=performance.now()+st.sec*1000;T.left=st.sec;frame()}
}
function frame(){if(!T||T.paused||T.done)return;const st=T.steps[T.i];if(st.k==='reps')return;
 const left=(T.end-performance.now())/1000;
 $('ttime').textContent=fmt(left);$('tfill').style.width=Math.min(100,(1-left/st.sec)*100)+'%';
 const whole=Math.ceil(left);if(whole<=3&&whole>0&&T.last!==whole){T.last=whole;tickSound()}
 if(left<=0){chime();buzz(250);nextStep()}}
function nextStep(){const st=T.steps[T.i];
 if(st.last)tickEx(T.pid,st.id);
 T.i++;
 if(T.i<T.steps.length){runStep();return}
 setTimeout(finale,350);buzz([200,100,200]);
 T.done=true;$('tfigbox').innerHTML='';$('tfigbox').dataset.k='';$('tword').textContent='Done';$('tbar').className='done';$('tname').textContent=PROGRAMS.find(x=>x.id===T.pid).n;
 $('tphase').textContent='Workout finished';$('ttime').textContent='0:00';$('tfill').style.width='100%';$('tpause').textContent='Close';
}
function stopTimer(){clearInterval(tick);T=null;$('tbar').hidden=true;document.body.classList.remove('timing');try{wake?.release()}catch(e){}wake=null}
// the second tap of a double tap on Done would pause the rest that follows, or close the finish screen
$('tpause').addEventListener('click',()=>{if(!T||performance.now()-T.doneAt<500)return;
 if(T.done){stopTimer();return}
 const st=T.steps[T.i];
 if(st.k==='reps'){chime();nextStep();if(T)T.doneAt=performance.now();return}
 if(T.paused){T.paused=false;T.end=performance.now()+T.left*1000;$('tpause').textContent='Pause'}
 else{T.paused=true;T.left=(T.end-performance.now())/1000;$('tpause').textContent='Resume'}});
// Skip moves on without ticking the exercise off
$('tbskip').addEventListener('click',()=>{if(!T||T.done)return;T.steps[T.i].last=false;nextStep()});
$('tstop').addEventListener('click',stopTimer);
$('prog').addEventListener('click',e=>{const b=e.target.closest('[data-timer]');if(!b)return;e.preventDefault();e.stopPropagation();startTimer(b.dataset.timer)});
document.addEventListener('visibilitychange',()=>{if(document.hidden||!T)return;tAwake();frame()});

$('prog').addEventListener('change',e=>{const c=e.target.closest('[data-ex]');if(!c)return;
 const d=today();const day=wlog[d]||(wlog[d]={});const list=new Set(day[prog]||[]);
 if(c.checked)list.add(c.dataset.ex);else list.delete(c.dataset.ex);
 if(list.size)day[prog]=[...list];else delete day[prog];
 if(!Object.keys(day).length)delete wlog[d];
 wpersist(d);
 const y=scrollY;drawProg();drawSide();scrollTo(0,y);
 document.querySelector(`[data-ex="${c.dataset.ex}"]`)?.focus({preventScroll:true})});

