let place='gym';try{if(localStorage.getItem('workout-place-v1')==='home')place='home'}catch(e){}
const usesPlace=pid=>!pid.startsWith('bh')&&!pid.startsWith('sh')&&!pid.startsWith('rc')&&pid!=='custom';
// the exercise as it should be shown now, home or gym
function eff(pid,id,e){const h=place==='home'&&usesPlace(pid)&&HOMEX[id];return h?{...e,n:h.n,d:h.d||e.d,w:h.w||e.w}:e}
