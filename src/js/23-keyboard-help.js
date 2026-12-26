/* ---------- how to use keyboard dictation, by device ---------- */
const VDEV=(()=>{const u=navigator.userAgent||'';if(/iPad/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1))return 'ipad';if(/iPhone|iPod/.test(u))return 'iphone';if(/Android/.test(u))return 'android';if(/Macintosh/.test(u))return 'mac';if(/Windows/.test(u))return 'windows';return 'iphone'})();
const KB=(where)=>{const mic=`<g class="vsmic"><circle r="11"/><rect x="-3" y="-7" width="6" height="9" rx="3" fill="#fff"/><path d="M-6 0a6 6 0 0 0 12 0M0 6v3" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>`;
 const keys=[];for(let r=0;r<3;r++)for(let c=0;c<10;c++)keys.push(`<rect x="${12+c*22.6}" y="${30+r*26}" width="18" height="20" rx="4"/>`);
 const pos={iphone:[222,140],ipad:[178,112],android:[30,118]}[where];
 return `<svg viewBox="0 0 250 152" class="vskb"><rect x="2" y="2" width="246" height="148" rx="14" class="vsbg"/><rect x="8" y="5" width="234" height="18" rx="6" class="vsbar"/><g class="vskeys">${keys.join('')}<rect x="60" y="108" width="${where==='ipad'?100:130}" height="20" rx="4"/></g><g transform="translate(${pos[0]} ${pos[1]})">${mic}<circle r="16" class="vsring"/></g>${where==='android'?`<g transform="translate(222 14) scale(.75)">${mic}</g>`:''}</svg>`};
const VHOW={
 iphone:{n:'iPhone',pic:()=>KB('iphone'),steps:['Tap the voice box in the app','Tap the <b>mic</b> under the keyboard, bottom right','Say a spot, then “in” or “out” after every shot','Tap the mic again to stop'],fix:'No mic? Go to <b>Settings › General › Keyboard</b> and turn on <b>Enable Dictation</b>. Still missing: <b>Settings › Screen Time › Content & Privacy Restrictions › Allowed Apps</b> and turn on Dictation.'},
 ipad:{n:'iPad',pic:()=>KB('ipad'),steps:['Tap the voice box in the app','Tap the <b>mic</b> on the keyboard, next to the space bar (on a floating keyboard bar it sits on the right)','Say a spot, then “in” or “out” after every shot','Tap the mic again to stop'],fix:'No mic? Go to <b>Settings › General › Keyboard</b> and turn on <b>Enable Dictation</b>. With a hardware keyboard, press the 🌐 key twice.'},
 android:{n:'Android',pic:()=>KB('android'),steps:['Tap the voice box in the app','Tap the <b>mic</b>: bottom left on a Samsung keyboard, top right on the Google keyboard (Gboard)','Say a spot, then “in” or “out” after every shot','Tap the mic again to stop'],fix:'No mic? On Gboard, open <b>Settings › System › Keyboard › Gboard › Voice typing</b> and turn on <b>Use voice typing</b>. On a Samsung keyboard, open its settings and pick Samsung under <b>Voice input</b>.'},
 mac:{n:'Mac',pic:()=>`<div class="vskey"><span>fn</span><span>fn</span></div>`,steps:['Click the voice box in the app','Press <b>fn</b> (🌐) twice, or the mic key (F5)','Say a spot, then “in” or “out” after every shot','Press <b>fn</b> again or Esc to stop'],fix:'Nothing happens? Go to <b>System Settings › Keyboard</b> and turn on <b>Dictation</b>.'},
 windows:{n:'Windows',pic:()=>`<div class="vskey"><span>⊞ Win</span><span>H</span></div>`,steps:['Click the voice box in the app','Press <b>Windows key + H</b>','Say a spot, then “in” or “out” after every shot','Press Windows key + H again to stop'],fix:'Nothing happens? Go to <b>Settings › Privacy & security › Speech</b> and turn on online speech recognition.'}};
let vsDev=VDEV;
function vsDraw(){$('vstabs').innerHTML=Object.entries(VHOW).map(([k,v])=>`<button data-vd="${k}" aria-pressed="${k===vsDev}">${v.n}${k===VDEV?' · yours':''}</button>`).join('');
 const v=VHOW[vsDev];$('vsbody').innerHTML=`<div class="vspic">${v.pic()}</div><ol class="tsteps vssteps">${v.steps.map(x=>`<li><span>${x}</span></li>`).join('')}</ol>
 <p class="vsfix">${v.fix}</p><p class="vsfix">Make sure your keyboard is set to <b>English</b>.</p>`;
 $('vstabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{vsDev=b.dataset.vd;vsDraw()})}
$('vhowt').innerHTML='<span class="vlong">How to use the mic</span><span class="vshort">Mic help</span>';$('vsay').addEventListener('click',()=>{const o=$('vsaylist').hidden;$('vsaylist').hidden=!o;$('vsay').setAttribute('aria-expanded',o)});
$('vhow').addEventListener('click',()=>{vsDev=VDEV;vsDraw();$('vsheet').hidden=false;document.body.classList.add('gated');$('vsx').focus()});
const vsClose=()=>{$('vsheet').hidden=true;document.body.classList.remove('gated')};
$('vsx').addEventListener('click',vsClose);$('vsheet').addEventListener('click',e=>{if(e.target.id==='vsheet')vsClose()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('vsheet').hidden)vsClose()});

