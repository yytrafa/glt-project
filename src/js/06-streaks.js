/* ---------- streak of makes ---------- */
let STK={cur:0,cs:0,csId:null,best:0,bestSpot:null,bestDate:null,spots:{},told:0};
const STKK=()=>'streaks-v1:'+player;
function stkLoad(){STK={cur:0,cs:0,csId:null,best:0,bestSpot:null,bestDate:null,spots:{},told:0};try{Object.assign(STK,JSON.parse(localStorage.getItem(STKK())||'{}'))}catch(e){}}
let stkT;function stkSave(){try{localStorage.setItem(STKK(),JSON.stringify(STK))}catch(e){}
 clearTimeout(stkT);stkT=setTimeout(()=>{try{if(db&&col)db.doc('players/'+player+'/meta/streaks').set({best:STK.best,bestSpot:STK.bestSpot,bestDate:STK.bestDate,spots:STK.spots,updated:Date.now()}).catch(()=>{})}catch(e){}},800)}
function stkMerge(v){if(!v)return;let ch=false;
 if((+v.best||0)>STK.best){STK.best=+v.best;STK.bestSpot=v.bestSpot||null;STK.bestDate=v.bestDate||null;ch=true}
 for(const id in v.spots||{})if((+v.spots[id]||0)>(STK.spots[id]||0)){STK.spots[id]=+v.spots[id];ch=true}
 try{localStorage.setItem(STKK(),JSON.stringify(STK))}catch(e){}if(ch)render();
 if((+v.best||0)<STK.best||Object.keys(STK.spots).some(id=>(STK.spots[id]||0)>((v.spots||{})[id]||0)))stkSave()}
function stkHit(id){const snap=JSON.stringify(STK);const before=STK.best;
 STK.cur++;if(STK.csId!==id){STK.csId=id;STK.cs=0}STK.cs++;
 if(STK.cs>(STK.spots[id]||0))STK.spots[id]=STK.cs;
 if(STK.cur>STK.best){STK.best=STK.cur;STK.bestSpot=id;STK.bestDate=today();
  if(before>=3&&STK.told<STK.cur&&STK.cur===before+1){STK.told=STK.cur;const sp=SPOTS.find(s=>s.id===id);
   btoast({n:`New record: ${STK.cur} in a row`,d:`Your longest streak of makes, last one from ${sp?sp.n.toLowerCase():'the court'}`,g:'flame',t:'gold'},1,'Streak record')}}
 stkSave();return snap}
function stkMiss(){const snap=JSON.stringify(STK);STK.cur=0;STK.cs=0;STK.told=0;stkSave();return snap}
function drawStreak(){const e=$('streak');if(!e)return;
 const sb=sel&&STK.spots[sel]||0,on=STK.cur>0;
 e.className='streak'+(STK.cur>=5?' hot':on?' on':'');
 e.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.6 1.4-4 2.6-5.4.3 1.8 1.1 2.8 2.2 3.2C11 8.6 11.2 5.8 12 3z"/></svg><span><b>${STK.cur}</b> in a row</span><small>Record ${STK.best}${sel?` · this spot ${sb}`:''}</small>`}
$('hit').addEventListener('click',()=>{if(!sel)return;add(sel,1,1);const sk=stkHit(sel);undo.push({d:today(),id:sel,m:1,a:1,sk});render();flash(STK.cur>=3?`Make logged · ${STK.cur} in a row`:'Make logged')});
$('miss').addEventListener('click',()=>{if(!sel)return;add(sel,0,1);const sk=stkMiss();undo.push({d:today(),id:sel,m:0,a:1,sk});render();flash('Miss logged')});
