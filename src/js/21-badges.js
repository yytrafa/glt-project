/* ---------- badges ---------- */
const GLYPH={
 ball:'<circle cx="12" cy="12" r="7.5"/><path d="M4.5 12h15M12 4.5v15M7 6.5c2.6 3 2.6 8 0 11M17 6.5c-2.6 3-2.6 8 0 11"/>',
 net:'<path d="M5 7h14M7 7l2 10h6l2-10M9.5 7l1.2 10M14.5 7l-1.2 10M7.6 12h8.8"/>',
 flame:'<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.6 1.4-4 2.6-5.4.3 1.8 1.1 2.8 2.2 3.2C11 8.6 11.2 5.8 12 3z"/>',
 target:'<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".9"/>',
 cal:'<rect x="4.5" y="6" width="15" height="13" rx="2"/><path d="M4.5 10h15M9 4v4M15 4v4M8.5 14l2.2 2.2 4.5-4.6"/>',
 bell:'<path d="M6 8v8M3.5 10v4M18 8v8M20.5 10v4M6 12h12"/>',
 star:'<path d="M12 4l2.4 5 5.4.7-4 3.8 1 5.4L12 16.3 7.2 18.9l1-5.4-4-3.8 5.4-.7z"/>',
 crown:'<path d="M4.5 17h15M5 15l-1-8 5 4 3-6 3 6 5-4-1 8z"/>',
 ice:'<path d="M12 3.5v17M4.6 7.8l14.8 8.4M4.6 16.2l14.8-8.4M9.5 4.8L12 7l2.5-2.2M9.5 19.2L12 17l2.5 2.2"/>',
 world:'<circle cx="12" cy="12" r="7.5"/><path d="M4.5 12h15M12 4.5c2.6 2.4 2.6 12.6 0 15M12 4.5c-2.6 2.4-2.6 12.6 0 15"/>',
 hand:'<path d="M8 12V6.5a1.5 1.5 0 0 1 3 0V11M11 10.5V5a1.5 1.5 0 0 1 3 0v5.5M14 10.5V6.5a1.5 1.5 0 0 1 3 0V14a6 6 0 0 1-6 6h-.5a5.5 5.5 0 0 1-4.6-2.5L4 14.4a1.5 1.5 0 0 1 2.5-1.7L8 14.5"/>',
 spark:'<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
 light:'<rect x="8" y="3" width="8" height="18" rx="4"/><circle cx="12" cy="8" r="1.6"/><circle cx="12" cy="15.5" r="2.2"/>'};
const TIER={bronze:['#c98a52','#7a4a22'],silver:['#d3d8de','#6c7680'],gold:['#ffcf4a','#9a6b00'],green:['#22d662','#0b5a26']};
function bstats(){
 const S={a:0,m:0,days:[],t:{'3':[0,0],m:[0,0],p:[0,0],f:[0,0]},spots:{},bestDay:0,ft10:false,splash:false};
 for(const d of Object.keys(sessions).sort()){const sh=sessions[d].shots||{};let da=0,t3=[0,0],ft=[0,0];
  for(const id in sh){const x=sh[id],sp=SPOTS.find(s=>s.id===id);if(!sp)continue;const m=+x.m||0,a=+x.a||0;
   S.a+=a;S.m+=m;da+=a;S.t[sp.t][0]+=m;S.t[sp.t][1]+=a;const q=S.spots[id]||(S.spots[id]=[0,0]);q[0]+=m;q[1]+=a;
   if(sp.t==='3'){t3[0]+=m;t3[1]+=a}if(sp.t==='f'){ft[0]+=m;ft[1]+=a}}
  if(da>0)S.days.push(d);S.bestDay=Math.max(S.bestDay,da);
  if(ft[1]>=10&&ft[0]===ft[1])S.ft10=true;if(t3[1]>=20&&t3[0]/t3[1]>=.6)S.splash=true}
 // workouts: a workout counts when every exercise was ticked that day
 const W={n:0,cat:{gym:0,handling:0,shooting:0},custom:0,days:[]};
 for(const d in wlog){let any=false;for(const pid in wlog[d]){const p=PROGRAMS.find(x=>x.id===pid);const done=(wlog[d][pid]||[]).length;if(done)any=true;if(!p)continue;
   let tot=0;p.groups.forEach(g=>tot+=g.ex.length);if(tot&&done>=tot){W.n++;const c=pid==='custom'?p.cat:tabOf(pid);W.cat[c]=(W.cat[c]||0)+1;if(pid==='custom')W.custom++}}
  if(any)W.days.push(d)}
 const all=[...new Set([...S.days,...W.days])].sort();
 let run=0,best=0,prev=null;for(const d of all){const t=new Date(d+'T12:00');run=prev&&(t-prev)/864e5<1.5?run+1:1;best=Math.max(best,run);prev=t}
 return{S,W,trainDays:all.length,streak:best}}
const bpct=(x,min)=>x[1]>=min?x[0]/x[1]:0;
const BADGES=[
 // shooting volume
 {id:'first',n:'First bucket',d:'Log your first shot',g:'ball',t:'bronze',v:s=>[s.S.a,1]},
 {id:'m100',n:'100 makes',d:'Make 100 shots',g:'net',t:'bronze',v:s=>[s.S.m,100]},
 {id:'m500',n:'500 makes',d:'Make 500 shots',g:'net',t:'silver',v:s=>[s.S.m,500]},
 {id:'m1k',n:'1,000 makes',d:'Make 1,000 shots',g:'net',t:'gold',v:s=>[s.S.m,1000]},
 {id:'m5k',n:'5,000 makes',d:'Make 5,000 shots',g:'crown',t:'green',v:s=>[s.S.m,5000]},
 {id:'day100',n:'Hundred-shot day',d:'Take 100 shots in one day',g:'flame',t:'bronze',v:s=>[s.S.bestDay,100]},
 {id:'day250',n:'Gym rat',d:'Take 250 shots in one day',g:'flame',t:'gold',v:s=>[s.S.bestDay,250]},
 // shooting quality
 {id:'sharp',n:'Sharpshooter',d:'Shoot 50% from three, after at least 50 threes',g:'target',t:'gold',v:s=>s.S.t['3'][1]<50?[s.S.t['3'][1],50,'threes taken']:[Math.round(bpct(s.S.t['3'],50)*100),50,'% from three']},
 {id:'splash',n:'Splash day',d:'Make 60% of your threes in one day, at least 20 threes',g:'star',t:'silver',v:s=>[s.S.splash?1:0,1]},
 {id:'ft85',n:'Automatic',d:'85% from the free throw line, after at least 50 free throws',g:'target',t:'gold',v:s=>s.S.t.f[1]<50?[s.S.t.f[1],50,'free throws taken']:[Math.round(bpct(s.S.t.f,50)*100),85,'% free throws']},
 {id:'ice',n:'Ice in the veins',d:'Make every free throw in a day, at least 10',g:'ice',t:'silver',v:s=>[s.S.ft10?1:0,1]},
 {id:'rim',n:'Finisher',d:'90% at the rim, after at least 50 shots there',g:'hand',t:'silver',v:s=>s.S.t.p[1]<50?[s.S.t.p[1],50,'shots at the rim']:[Math.round(bpct(s.S.t.p,50)*100),90,'% at the rim']},
 {id:'mid',n:'Mid-range master',d:'55% from mid-range, after at least 50 shots',g:'target',t:'silver',v:s=>s.S.t.m[1]<50?[s.S.t.m[1],50,'mid-range shots']:[Math.round(bpct(s.S.t.m,50)*100),55,'% mid-range']},
 {id:'hot10',n:'Hot hand',d:'Make 10 shots in a row',g:'flame',t:'silver',v:()=>[STK.best,10]},
 {id:'fire20',n:'On fire',d:'Make 20 shots in a row',g:'flame',t:'gold',v:()=>[STK.best,20]},
 {id:'world',n:'Around the world',d:'Shoot from every spot on the court',g:'world',t:'bronze',v:s=>[Object.values(s.S.spots).filter(x=>x[1]>0).length,SPOTS.length]},
 {id:'hot',n:'Hot spot',d:'80% from one spot, after at least 20 shots there',g:'flame',t:'silver',v:s=>[Object.values(s.S.spots).some(x=>x[1]>=20&&x[0]/x[1]>=.8)?1:0,1]},
 {id:'green',n:'Green light',d:'70% overall, after at least 200 shots',g:'light',t:'green',v:s=>s.S.a<200?[s.S.a,200,'shots taken']:[Math.round(s.S.m/s.S.a*100),70,'% overall']},
 // consistency
 {id:'b2b',n:'Back to back',d:'Train two days in a row',g:'cal',t:'bronze',v:s=>[s.streak,2]},
 {id:'week',n:'Full week',d:'Train 7 days in a row',g:'cal',t:'gold',v:s=>[s.streak,7]},
 {id:'d30',n:'30 training days',d:'Train on 30 different days',g:'cal',t:'silver',v:s=>[s.trainDays,30]},
 {id:'d100',n:'100 training days',d:'Train on 100 different days',g:'crown',t:'green',v:s=>[s.trainDays,100]},
 // workouts
 {id:'w1',n:'First workout',d:'Finish every exercise of a workout',g:'bell',t:'bronze',v:s=>[s.W.n,1]},
 {id:'w10',n:'10 workouts',d:'Finish 10 workouts',g:'bell',t:'silver',v:s=>[s.W.n,10]},
 {id:'w50',n:'50 workouts',d:'Finish 50 workouts',g:'bell',t:'gold',v:s=>[s.W.n,50]},
 {id:'gym5',n:'Iron',d:'Finish 5 gym workouts',g:'bell',t:'silver',v:s=>[s.W.cat.gym,5]},
 {id:'bh5',n:'Handles',d:'Finish 5 ball handling workouts',g:'ball',t:'silver',v:s=>[s.W.cat.handling,5]},
 {id:'sh5',n:'Shooter\'s grind',d:'Finish 5 shooting workouts',g:'net',t:'silver',v:s=>[s.W.cat.shooting,5]},
 {id:'all3',n:'Complete player',d:'Finish a shooting, a ball handling and a gym workout',g:'star',t:'gold',v:s=>[['gym','handling','shooting'].filter(c=>s.W.cat[c]>0).length,3]},
 {id:'built',n:'Made for me',d:'Finish a workout from Build',g:'spark',t:'bronze',v:s=>[s.W.custom,1]}];
function medal(b,on,big){const [c1,c2]=TIER[b.t];
 return `<svg class="medal${on?'':' off'}${big?' big':''}" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 3l25 14.5v29L32 61 7 46.5v-29z" fill="${on?c1:'var(--line)'}"/><path d="M32 8.5l20.3 11.8v23.4L32 55.5 11.7 43.7V20.3z" fill="${on?c2:'var(--card)'}"/>
 <g transform="translate(14 14) scale(1.5)" fill="none" stroke="${on?c1:'var(--mute)'}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${GLYPH[b.g]}</g></svg>`}
function bstate(){const s=bstats();return BADGES.map(b=>{const [v,goal,unit]=b.v(s);return{b,v,goal,unit,on:v>=goal}})}
function drawBadges(){const st=bstate(),n=st.filter(x=>x.on).length;
 const card=x=>`<div class="badge${x.on?' on':''}">${medal(x.b,x.on)}<div><b>${x.b.n}</b><span>${x.b.d}</span>${x.on?'<em>Earned</em>':`<i class="bprog"><i style="width:${Math.min(100,x.v/x.goal*100)}%"></i></i><small>${x.v.toLocaleString()} of ${x.goal.toLocaleString()}${x.unit?' '+x.unit:''}</small>`}</div></div>`;
 const earned=st.filter(x=>x.on),next=st.filter(x=>!x.on).sort((p,q)=>q.v/q.goal-p.v/p.goal);
 $('badgebox').innerHTML=`<div class="bhead"><div class="bcount"><b>${n}</b><span>of ${BADGES.length} badges earned</span></div><div class="bbar"><i style="width:${n/BADGES.length*100}%"></i></div></div>
 ${earned.length?`<h2 class="bsec">Earned</h2><div class="bmini">${earned.map(x=>`<div class="bm" title="${x.b.d}">${medal(x.b,true)}<b>${x.b.n}</b><span>${x.b.d}</span></div>`).join('')}</div>`:''}
 <h2 class="bsec">${earned.length?'Next up':'Your first badges'}</h2><div class="bgridx">${next.map(card).join('')}</div>`}
let bTimer;
function checkBadges(){try{
 const key='badges-seen-v1:'+player,on=bstate().filter(x=>x.on).map(x=>x.b.id);
 let seen=null;try{seen=JSON.parse(localStorage.getItem(key)||'null')}catch(e){}
 if(!seen){try{localStorage.setItem(key,JSON.stringify(on))}catch(e){};if(on.length)btoast(null,on.length);return}
 const fresh=on.filter(id=>!seen.includes(id));if(!fresh.length)return;
 try{localStorage.setItem(key,JSON.stringify([...new Set([...seen,...on])]))}catch(e){}
 btoast(BADGES.find(b=>b.id===fresh[0]),fresh.length);
 if(location.hash==='#badges')drawBadges()}catch(e){}}
function btoast(b,n,label){const t=$('btoast');
 t.innerHTML=b?`${medal(b,true)}<div><small>${label||'Badge earned'}${!label&&n>1?` · and ${n-1} more`:''}</small><b>${b.n}</b><span>${b.d}</span></div>`:`${medal(BADGES[0],true)}<div><small>Badges are here</small><b>You already have ${n}</b><span>Open Badges to see them</span></div>`;
 t.hidden=false;t.classList.remove('show');void t.offsetWidth;t.classList.add('show');if(SET.sound)try{chime()}catch(e){}
 clearTimeout(bTimer);bTimer=setTimeout(()=>{t.classList.remove('show');setTimeout(()=>t.hidden=true,350)},4200)}


