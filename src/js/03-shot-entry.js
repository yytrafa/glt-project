/* ---------- entry panel ---------- */
function drawEntry(per){
 const s=SPOTS.find(x=>x.id===sel);
 for(const b of ['hit','miss','addset'])$(b).disabled=!s;
 document.querySelector('.entry').classList.toggle('nosel',!s);
 if(!s){$('sname').textContent='Pick a spot';$('ssub').textContent='Tap one of the spots on the court';$('spct').textContent='–';$('sfrac').textContent='';}
 else{const p=per[s.id];$('sname').textContent=s.n;$('ssub').textContent=TYPE[s.t]+' · '+rangeName();$('spct').textContent=pctTxt(p.m,p.a);$('sfrac').textContent=p.a?`${p.m} of ${p.a}`:'No shots in this range yet';}
 $('undo').disabled=!undo.length;
 const t=sessions[today()];const tt=t?sessTotals(t):{m:0,a:0};
 $('todayline').innerHTML=tt.a?`Today: <b>${tt.m} of ${tt.a}</b> (${pctTxt(tt.m,tt.a)})`:'No shots logged today yet';
}
function rangeName(){return{today:'Today','7':'Last 7 days','30':'Last 30 days',all:'All time'}[range]}

