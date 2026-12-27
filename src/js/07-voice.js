/* ---------- voice counting ---------- */
const VWORDS={made:['in','make','made','makes','swished','סל','בפנים','נכנסו','קליעה','yes','good','swish','bucket','money','cash','nice','inn','en','ian','yin','een','ins','swoosh','swishes','splash','scored','nailed','buckets','נכנס','נכנסה','כן','קלעתי','קליעה','יש','אין','סוויש','מייק','באקט','גוד'],
 miss:['miss','missed','misses','missing','outside','פספוס','פיספסתי','פיספוס','החטיא','חטאתי','החטאת','out','no','brick','off','short','long','outs','owt','aut','doubt','nope','mist','airball','airballs','bricks','החטאתי','החטאה','לא','בחוץ','פספסתי','אאוט','אווט','אוט','מיס','בריק','החוצה']};
let vOn=false,vRec=null;
const vHintText=()=>'Say a spot like "left corner", then "in" or "out"';

/* spot names by voice: side + place (+ "mid" for mid-range) */
const VSIDE={left:'l',שמאל:'l',שמאלית:'l',משמאל:'l',right:'r',ימין:'r',ימנית:'r',מימין:'r'};
const VPLACE={corner:'c',פינה:'c',בפינה:'c',wing:'w',כנף:'w',בכנף:'w',slot:'s',סלוט:'s',baseline:'b',בייסליין:'b',בסיס:'b',block:'p',בלוק:'p',post:'p',elbow:'e',מרפק:'e',top:'t',טופ:'t',למעלה:'t'};
const VMID=['mid','midrange','middle','מיד','מידריינג','בינוני','חצי'];
/* what dictation often writes instead of a spot name; the loose ones count only right after "left" or "right" */
const VFIX={lefts:'left',lift:'left',rights:'right',write:'right',rite:'right',corners:'corner',korner:'corner',coroner:'corner',wings:'wing',slots:'slot',blocks:'block',vaseline:'baseline',baselines:'baseline',freethrow:'free throw',freethrows:'free throw'};
const VLOOSE={quarter:'corner',owner:'corner',win:'wing',ring:'wing',king:'wing',swing:'wing',when:'wing',slut:'slot',lot:'slot',blog:'block',black:'block',bass:'baseline'};
function vWords(text){const t=String(text).toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'').normalize('NFC').replace(/-/g,' ').replace(/[^\p{L}\p{N}\s']/gu,' ').replace(/\b(base|bass) line\b/g,'baseline').replace(/\bair balls?\b/g,'airball').replace(/\b(free|three|3) (through|threw|flow|throws?)\b/g,'free throw').replace(/\btop of the key\b/g,'top');
 const w=[];for(const x of t.split(/\s+/).filter(Boolean)){
  if(/^(?:in|out|make|miss){2,}$/.test(x)){w.push(...x.match(/in|out|make|miss/g));continue}
  const y=VSIDE[w[w.length-1]]&&VLOOSE[x]||(['write','rite','lift'].includes(x)?x:VFIX[x]||x);w.push(...y.split(' '))}
 return w.map((x,i)=>['write','rite','lift'].includes(x)&&VPLACE[VLOOSE[w[i+1]]||w[i+1]]?VFIX[x]:x)}
function vParse(text){const w=vWords(text);const out=[];
 for(let i=0;i<w.length;i++){const x=w[i];
  if((x==='free'&&/^throws?$/.test(w[i+1]||''))||x==='עונשין'||(x==='foul'&&w[i+1]==='line')){out.push({spot:'ft'});if(x!=='עונשין')i++;continue}
  const pl=VPLACE[x];
  if(pl){const near=w.slice(Math.max(0,i-2),i+3);const side=near.map(y=>VSIDE[y]).find(Boolean);let id=null;
   // "mid" belongs to this spot only if no make or miss was said in between
   const shot=y=>VWORDS.made.includes(y)||VWORDS.miss.includes(y),isMid=s=>{for(let j=i+s;j>=0&&j<w.length&&Math.abs(j-i)<3&&!shot(w[j]);j+=s)if(VMID.includes(w[j]))return true;return false},mid=isMid(-1)||isMid(1);
   if(pl==='t')id=mid?'tm':'t3';
   else if(side){id={c:'c3',w:mid?'wm':'w3',s:'s3',b:'bm',p:'p',e:'wm'}[pl];id=id==='p'?'p'+side:id+side}
   if(id&&SPOTS.some(s=>s.id===id)){const last=out[out.length-1];if(!(last&&last.spot===id))out.push({spot:id});continue}}
  if(VWORDS.made.includes(x))out.push({k:1});else if(VWORDS.miss.includes(x))out.push({k:0})}
 return out}
function vApply(tokens){let m=0,x=0,moved=null,need=false;
 for(const t of tokens){if(t.spot){if(sel!==t.spot){sel=t.spot;render()}moved=t.spot;continue}
  if(!sel){need=true;continue}if(t.k){$('hit').click();m++}else{$('miss').click();x++}}
 const sp=moved&&SPOTS.find(s=>s.id===moved);
 const parts=[];if(sp)parts.push('Now at '+sp.n);if(m||x)parts.push(`${m?m+' made':''}${m&&x?', ':''}${x?x+' missed':''}`);
 if(need&&!sel)parts.push('Say a spot first, like "left corner"');
 if(parts.length)$('vhint').textContent=parts.join(' · ');
 if(m||x){if(!sel){}else tokens.filter(t=>!t.spot).forEach(t=>vFlash(t.k?'make':'miss'))}else if(need&&!sel)vFlash('need');return parts.length>0}
let vFT=null,vFQ=[],vFBusy=false;
function vFlash(k){vFQ.push(k);if(!vFBusy)vFNext()}
function vFNext(){const k=vFQ.shift();const f=$('vfeed');const b=$('vkb').hidden&&vOn;if(!k){vFBusy=false;if(b)$('vlabel').textContent='Listening… tap to stop';vFT=setTimeout(()=>f.classList.remove('show'),1600);return}vFBusy=true;clearTimeout(vFT);
 f.className='vfeed '+k;f.textContent=k==='make'?'Make':k==='miss'?'Miss':'Pick a spot first';if(b)$('vlabel').textContent=f.textContent;void f.offsetWidth;f.classList.add('show','pop');setTimeout(vFNext,vFQ.length?650:250)}
function vSet(on,msg){vOn=on;$('vhint').classList.remove('err');$('voice').setAttribute('aria-pressed',on);$('voice').classList.toggle('live',on);$('vlabel').textContent=on?'Listening… tap to stop':'Talk and count, no hands';$('vhint').textContent=msg!=null?msg:(on?vHintText():'')}
/* Hands-free listening on iPhone and iPad. The keyboard mic belongs to the phone, which turns it off by itself, and a page can't press it again.
   Here the page listens itself: whenever the phone ends a listening round, a new one starts, until the player stops it. */
const vIsIOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const VSR=window.SpeechRecognition||window.webkitSpeechRecognition;
const vCanListen=!!VSR&&vIsIOS&&(navigator.standalone===true||/Safari\//.test(navigator.userAgent))&&!/CriOS|FxiOS|EdgiOS|OPiOS/.test(navigator.userAgent);
// the box for the keyboard mic: hidden where the page can listen itself, and back as soon as that doesn't work
function vBox(on){$('vkb').hidden=!on;$('vhow').hidden=!on}
let vRound=0,vHeard=false,vAgainT,vQuietT,vFails=0,vEver=false,vWake=null;
function vKeepAwake(on){try{if(!on){vWake&&vWake.release();vWake=null}else if(!vWake)navigator.wakeLock&&navigator.wakeLock.request('screen').then(w=>{if(!vOn||vWake)return w.release();vWake=w;w.addEventListener('release',()=>{if(vWake===w)vWake=null})}).catch(()=>{})}catch(e){}}
// the app's sounds use a mode that plays along with music but has no microphone; while listening the phone picks one that has both
function vMicMode(on){try{if(navigator.audioSession)navigator.audioSession.type=on?'auto':'ambient'}catch(e){}}
function vDrop(){vRound++;clearTimeout(vAgainT);clearTimeout(vQuietT);const r=vRec;vRec=null;if(r){r.onstart=r.onresult=r.onerror=r.onend=null;try{r.abort()}catch(e){}}}
function vAgain(ms){clearTimeout(vAgainT);vAgainT=setTimeout(vListen,ms)}
function vListen(){
 if(!vOn||document.hidden)return;vDrop();const me=vRound,r=vRec=new VSR();let done=0,text='',deb,started=false,err='',at=null;
 const mine=()=>vOn&&me===vRound;
 const count=()=>{clearTimeout(deb);const tk=vParse(text),spot=l=>(l.filter(t=>t.spot).at(-1)||{}).spot,was=spot(tk.slice(0,done));
  // "left wing" was already counted, and with more words it became "left wing midrange": move there before counting on
  const f=[...(at&&was&&was!==at?[{spot:was}]:[]),...tk.slice(done)];at=spot(tk)||at;if(f.length){done=Math.max(done,tk.length);vApply(f)}else if(text.trim()&&!tk.length)$('vhint').textContent=`Heard "${text.trim().split(/\s+/).slice(-4).join(' ').slice(0,40)}". Say a spot, then in or out`};
 // the phone sometimes goes deaf without saying so: a quiet round is replaced by a new one
 const quiet=ms=>{clearTimeout(vQuietT);vQuietT=setTimeout(()=>{if(!mine())return;if(!started&&!vEver)return vGiveUp();if(!vHeard)vBox(true);count();vListen()},ms)};
 r.lang='en-US';r.continuous=true;r.interimResults=true;
 r.onstart=()=>{if(!mine())return;started=vEver=true;quiet(25000)};
 r.onresult=e=>{if(!mine())return;started=vEver=vHeard=true;vFails=0;text=[...e.results].map(x=>x[0].transcript).join(' ');clearTimeout(deb);if(e.results[e.results.length-1].isFinal)count();else deb=setTimeout(()=>{if(mine())count()},500);quiet(25000)};
 r.onerror=e=>{err=e.error};
 r.onend=()=>{if(!mine())return;count();if(err==='not-allowed'||err==='service-not-allowed'||err==='audio-capture')return vGiveUp(err==='not-allowed'&&!vEver);
  if(err&&err!=='no-speech'&&err!=='aborted'&&++vFails>5)return vGiveUp();vAgain(err&&err!=='no-speech'?1000:150)};
 quiet(vEver?25000:8000);
 try{r.start()}catch(e){if(++vFails>5)vGiveUp();else vAgain(600)}}
function vGiveUp(denied){vStop();vBox(true);$('vhint').classList.add('err');$('vhint').textContent=denied?'The microphone was not allowed. Tap the button again and choose Allow, or use the box':'Listening stopped working here. Tap the button to try again, or use the box and the keyboard mic'}
function vStart(){vFails=0;vMicMode(true);vSet(true);vKeepAwake(true);$('vtext').blur();vListen()}
function vStop(){vSet(false);vDrop();vMicMode(false);vKeepAwake(false)}
$('voice').addEventListener('click',()=>{if(vOn)vStop();else vStart()});
addEventListener('hashchange',()=>{if(vOn&&location.hash!=='#shots'&&location.hash!=='')vStop()});
document.addEventListener('visibilitychange',()=>{if(!vOn)return;if(document.hidden){vDrop();vKeepAwake(false)}else{vKeepAwake(true);vAgain(300)}});
$('vtext').addEventListener('focus',()=>{if(vOn)vStop()});
/* iPhone: count from keyboard dictation (works in every app) */
const vIOS=/iPhone|iPad|iPod|Android/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)||matchMedia('(pointer:coarse)').matches;
let vDone=0,vDeb;
function vTokens(t){const out=[];for(const w of String(t).toLowerCase().replace(/[^\p{L}\s']/gu,' ').split(/\s+/)){if(VWORDS.made.includes(w))out.push(1);else if(VWORDS.miss.includes(w))out.push(0)}return out}
let vLastSpot=null,vSeen='';
function vFromText(){const raw=$('vtext').value;if(raw===vSeen)return;vSeen=raw;const tk=vParse(raw);
 {const ls=[...tk].reverse().find(t=>t.spot);if(ls&&vLastSpot&&ls.spot!==vLastSpot&&tk.slice(vDone).every(t=>!t.spot)){vLastSpot=ls.spot;sel=ls.spot;render();const sp=SPOTS.find(s=>s.id===sel);$('vhint').textContent='Now at '+sp.n}else if(ls)vLastSpot=ls.spot}if(tk.length<vDone)vDone=tk.length;const fresh=tk.slice(vDone);vDone=tk.length;
 const said=$('vtext').value.trim().split(/\s+/).slice(-4).join(' ');
 if(!fresh.length){if(said)$('vhint').textContent=`Heard "${said.slice(0,40)}". Say a spot, then in or out. Not caught? Try make or miss`;return}
 vApply(fresh)}
$('voice').hidden=!vCanListen;vBox(!vCanListen);$('vhint').textContent=vCanListen?'Tap the button once and put the phone down. Say a spot like "left corner", then "in" or "out"':'Tap the box, then the mic under the keyboard. Say a spot like "left corner", then "in" or "out"';
for(const ev of ['input','keyup','change','compositionend'])$('vtext').addEventListener(ev,()=>{$('vhint').classList.remove('err');$('vtext').scrollLeft=$('vtext').scrollWidth;clearTimeout(vDeb);vDeb=setTimeout(vFromText,600)});
setInterval(()=>{if(document.activeElement===$('vtext'))vFromText()},1500);
$('vtext').addEventListener('blur',()=>{clearTimeout(vDeb);vFromText()});
$('vclear').addEventListener('click',()=>{$('vtext').value='';vDone=0;vLastSpot=null;vSeen='';$('vhint').textContent='Cleared';$('vtext').focus()});


document.querySelectorAll('[data-step]').forEach(b=>b.addEventListener('click',()=>{const i=$(b.dataset.step);i.value=Math.max(+i.min,(+i.value||0)+(+b.dataset.d))}));
$('addset').addEventListener('click',()=>{
 if(!sel)return;const m=Math.floor(+$('sm').value),a=Math.floor(+$('sa').value);
 if(!(a>=1)||!(m>=0))return flash('You need at least one attempt',1);
 if(m>a)return flash('Makes can\'t be more than attempts',1);
 if(a>500)return flash('Too many attempts for one set',1);
 add(sel,m,a);undo.push({d:today(),id:sel,m,a});render();shotFx(sel,m,a);flash(`Set added: ${m} of ${a}`);
});
$('undo').addEventListener('click',()=>{const u=undo.pop();if(!u)return;
 const v=sessions[u.d];const x=v&&v.shots[u.id];if(x){x.m-=u.m;x.a-=u.a;if(x.a<=0)delete v.shots[u.id];if(!Object.keys(v.shots).length)delete sessions[u.d];persist(u.d)}
 if(u.sk){const was=STK;try{STK=JSON.parse(u.sk)}catch(e){}stkSave(was)}
 render();flash('Last entry undone')});
document.querySelector('.range').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;range=b.dataset.r;render()});
$('bars').addEventListener('click',e=>{const b=e.target.closest('.bar');if(!b)return;sel=b.dataset.id;render();document.querySelector('.courtbox').scrollIntoView({behavior:'smooth',block:'start'})});
$('hist').addEventListener('click',e=>{const b=e.target.closest('[data-del]');if(!b)return;
 if(b.classList.contains('armed')&&e.timeStamp-b.armedAt<400)return;                 // the second tap of a fast double tap is not an answer
 if(!b.classList.contains('armed')){b.classList.add('armed');b.armedAt=e.timeStamp;b.textContent='Sure?';setTimeout(()=>{if(b.isConnected){b.classList.remove('armed');b.textContent='Delete'}},3000);return}
 const d=b.dataset.del;delete sessions[d];dirty.add(d);undo=undo.filter(u=>u.d!==d);persist(d);render();flash('Session deleted')});

const ro=new ResizeObserver(()=>drawTrend());ro.observe($('trend'));

