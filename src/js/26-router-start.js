/* ---------- views ---------- */
function route(){
 const h=location.hash,pm=h.match(/^#w-([a-zA-Z]+)$/),pp=pm&&PROGRAMS.find(x=>x.id===pm[1]);
 const w=h==='#workouts'||h==='#handling'||h==='#build'||!!pp;
 if(!pp)wview=h==='#build'?'build':'menu';
 if(pp){prog=pp.id;wtab=tabOf(pp.id)}else if(h==='#handling')wtab='handling';
 const tab=w?(h==='#build'||(pp&&pp.id==='custom')?'build':'workouts'):'shots';
 $('menu').hidden=!!pp;$('progview').hidden=!pp;
 const sts=h==='#settings',ply=h==='#player'||h==='#badges';$('v-shots').hidden=w||sts||ply;$('v-workouts').hidden=!w;$('v-settings').hidden=!sts;$('v-player').hidden=!ply;if(sts)$('gear').setAttribute('aria-current','page');else $('gear').removeAttribute('aria-current');
 for(const t of ['shots','workouts','build','player']){const el=$('t-'+t);if((ply?t==='player':t===tab)&&location.hash!=='#settings')el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')}
 const H={shots:['Shot tracker','Tap a spot on the court and log how many went in'],workouts:['Workouts','Pick what you want to train today'],build:['Build a workout','Answer a few questions and get a workout made for today'],settings:['Settings',''],player:['My player','']}[sts?'settings':ply?'player':tab];
 $('htitle').textContent=H[0];$('hsub').textContent=H[1];
 const cu=pp&&pp.id==='custom';$('backlink').href=cu?'#build':'#workouts';
 $('backlink').textContent=cu?'← Build another workout':'← All workouts';
 $('wfoot').hidden=h==='#build';
 if(sts)drawSettings();else if(ply){drawPlayer();avSync()}else if(w)wrender();else drawTrend();
 if(route.last!==h){const moved=route.last!==undefined;route.last=h;if(w||moved)scrollTo(0,0)}
}
addEventListener('hashchange',route);

/* ---------- reload keeps place ---------- */
const hot=window.claude?.hot;
hot?.snapshot?.(()=>({sel,range}));
function start(d){if(d&&SPOTS.some(s=>s.id===d.sel))sel=d.sel;if(d&&['today','7','30','all'].includes(d.range))range=d.range;render();drawStatic();wrender();route()}

loadLocal();avLoad();drawChip();
if(hot?.ready)hot.ready(start);else start(hot?.data??{});

