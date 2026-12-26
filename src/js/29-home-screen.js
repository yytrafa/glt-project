/* ---------- "Open as an app": how to add GLT to the home screen (standalone website, phones only) ----------
   Hidden when GLT already runs from the home screen. A page in a browser cannot tell that it was also added there,
   so "I already added it" puts the button away on that browser. The pictures are in site/home/ and load only when the guide opens. */
const HSK='home-screen-v1';let hsPrompt=null;
const hsUA=navigator.userAgent,hsIOS=/iPhone|iPod/.test(hsUA),hsAndroid=/Android/.test(hsUA);
const hsInApp=/Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|Bytedance|Snapchat|Threads|Barcelona/i.test(hsUA);
const hsInstalled=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
function hsShow(){
 let off=false;try{off=!!localStorage.getItem(HSK)}catch(e){}
 const on=(hsIOS||hsAndroid)&&!(window.claude&&claude.use)&&!hsInstalled()&&!off;
 $('hsgate').hidden=$('hsmain').hidden=!on;
}
function hsSteps(){
 if(hsIOS)return[
  ...(hsInApp?[[1,'Tap the three dots at the top'],[2,'Tap <b>Open in external browser</b>']]:[]),
  [3,'Tap the Share button','In Safari it can be at the bottom of the screen, or behind the three dots'],
  [4,'Tap <b>View More</b>','Don\'t see it? Scroll down in the same menu'],
  [5,'Tap <b>Add to Home Screen</b>, then <b>Add</b>','Now open GLT from its icon on your home screen']];
 return[
  ...(hsInApp?[[0,'Tap the three dots at the top, then <b>Open in browser</b>']]:[]),
  [0,'Tap the three dots at the top of the browser'],
  [0,'Tap <b>Add to Home screen</b>','It can also be called Install app'],
  [0,'Tap <b>Install</b> or <b>Add</b>','Now open GLT from its icon on your home screen']];
}
function hsOpen(){
 // on an iPhone the home screen app has its own storage: what a guest logged in the browser stays in the browser
 const keep=hsIOS&&!acct&&guestHasData();
 $('hsbody').innerHTML=`${keep?'<p class="hskeep">The app on your home screen starts empty. To keep your shots, first create an account in Settings, then log in there.</p>':''}
  <ol class="hsteps">${hsSteps().map(([pic,t,s],i)=>`<li><div class="hst"><b class="hsn">${i+1}</b><span>${t}${s?`<small>${s}</small>`:''}</span></div>${pic?`<img src="home/${pic}.webp" width="600" height="659" alt="">`:''}</li>`).join('')}</ol>
  <button type="button" class="hsdone" id="hsdone">I already added it</button>`;
 $('hsdone').addEventListener('click',()=>{try{localStorage.setItem(HSK,'1')}catch(e){}hsClose();hsShow()});
 $('hsheet').hidden=false;document.body.classList.add('gated');$('hsheet').querySelector('.vscard').scrollTop=0;$('hsx').focus();
}
function hsClose(){$('hsheet').hidden=true;if($('gate').hidden)document.body.classList.remove('gated')}
for(const id of ['hsgate','hsmain'])$(id).addEventListener('click',async()=>{
 if(!hsPrompt)return hsOpen();
 const p=hsPrompt;hsPrompt=null;try{await p.prompt()}catch(e){hsOpen()}   // Android can add it in one tap
});
$('hsx').addEventListener('click',hsClose);
$('hsheet').addEventListener('click',e=>{if(e.target===$('hsheet'))hsClose()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('hsheet').hidden)hsClose()});
addEventListener('beforeinstallprompt',e=>{if(!hsAndroid)return;e.preventDefault();hsPrompt=e});
addEventListener('appinstalled',()=>{try{localStorage.setItem(HSK,'1')}catch(e){}hsClose();hsShow()});
hsShow();
