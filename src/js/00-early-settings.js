var SET={sound:true,shot:true,anim:true,rest:1,ready:5};
try{Object.assign(SET,JSON.parse(localStorage.getItem('settings-v1')||'{}'))}catch(e){}
try{var sk=localStorage.getItem('skin-v1');if(sk==='street'&&!localStorage.getItem('arena-v1'))sk='arena';localStorage.setItem('arena-v1','1');if(!localStorage.getItem('minimal-v1')){sk='minimal';localStorage.setItem('minimal-v1','1');localStorage.setItem('skin-v1',sk)}if(sk)document.documentElement.setAttribute('data-skin',sk)}catch(e){}
function saveSet(){try{localStorage.setItem('settings-v1',JSON.stringify(SET))}catch(e){}}
