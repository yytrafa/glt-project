/* ---------- voice counting ---------- */
const VWORDS={made:['in','make','made','makes','swished','סל','בפנים','נכנסו','קליעה','yes','good','swish','bucket','money','cash','nice','inn','en','ian','yin','een','ins','swoosh','swishes','splash','scored','nailed','buckets','נכנס','נכנסה','כן','קלעתי','קליעה','יש','אין','סוויש','מייק','באקט','גוד'],
 miss:['miss','missed','misses','missing','outside','פספוס','פיספסתי','פיספוס','החטיא','חטאתי','החטאת','out','no','brick','off','short','long','outs','owt','aut','doubt','nope','mist','airball','airballs','bricks','החטאתי','החטאה','לא','בחוץ','פספסתי','אאוט','אווט','אוט','מיס','בריק','החוצה']};
let VD=null,vOn=false,vRec=null,vWired=false;
try{if(window.claude&&claude.use)claude.use('dictation').then(d=>{VD=d}).catch(()=>{})}catch(e){}
const vHintText=()=>SET.vlang==='he-IL'?'Say a spot like "פינה שמאל", then "נכנס" or "החטאתי"':'Say a spot like "left corner", then "in" or "out"';

/* spot names by voice: side + place (+ "mid" for mid-range) */
const VSIDE={left:'l',שמאל:'l',שמאלית:'l',משמאל:'l',right:'r',ימין:'r',ימנית:'r',מימין:'r'};
const VPLACE={corner:'c',פינה:'c',בפינה:'c',wing:'w',כנף:'w',בכנף:'w',slot:'s',סלוט:'s',baseline:'b',בייסליין:'b',בסיס:'b',block:'p',בלוק:'p',post:'p',elbow:'e',מרפק:'e',top:'t',טופ:'t',למעלה:'t'};
const VMID=['mid','midrange','middle','מיד','מידריינג','בינוני','חצי'];
/* what dictation often writes instead of a spot name; the loose ones count only right after "left" or "right" */
const VFIX={lefts:'left',lift:'left',rights:'right',write:'right',rite:'right',corners:'corner',korner:'corner',coroner:'corner',wings:'wing',slots:'slot',blocks:'block',vaseline:'baseline',baselines:'baseline',freethrow:'free throw',freethrows:'free throw'};
const VLOOSE={quarter:'corner',owner:'corner',win:'wing',ring:'wing',king:'wing',swing:'wing',when:'wing',slut:'slot',lot:'slot',blog:'block',black:'block',bass:'baseline'};
function vWords(text){const t=String(text).toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'').normalize('NFC').replace(/-/g,' ').replace(/[^\p{L}\p{N}\s']/gu,' ').replace(/\b(base|bass) line\b/g,'baseline').replace(/\bair balls?\b/g,'airball').replace(/\b(free|three|3) (through|threw|flow|throws?)\b/g,'free throw');
 const w=[];for(const x of t.split(/\s+/).filter(Boolean)){
  if(/^(?:in|out|make|miss){2,}$/.test(x)){w.push(...x.match(/in|out|make|miss/g));continue}
  const y=VSIDE[w[w.length-1]]&&VLOOSE[x]||(['write','rite','lift'].includes(x)?x:VFIX[x]||x);w.push(...y.split(' '))}
 return w.map((x,i)=>['write','rite','lift'].includes(x)&&VPLACE[VLOOSE[w[i+1]]||w[i+1]]?VFIX[x]:x)}
function vParse(text){const w=vWords(text);const out=[];
 for(let i=0;i<w.length;i++){const x=w[i];
  if((x==='free'&&/^throws?$/.test(w[i+1]||''))||x==='עונשין'||(x==='foul'&&w[i+1]==='line')){out.push({spot:'ft'});if(x!=='עונשין')i++;continue}
  const pl=VPLACE[x];
  if(pl){const near=w.slice(Math.max(0,i-2),i+3);const side=near.map(y=>VSIDE[y]).find(Boolean);const mid=near.some(y=>VMID.includes(y));let id=null;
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
function vFNext(){const k=vFQ.shift();const f=$('vfeed');if(!k){vFBusy=false;vFT=setTimeout(()=>f.classList.remove('show'),1600);return}vFBusy=true;clearTimeout(vFT);
 f.className='vfeed '+k;f.textContent=k==='make'?'Make':k==='miss'?'Miss':'Pick a spot first';void f.offsetWidth;f.classList.add('show','pop');setTimeout(vFNext,vFQ.length?650:250)}
function vSet(on,msg){vOn=on;$('voice').setAttribute('aria-pressed',on);$('voice').classList.toggle('live',on);$('vlabel').textContent=on?'Listening… tap to stop':'Tap to count by voice';$('vhint').textContent=msg!=null?msg:(on?vHintText():'')}
function vHear(text){if(vApply(vParse(text)))return;if(!sel){vSet(vOn,'Say a spot first, like "left corner"');return}
 const ws=String(text).toLowerCase().replace(/[^\p{L}\s']/gu,' ').split(/\s+/).filter(Boolean);let m=0,x=0;
 for(const w of ws){if(VWORDS.made.includes(w))m++;else if(VWORDS.miss.includes(w))x++}
 for(let i=0;i<m;i++)$('hit').click();for(let i=0;i<x;i++)$('miss').click();
 if(m||x)$('vhint').textContent=`Heard "${text.trim().slice(0,40)}": ${m?m+' made':''}${m&&x?', ':''}${x?x+' missed':''}`}
const vIOSOther=/CriOS|FxiOS|EdgiOS|OPiOS/.test(navigator.userAgent);
const vNoMsg=()=>vIOSOther?'Chrome on iPhone can\'t do speech recognition. Open the app in Safari to count by voice, or use the Made and Missed buttons':'Voice counting works in Chrome on a computer or Android, in Safari, and in the Claude desktop app. Here, use the Made and Missed buttons';
const vIsIOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const vInApp=vIsIOS&&(!/Safari\//.test(navigator.userAgent)||vIOSOther);
let vStartT=null;
function vFallback(msg){vSet(false,msg);$('vkb').hidden=false;$('vlabel').textContent='Try the mic button again'}
const vAppMsg=()=>vIsIOS&&!vInApp?'Listening didn\'t start in this browser, so use the box: tap it, then the mic under the keyboard':vIsIOS?'Inside the Claude app on iPhone a page can\'t open the microphone by itself, so use the box: tap it, then the mic under the keyboard. In Safari the button works':'This browser can\'t listen from a button. Use the box: tap it, then the mic on your keyboard';
function vStart(){
 if(VD){if(!vWired){vWired=true;VD.onFinal(({text})=>vHear(text));VD.onPartial(({text})=>{if(vOn)$('vhint').textContent='… '+text});VD.onState(({state,reason})=>{if(state==='idle'&&vOn){vSet(false,reason==='hidden'?'Voice stopped when the app went to the background':'')}})}
  vSet(true);VD.start().catch(e=>{if(String(e&&e.message||e).includes('not_granted'))vSet(false,'The microphone was not allowed, so voice counting is off');else vFallback(vAppMsg())});return}
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR||vInApp){vFallback(vAppMsg());return}
 vRec=new SR();vRec.lang=SET.vlang||'en-US';vRec.continuous=true;vRec.interimResults=false;
 vRec.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal)vHear(e.results[i][0].transcript)};
 vRec.onstart=()=>{clearTimeout(vStartT)};
 vRec.onerror=e=>{clearTimeout(vStartT);if(e.error==='no-speech'||e.error==='aborted')return;if(e.error==='not-allowed'&&!vIsIOS)vSet(false,'The microphone was not allowed. Allow it for this page and tap the button again');else vFallback(vAppMsg())};
 vRec.onend=()=>{if(vOn)try{vRec.start()}catch(x){vSet(false)}};
 try{vRec.start();vSet(true);clearTimeout(vStartT);vStartT=setTimeout(()=>{if(vOn){try{vRec.stop()}catch(x){}vFallback(vAppMsg())}},4000)}catch(x){vFallback(vAppMsg())}}
function vStop(){vSet(false);try{VD&&VD.stop()}catch(e){}try{vRec&&vRec.stop()}catch(e){}}
$('voice').addEventListener('click',()=>{if(vOn)vStop();else vStart()});
addEventListener('hashchange',()=>{if(vOn&&location.hash!=='#shots'&&location.hash!=='')vStop()});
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
$('voice').hidden=true;$('vkb').hidden=false;$('vhint').textContent=SET.vlang==='he-IL'?'Tap the box, then the mic under the keyboard. Say a spot like "פינה שמאל", then "נכנס" or "החטאתי"':'Tap the box, then the mic under the keyboard. Say a spot like "left corner", then "in" or "out"';
for(const ev of ['input','keyup','change','compositionend'])$('vtext').addEventListener(ev,()=>{$('vtext').scrollLeft=$('vtext').scrollWidth;clearTimeout(vDeb);vDeb=setTimeout(vFromText,600)});
setInterval(()=>{if(document.activeElement===$('vtext'))vFromText()},1500);
$('vtext').addEventListener('blur',()=>{clearTimeout(vDeb);vFromText()});
$('vclear').addEventListener('click',()=>{$('vtext').value='';vDone=0;vLastSpot=null;vSeen='';$('vhint').textContent='Cleared';$('vtext').focus()});


document.querySelectorAll('[data-step]').forEach(b=>b.addEventListener('click',()=>{const i=$(b.dataset.step);i.value=Math.max(+i.min,(+i.value||0)+(+b.dataset.d))}));
$('addset').addEventListener('click',()=>{
 if(!sel)return;const m=Math.floor(+$('sm').value),a=Math.floor(+$('sa').value);
 if(!(a>=1)||!(m>=0))return flash('You need at least one attempt',1);
 if(m>a)return flash('Makes can\'t be more than attempts',1);
 if(a>500)return flash('Too many attempts for one set',1);
 add(sel,m,a);undo.push({d:today(),id:sel,m,a});render();flash(`Set added: ${m} of ${a}`);
});
$('undo').addEventListener('click',()=>{const u=undo.pop();if(!u)return;
 const v=sessions[u.d];const x=v&&v.shots[u.id];if(x){x.m-=u.m;x.a-=u.a;if(x.a<=0)delete v.shots[u.id];if(!Object.keys(v.shots).length)delete sessions[u.d];persist(u.d)}
 if(u.sk){try{STK=JSON.parse(u.sk)}catch(e){}stkSave()}
 render();flash('Last entry undone')});
document.querySelector('.range').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;range=b.dataset.r;render()});
$('bars').addEventListener('click',e=>{const b=e.target.closest('.bar');if(!b)return;sel=b.dataset.id;render();document.querySelector('.courtbox').scrollIntoView({behavior:'smooth',block:'start'})});
$('hist').addEventListener('click',e=>{const b=e.target.closest('[data-del]');if(!b)return;
 if(!b.classList.contains('armed')){b.classList.add('armed');b.textContent='Sure?';setTimeout(()=>{if(b.isConnected){b.classList.remove('armed');b.textContent='Delete'}},3000);return}
 const d=b.dataset.del;delete sessions[d];dirty.add(d);undo=undo.filter(u=>u.d!==d);persist(d);render();flash('Session deleted')});

const ro=new ResizeObserver(()=>drawTrend());ro.observe($('trend'));

