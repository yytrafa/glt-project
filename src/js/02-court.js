/* ---------- court ---------- */
function drawCourt(per){
 $('spots').innerHTML=SPOTS.map(s=>{const p=per[s.id];const c=color(p.m,p.a);const ink=inkOn(p.m,p.a);
  return `<g class="spot${sel===s.id?' sel':''}" data-id="${s.id}" tabindex="0" role="button" aria-label="${s.n}, ${pctTxt(p.m,p.a)}">
  <circle class="ring" cx="${s.x}" cy="${s.y}" r="7.3"/>
  <circle class="dot" cx="${s.x}" cy="${s.y}" r="5.9" fill="${c}"/>
  <text x="${s.x}" y="${s.y}" fill="${ink}">${p.a?pct(p.m,p.a)+'%':'–'}</text></g>`}).join('');
}

