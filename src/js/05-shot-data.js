/* ---------- data changes ---------- */
function add(id,m,a){
 const d=today();if(!sessions[d])sessions[d]={shots:{}};
 const x=sessions[d].shots[id]||{m:0,a:0};
 x.m+=m;x.a+=a;
 if(x.a<=0)delete sessions[d].shots[id];else sessions[d].shots[id]=x;
 persist(d);
}
function flash(t,err){const e=$('msg');e.textContent=t;e.className='msg'+(err?' err':'');clearTimeout(flash.t);flash.t=setTimeout(()=>{e.textContent=''},2600)}

function persist(d){
 saveLocal();
 if(!col)return;
 dirty.add(d);clearTimeout(timers[d]);
 timers[d]=setTimeout(async()=>{
  try{const v=sessions[d];
   if(!v||!Object.keys(v.shots).length)await col.doc(d).set({date:d,shots:{},deleted:true,updated:Date.now()});
   else await col.doc(d).set({date:d,shots:v.shots,updated:Date.now()});
   setSync('Saved to your account');
  }catch(e){setSync('Saving to your account failed. Your data is saved on this device.')}
  finally{dirty.delete(d)}
 },700);
}
function setSync(t){$('sync').textContent=t+' · '+player}

/* ---------- events ---------- */
$('spots').addEventListener('click',e=>{const g=e.target.closest('.spot');if(!g)return;sel=g.dataset.id;render();if(innerWidth<=820)$('sname').scrollIntoView({behavior:'smooth',block:'start'})});
$('spots').addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const g=e.target.closest('.spot');if(!g)return;e.preventDefault();sel=g.dataset.id;render();document.querySelector(`.spot[data-id="${sel}"]`)?.focus()});

