/* ---------- data changes ---------- */
function add(id,m,a){
 const d=today();if(!sessions[d])sessions[d]={shots:{}};
 const x=sessions[d].shots[id]||{m:0,a:0};
 x.m+=m;x.a+=a;
 if(x.a<=0)delete sessions[d].shots[id];else sessions[d].shots[id]=x;
 persist(d);
}
function flash(t,err){const e=$('msg');e.textContent=t;e.className='msg'+(err?' err':'');clearTimeout(flash.t);flash.t=setTimeout(()=>{e.textContent=''},2600)}

/* Two devices on one account. `seen` is what the account held the last time this device heard from it, so a difference can be told apart:
   only the account changed, only this device changed, or both did (then the larger number wins, so shots are not lost).
   A smaller number from the account counts only when the other device says it took shots back (`less`): it may also just not have heard of ours yet. */
let seen={k:null,days:{},done:{}};
function joinDay(mine,was,cloud,less){const sh={},same=(a,b)=>(a?a.a:0)===(b?b.a:0)&&(a?a.m:0)===(b?b.m:0),n=x=>x?x.a:0;
 for(const s of SPOTS){const x=mine[s.id],w=was[s.id],c=cloud[s.id],r=same(c,w)?x:same(x,w)&&less.includes(s.id)?c:n(x)>n(c)?x:c;if(r)sh[s.id]=r}
 return{shots:sh}}
function persist(d){
 saveLocal();
 if(!col)return;
 dirty.add(d);clearTimeout(timers[d]);
 timers[d]=setTimeout(async()=>{timers[d]=0;
  try{const v=sessions[d],was=(seen.days[d]||{}).shots||{};
   if(!v||!Object.keys(v.shots).length)await col.doc(d).set({date:d,shots:{},deleted:true,updated:Date.now()});
   else await col.doc(d).set({date:d,shots:v.shots,less:Object.keys(was).filter(id=>was[id].a>(v.shots[id]?v.shots[id].a:0)),updated:Date.now()});
   setSync('Saved to your account');
  }catch(e){setSync('Saving to your account failed. Your data is saved on this device.')}
  finally{dirty.delete(d)}
 },700);
}
function setSync(t){$('sync').textContent=t+' · '+who()}

/* ---------- events ---------- */
$('spots').addEventListener('click',e=>{const g=e.target.closest('.spot');if(!g)return;sel=g.dataset.id;render();if(innerWidth<=820)$('sname').scrollIntoView({behavior:'smooth',block:'start'})});
$('spots').addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const g=e.target.closest('.spot');if(!g)return;e.preventDefault();sel=g.dataset.id;render();document.querySelector(`.spot[data-id="${sel}"]`)?.focus()});

