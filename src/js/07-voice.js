/* ---------- voice counting ---------- */
const VWORDS={made:['in','make','made','makes','swished','סל','בפנים','נכנסו','קליעה','yes','good','swish','bucket','money','cash','nice','inn','en','ian','yin','een','ins','swoosh','swishes','splash','scored','nailed','buckets','נכנס','נכנסה','כן','קלעתי','קליעה','יש','אין','סוויש','מייק','באקט','גוד'],
 miss:['miss','missed','misses','missing','outside','פספוס','פיספסתי','פיספוס','החטיא','חטאתי','החטאת','out','no','brick','off','short','long','outs','owt','aut','doubt','nope','mist','airball','airballs','bricks','החטאתי','החטאה','לא','בחוץ','פספסתי','אאוט','אווט','אוט','מיס','בריק','החוצה']};
let vOn=false,vRec=null;
const vHintText=()=>'Say a spot like "left corner", then "in" or "out". Best with headphones that have a mic';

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
/* words around a make or a miss that say nothing by themselves */
const VFILL=new Set("uh um ah oh hmm and then the a it it's its was went goes that that's got one shot from at to now ok okay again".split(' '));
const vShot=x=>VWORDS.made.includes(x)||VWORDS.miss.includes(x),vKnown=x=>vShot(x)||!!VSIDE[x]||!!VPLACE[x]||VMID.includes(x)||/^(free|throws?|foul|line|threes?|two|key|עונשין)$/.test(x);
// takes the text, or a list of the separate things that were said
function vParse(text){const w=[],starts=new Set();for(const t of [].concat(text)){starts.add(w.length);w.push(...vWords(t))}
 // "in" in the middle of ordinary talk ("I'm in the gym"), or at the edge of a longer sentence, is not a shot.
 // talkBy: how many ordinary words follow in a row on that side; null when nothing was said there
 const talkBy=(i,s)=>{let n=0;for(let j=i;;){if(s<0&&starts.has(j))return n||null;j+=s;if(j>=w.length||s>0&&starts.has(j))return n||null;if(VFILL.has(w[j]))continue;if(vKnown(w[j]))return n;n++}},
  talk=i=>{const a=talkBy(i,-1),b=talkBy(i,1);return a>0&&b>0||a===null&&b>2||b===null&&a>2};
 const out=[];
 for(let i=0;i<w.length;i++){const x=w[i];
  if((x==='free'&&/^throws?$/.test(w[i+1]||''))||x==='עונשין'||(x==='foul'&&w[i+1]==='line')){out.push({spot:'ft'});if(x!=='עונשין')i++;continue}
  const pl=VPLACE[x];
  if(pl){const near=w.slice(Math.max(0,i-2),i+3);const side=near.map(y=>VSIDE[y]).find(Boolean);let id=null;
   // "mid" belongs to this spot only if no make or miss was said in between
   const isMid=s=>{for(let j=i+s;j>=0&&j<w.length&&Math.abs(j-i)<3&&!vShot(w[j]);j+=s)if(VMID.includes(w[j]))return true;return false},mid=isMid(-1)||isMid(1);
   if(pl==='t')id=mid?'tm':'t3';
   else if(side){id={c:'c3',w:mid?'wm':'w3',s:'s3',b:'bm',p:'p',e:'wm'}[pl];id=id==='p'?'p'+side:id+side}
   if(id&&SPOTS.some(s=>s.id===id)){const last=out[out.length-1];if(!(last&&last.spot===id))out.push({spot:id});continue}}
  if(vShot(x)&&talk(i))continue;
  if(VWORDS.made.includes(x))out.push({k:1});else if(VWORDS.miss.includes(x))out.push({k:0})}
 return out}
/* One finished thing that was said, with the phone's other guesses. A short "in" is often written as another word, so when the first guess
   has no make or miss, a guess that has one is taken, and then a sound-alike, but only when nothing else was said around it */
const VLONE={and:'in',an:'in',end:'in',hand:'in',inside:'in',him:'in',ow:'out',ouch:'out',how:'out',our:'out',hour:'out',about:'out',route:'out',shout:'out',mess:'miss',mix:'miss',mike:'make',mate:'make',maid:'made'};
function vBest(guesses){const t=guesses[0]||'',w=vWords(t),has=x=>vParse(x).some(y=>'k' in y);const near=w.slice(0,-1).every(x=>vKnown(x)||VFILL.has(x));if(!w.length||w.length>3&&!near||has(t))return t;
 const g=guesses.find(has);if(g)return g;
 const l=w[w.length-1];return VLONE[l]&&near?[...w.slice(0,-1),VLONE[l]].join(' '):t}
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
let vRound=0,vOk=false,vAgainT,vQuietT,vFails=0,vEver=false,vWake=null;
function vKeepAwake(on){try{if(!on){vWake&&vWake.release();vWake=null}else if(!vWake)navigator.wakeLock&&navigator.wakeLock.request('screen').then(w=>{if(!vOn||vWake)return w.release();vWake=w;w.addEventListener('release',()=>{if(vWake===w)vWake=null})}).catch(()=>{})}catch(e){}}
// the app's sounds use a mode that has no microphone. While listening: one mode with both, so a sound between two rounds doesn't switch the microphone off
function vMicMode(on){try{if(navigator.audioSession)navigator.audioSession.type=on?'play-and-record':'ambient'}catch(e){}}
// a sound too quiet to hear keeps the phone's audio open between rounds: on some iPhones the microphone comes back deaf after it closes
let vHumO=null;function vHum(on){try{if(vHumO){vHumO.stop();vHumO=null}if(!on)return;const a=audio();if(!a)return;const o=a.createOscillator(),g=a.createGain();o.frequency.value=30;g.gain.value=.0005;o.connect(g);g.connect(a.destination);o.start();vHumO=o}catch(e){}}
function vDrop(){vRound++;clearTimeout(vAgainT);clearTimeout(vQuietT);const r=vRec;vRec=null;if(r){r.onstart=r.onresult=r.onerror=r.onend=null;try{r.abort()}catch(e){}}}
function vAgain(ms){clearTimeout(vAgainT);vAgainT=setTimeout(vListen,ms)}
const VFAR='Not hearing you. Come closer to the phone, or use headphones with a mic';
function vListen(){
 if(!vOn||document.hidden)return;if(vRec){vDrop();return vAgain(300)}                // the old round needs a moment to let go of the microphone
 vDrop();const me=vRound,r=vRec=new VSR();let said=[],deb,started=false,err='';const kept=[],last=[];
 const mine=()=>vOn&&me===vRound;
 /* logged: the shots of this round that were counted. The phone corrects itself while it listens, so when a shot changes, the old one is undone.
    After a tap on another spot, `from` and `lock` leave what was said before it as it is. */
 let logged=[],base=sel,mySel=sel,from=0,lock=0,seenT=0;
 const count=()=>{clearTimeout(deb);const tk=vParse(said);
  if(sel!==mySel){base=mySel=sel;from=seenT;lock=logged.length}
  let sp=base;const shots=[];tk.forEach((t,i)=>{if(!t.spot)shots.push({k:t.k,sp});else if(i>=from)sp=t.spot});seenT=tk.length;
  let p=lock;while(p<logged.length&&p<shots.length&&logged[p].k===shots[p].k&&logged[p].sp===shots[p].sp)p++;
  if(p<logged.length){const mineU=logged.slice(p).map(x=>x.u).filter(Boolean),top=undo.slice(undo.length-mineU.length);
   if(mineU.every((u,i)=>u===top[i])){mineU.forEach(()=>$('undo').click());logged.length=p}
   else{logged.length=Math.min(logged.length,shots.length);lock=logged.length}}
  const fresh=shots.slice(logged.length),f=[];let at=sel;
  for(const x of fresh){if(x.sp&&x.sp!==at)f.push({spot:at=x.sp});f.push({k:x.k})}
  if(sp&&sp!==at)f.push({spot:sp});
  if(f.length){const n=undo.length;vApply(f);const us=undo.slice(n);for(let i=fresh.length-1;i>=0;i--)fresh[i].u=fresh[i].sp?us.pop():null;logged.push(...fresh)}
  else if(said.length&&!tk.length)$('vhint').textContent=`Heard "${said.join(' ').trim().split(/\s+/).slice(-4).join(' ').slice(0,40)}". Say a spot, then in or out`;
  mySel=sel;if(!base&&!logged.length)base=sel};
 // the phone sometimes goes deaf without saying so: a quiet round is replaced by a new one. Not often, because every new round is a risk of its own
 const quiet=ms=>{clearTimeout(vQuietT);vQuietT=setTimeout(()=>{if(!mine())return;if(!started&&!vEver)return vGiveUp();if(!vOk){vBox(true);$('vhint').classList.add('err');$('vhint').textContent=VFAR}count();vListen()},ms)},wait=()=>quiet(vOk?60000:25000);
 r.lang='en-US';r.continuous=true;r.interimResults=true;r.maxAlternatives=5;
 r.onstart=()=>{if(!mine())return;started=vEver=true;wait()};
 r.onresult=e=>{if(!mine())return;if(!vOk){vBox(false);$('vhint').classList.remove('err')}started=vEver=vOk=true;vFails=0;
  said=[...e.results].map((x,i)=>{const t=x[0]?x[0].transcript:'';if(t.trim())last[i]=t;
   if(!x.isFinal)return last[i]||'';if(!kept[i]||kept[i].t!==t)kept[i]={t,best:t.trim()?vBest([...x].map(y=>y.transcript)):last[i]||''};return kept[i].best});
  clearTimeout(deb);if(e.results[e.results.length-1].isFinal)count();else deb=setTimeout(()=>{if(mine())count()},300);wait()};
 r.onerror=e=>{err=e.error};
 r.onend=()=>{if(!mine())return;said=said.map((t,i)=>kept[i]?t:vBest([t]));count();vRec=null;
  if(!vOk&&(err==='not-allowed'||err==='service-not-allowed'))return vGiveUp(err==='not-allowed'&&!vEver);
  // a call, Siri or another app can take the microphone for a moment: keep trying for a while
  if(err&&err!=='no-speech'&&err!=='aborted'&&++vFails>8)return vGiveUp();vAgain(err&&err!=='no-speech'?1000:150)};
 if(vEver)wait();else quiet(45000);                                                   // the first time, the phone asks for permission
 try{r.start()}catch(e){vRec=null;if(++vFails>8)vGiveUp();else vAgain(600)}}
function vGiveUp(denied){vStop();vBox(true);$('vhint').classList.add('err');$('vhint').textContent=denied?'The microphone was not allowed. Tap the button again and choose Allow, or use the box':'Listening stopped working here. Tap the button to try again, or use the box and the keyboard mic'}
function vStart(){vFails=0;vOk=false;vMicMode(true);vHum(true);vSet(true);vKeepAwake(true);$('vtext').blur();vListen()}
function vStop(){vSet(false);vDrop();vHum(false);vMicMode(false);vKeepAwake(false)}
$('voice').addEventListener('click',()=>{if(vOn)vStop();else vStart()});
addEventListener('hashchange',()=>{if(vOn&&location.hash!=='#shots'&&location.hash!=='')vStop()});
document.addEventListener('visibilitychange',()=>{if(!vOn)return;if(document.hidden){vDrop();vHum(false);vKeepAwake(false)}else{vMicMode(true);vHum(true);vKeepAwake(true);vAgain(300)}});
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
$('voice').hidden=!vCanListen;vBox(!vCanListen);$('vhint').textContent=vCanListen?'Tap the button once and put the phone down. Say a spot like "left corner", then "in" or "out". Best with headphones that have a mic':'Tap the box, then the mic under the keyboard. Say a spot like "left corner", then "in" or "out". Best with headphones that have a mic';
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

