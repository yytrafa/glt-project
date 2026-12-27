/* ---------- the player figure: a blocky 3D character drawn on a canvas, no libraries ----------
   The body is a list of parts. A part is a stack of rounded blocks (segments), bottom to top. x is right, y up, z toward the viewer.
   Parts never cut through each other, so for any angle there is a correct back-to-front order; where one wraps another (a cap on a head), the later one wins. */
const pfRgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const pfMul=(h,k)=>`rgb(${pfRgb(h).map(v=>Math.min(255,Math.round(v*k))).join(',')})`;
const PF_LIGHT=[-.36,.72,.6];
// outline of a rounded rectangle, with the outward direction of every side
function pfRing(w,d,r){r=Math.min(r,w/2-.001,d/2-.001);const pts=[],K=3;
 for(const [sx,sz,a0] of [[1,1,0],[-1,1,90],[-1,-1,180],[1,-1,270]])for(let i=0;i<=K;i++){const a=(a0+i*90/K)*Math.PI/180;pts.push([sx*(w/2-r)+r*Math.cos(a),sz*(d/2-r)+r*Math.sin(a)])}
 return pts}
function pfBounds(p){if(p.box)return p.box;let y=p.y,x=0,z0=1e9,z1=-1e9;for(const s of p.segs){x=Math.max(x,Math.max(s.w,s.w1||0)/2);const d=Math.max(s.d,s.d1||0)/2;z0=Math.min(z0,p.z-d);z1=Math.max(z1,p.z+d);y+=s.h}
 let y0=p.y,y1=y;
 if(p.turn){const {a,py}=p.turn,c=Math.cos(a),s=Math.sin(a),q=[];for(const Y of [y0,y1])for(const Z of [z0,z1])q.push([py+(Y-py)*c-Z*s,(Y-py)*s+Z*c]);y0=Math.min(...q.map(v=>v[0]));y1=Math.max(...q.map(v=>v[0]));z0=Math.min(...q.map(v=>v[1]));z1=Math.max(...q.map(v=>v[1]))}
 return[p.x-x,p.x+x,y0,y1,z0,z1]}
function pfOrder(parts,v){const n=parts.length,B=parts.map(pfBounds),after=parts.map(()=>new Set());
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let r=0,sep=false;
  for(let k=0;k<3;k++){const a=B[i],b=B[j];let s=0;if(a[k*2+1]<=b[k*2]+.03)s=1;else if(b[k*2+1]<=a[k*2]+.03)s=-1;if(!s)continue;sep=true;const w=s*v[k];if(Math.abs(w)>Math.abs(r))r=w}
  if(!sep||r>0)after[j].add(i);else if(r<0)after[i].add(j)}
 const out=[],left=new Set(parts.keys());
 while(left.size){let pick=null;for(const i of left){let ok=true;for(const k of after[i])if(left.has(k)){ok=false;break}if(ok){pick=i;break}}if(pick==null)pick=left.values().next().value;left.delete(pick);out.push(parts[pick])}
 return out}
/* o: {yaw,pitch,scale,cx,cy (screen),y (height shown at cy)} */
function pfDraw(c,parts,o){
 const cy=Math.cos(o.yaw),sy=Math.sin(o.yaw),cp=Math.cos(o.pitch),sp=Math.sin(o.pitch),S=o.scale;
 const dir=(x,y,z)=>{const X=x*cy+z*sy,Z=-x*sy+z*cy;return[X,y*cp-Z*sp,y*sp+Z*cp]};
 const at=(x,y,z)=>{const q=dir(x,y-o.y,z);return[o.cx+S*q[0],o.cy-S*q[1]]};
 const view=[-sy*cp,sp,cy*cp];
 const light=q=>Math.max(.5,Math.min(1.08,.7+.4*(q[0]*PF_LIGHT[0]+q[1]*PF_LIGHT[1]+q[2]*PF_LIGHT[2])));
 c.lineJoin='round';
 for(const p of pfOrder(parts,view)){
  if(p.draw){p.draw(c,at,S,dir);continue}
  const t=p.turn,ca=t?Math.cos(t.a):1,sa=t?Math.sin(t.a):0,py=t?t.py:0;
  const P=(x,y,z)=>at(p.x+x,py+(y-py)*ca-(p.z+z)*sa,(y-py)*sa+(p.z+z)*ca),N=(x,y,z)=>dir(x,y*ca-z*sa,y*sa+z*ca);
  const poly=(q,col,k)=>{c.beginPath();q.forEach((a,i)=>i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]));c.closePath();
   if(Array.isArray(col)){const g=c.createLinearGradient((q[2][0]+q[3][0])/2,(q[2][1]+q[3][1])/2,(q[0][0]+q[1][0])/2,(q[0][1]+q[1][1])/2);col.forEach((h,i)=>g.addColorStop(i/(col.length-1),pfMul(h,k)));c.fillStyle=g}else c.fillStyle=pfMul(col,k);
   c.fill();c.strokeStyle=c.fillStyle;c.lineWidth=.7;c.stroke()};
  const up=N(0,1,0),segs=[];let y=p.y;for(const s of p.segs){segs.push([s,y,y+s.h]);y+=s.h}
  if(up[2]<0)segs.reverse();
  for(const [s,y0,y1] of segs){
   const w1=s.w1??s.w,d1=s.d1??s.d,r=s.r??.16,A=pfRing(s.w,s.d,r),B=pfRing(w1,d1,Math.min(r,r*Math.min(w1/s.w,d1/s.d)+.02)),n=A.length;
   for(let i=0;i<n;i++){const j=(i+1)%n,ex=A[j][0]-A[i][0],ez=A[j][1]-A[i][1],L=Math.hypot(ex,ez);if(L<.004)continue;
    const nx=ez/L,nz=-ex/L,lean=((nx*(A[i][0]-B[i][0])+nz*(A[i][1]-B[i][1])))/s.h,m=Math.hypot(1,lean),q=N(nx/m,lean/m,nz/m);
    if(q[2]<=0)continue;
    const k=light(q),Q=[P(A[i][0],y0,A[i][1]),P(A[j][0],y0,A[j][1]),P(B[j][0],y1,B[j][1]),P(B[i][0],y1,B[i][1])];
    poly(Q,s.back&&nz<-.2?s.back:s.c,k);
    // a picture on a flat side, in units of 1/100 of a block, from the top left corner of the whole side
    const side=nz>.99?'f':nz<-.99?'b':nx>.99?'r':nx<-.99?'l':null,art=side&&s.art&&s.art[side];
    if(art){const f=side==='f'||side==='b',W=f?s.w:s.d,sg=side==='f'||side==='l'?1:-1,x0=f?-sg*W/2:(side==='r'?w1/2:-w1/2),z0=f?(side==='f'?d1/2:-d1/2):-sg*W/2;
     const o0=P(x0,y1,z0),ox=f?P(x0+sg,y1,z0):P(x0,y1,z0+sg),oy=P(f?x0:(side==='r'?s.w/2:-s.w/2)*1,y0,f?(side==='f'?s.d/2:-s.d/2):z0);
     c.save();c.beginPath();Q.forEach((a,i)=>i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]));c.closePath();c.clip();
     c.transform((ox[0]-o0[0])/100,(ox[1]-o0[1])/100,(oy[0]-o0[0])/(100*s.h),(oy[1]-o0[1])/(100*s.h),o0[0],o0[1]);
     art(c,W*100,s.h*100,h=>pfMul(h,k));c.restore()}}
   const cap=(R,Y,q)=>{if(q[2]<=.001)return;const k=light(q);poly(R.map(a=>P(a[0],Y,a[1])),s.top||(Array.isArray(s.c)?s.c[0]:s.c),k)};
   cap(B,y1,up);cap(A,y0,up.map(v=>-v))}}
}
/* ---------- drawings on the clothes ---------- */
const PA={
 rect:(c,x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)},
 poly:(c,q,f)=>{c.beginPath();q.forEach((a,i)=>i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]));c.closePath();c.fillStyle=f;c.fill()},
 line:(c,q,f,w)=>{c.beginPath();q.forEach((a,i)=>i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]));c.strokeStyle=f;c.lineWidth=w;c.lineCap='round';c.stroke()},
 dot:(c,x,y,r,f)=>{c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=f;c.fill()},
 text:(c,t,x,y,size,f,edge)=>{c.font=`800 ${size}px "Barlow Condensed",Oswald,"Arial Narrow",Arial,sans-serif`;c.textAlign='center';c.textBaseline='middle';if(edge){c.strokeStyle=edge;c.lineWidth=size/9;c.lineJoin='round';c.strokeText(t,x,y)}c.fillStyle=f;c.fillText(t,x,y)},
 stars:(c,w,h,S,seed)=>{let s=seed||7;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<Math.round(w*h/420);i++){const x=r()*w,y=r()*h,q=r();PA.dot(c,x,y,q>.85?2.6:1.3,S(q>.7?'#ffffff':q>.4?'#9be7ff':'#ff9bea'))}},
 flames:(c,w,h,S)=>{for(const [f,k] of [['#ff5a1f',1],['#ffb020',.66],['#fff0a0',.34]]){c.beginPath();c.moveTo(-5,h+5);const n=6;for(let i=0;i<n;i++){const x=w*i/n,m=w/n,H=h*k*(i%2?.62:.95);c.quadraticCurveTo(x+m*.1,h-H*.5,x+m*.55,h-H);c.quadraticCurveTo(x+m*.6,h-H*.45,x+m,h-h*k*.22)}c.lineTo(w+5,h+5);c.closePath();c.fillStyle=S(f);c.fill()}},
 skyline:(c,w,h,S,base)=>{let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let x=0;x<w;){const b=14+r()*16,t=20+r()*48;PA.rect(c,x,h-t,b,t,S(base));for(let i=x+4;i<x+b-4;i+=6)for(let j=h-t+5;j<h-4;j+=9)if(r()>.45)PA.rect(c,i,j,3,4,S('#ffe27a'));x+=b+1}},
 camo:(c,w,h,S,cols)=>{let s=5;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<w*h/520;i++){c.beginPath();c.ellipse(r()*w,r()*h,8+r()*12,5+r()*7,r()*3,0,7);c.fillStyle=S(cols[i%cols.length]);c.fill()}},
 dye:(c,w,h,S)=>{const cols=['#ff5d8f','#ffb020','#3ddc84','#38bdf8','#a78bfa'];for(let R=190,i=0;R>8;R-=17,i++)PA.dot(c,w/2,h/2,R,S(cols[i%5]))}};
/* ---------- looks: free to change ---------- */
const PSKIN=['#ffe0c2','#f6c9a0','#e5ab7c','#c98a5a','#a86a3f','#824d2b','#5f3720','#432616'];
const PHAIRC=['#17120f','#3b2417','#6f4424','#a9743c','#e2bb6a','#b23a2a','#8d8d92','#3d7bfd','#ff5da2','#3ddc84'];
const PHAIR=[['buzz','Buzz'],['fade','Fade'],['short','Short'],['curls','Curls'],['afro','Afro'],['braids','Braids'],['long','Long'],['tail','Ponytail'],['bun','Bun'],['bald','Bald']];
const PFACE=[['smile','Smile'],['focus','Locked in'],['grin','Big smile'],['cool','Smirk']];
const PLOOK={skin:3,hair:'fade',hairc:0,face:'smile',num:11};
function pfFace(k,g,skin){return (c,w,h,S)=>{const m=w/2,ink=S('#1b1414'),y=62;
 for(const s of [-1,1]){const x=m+s*24;c.beginPath();c.ellipse(x,y,k==='focus'?9.5:10.5,k==='focus'?10:13.5,0,0,7);c.fillStyle=S('#ffffff');c.fill();
  PA.dot(c,x+(k==='cool'?3:0),y+1.5,6.8,ink);PA.dot(c,x+2.4,y-1.8,2.2,S('#ffffff'));
  const b=k==='focus'?[[x-s*12,y-11],[x+s*13,y-19]]:k==='cool'&&s>0?[[x-12,y-22],[x+13,y-25]]:[[x-s*11,y-19],[x+s*12,y-20]];PA.line(c,b,ink,5)}
 PA.line(c,[[m-3,81],[m+4,81]],S(pfShade(skin,.78)),4);
 if(k==='grin'){c.beginPath();c.moveTo(m-20,92);c.quadraticCurveTo(m,94,m+20,92);c.quadraticCurveTo(m+15,114,m,114);c.quadraticCurveTo(m-15,114,m-20,92);c.closePath();c.fillStyle=ink;c.fill();c.save();c.clip();PA.rect(c,m-22,90,44,9,S('#ffffff'));PA.dot(c,m,115,9,S('#e8637a'));c.restore()}
 else{c.beginPath();if(k==='focus'){c.moveTo(m-13,100);c.lineTo(m+13,100)}else if(k==='cool'){c.moveTo(m-13,101);c.quadraticCurveTo(m+6,106,m+18,94)}else{c.moveTo(m-17,95);c.quadraticCurveTo(m,111,m+17,95)}c.strokeStyle=ink;c.lineWidth=4.6;c.lineCap='round';c.stroke()}
 if(g)g(c,w,h,S)}}
const pfShade=(h,k)=>'#'+pfRgb(h).map(v=>Math.min(255,Math.round(v*k)).toString(16).padStart(2,'0')).join('');
/* ---------- the character ----------
   w: what each slot wears, as the `s` (style) of its item */
function pfParts(look,w,pose){
 const L={...PLOOK,...look},skin=PSKIN[L.skin]||PSKIN[3],hc=PHAIRC[L.hairc]||PHAIRC[0],num=String(L.num),P=[];pose=pose||{};
 const top=w.top||{t:'tee',c:'#ffffff'},bot=w.bottom||{t:'shorts',c:'#8a8f98'},shoe=w.shoes||{c:'#f4f4f4',sole:'#ffffff'},hat=w.head,arms=w.arms,back=w.back;
 const over=top.over,ART={num,S:null};
 /* legs and shoes */
 for(const s of [-1,1]){const x=s*.485,turn=pose.leg?{a:pose.leg*s,py:2}:null,long=bot.t==='pants',seg=(h,c,out,more)=>({h,w:.86+out,d:.86+out,c,...more});
  const sole=shoe.sole||'#ffffff',sc=shoe.c,sw=.9;
  P.push({x,y:0,z:.13,turn,segs:[{h:.13,w:sw+.04,d:1.24,c:sole,r:.28},{h:.2,w:sw,d:1.18,w1:sw-.02,d1:1.12,c:sc,r:.28,art:shoe.art&&{l:(c,W,H,S)=>shoe.art(c,W,H,S,0),r:(c,W,H,S)=>shoe.art(c,W,H,S,1),f:shoe.toe&&((c,W,H,S)=>PA.rect(c,0,0,W,H,S(shoe.toe)))}}]});
  const g=[{h:shoe.high?.3:.17,w:.9,d:.92,c:sc,r:.2,art:shoe.art2&&{l:shoe.art2,r:shoe.art2,f:shoe.lace&&((c,W,H,S)=>{for(let i=0;i<3;i++)PA.line(c,[[28,6+i*10],[W-28,6+i*10]],S(shoe.lace),4)})}}];
  let y=.33+g[0].h;
  if(long){const cu=.14;g.push(seg(cu,bot.cuff||pfShade(Array.isArray(bot.c)?bot.c.at(-1):bot.c,.8),.02),seg(2-y-cu,bot.c,.1,{art:pfSides(bot.art,num)}))}
  else{g.push(seg(.2,bot.sock||'#ffffff',-.02));y+=.2;const kn=.98-y;g.push(seg(kn,skin,-.06),{h:1.02,w:1,d:1,w1:.96,d1:.96,c:bot.c,r:.16,art:pfSides(bot.art,num)})}
  P.push({x,y:.33,z:0,turn,segs:g})}
 /* torso */
 const tc=top.c,shell=top.puff?.16:top.t==='tee'||top.t==='tank'?.04:.1,neck=(c,W,H,S)=>{if(top.neck!==false){c.beginPath();c.ellipse(W/2,0,top.v?24:30,top.v?34:17,0,0,7);c.fillStyle=S(skin);c.fill();c.strokeStyle=S(top.trim||pfShade(Array.isArray(tc)?tc[0]:tc,.82));c.lineWidth=6;c.stroke()}};
 const front=(c,W,H,S)=>{top.art&&top.art(c,W,H,S,num,'f');neck(c,W,H,S);w.neck&&w.neck.art(c,W,H,S);back&&back.straps&&[[W*.2,0],[W*.74,0]].forEach(([x])=>PA.rect(c,x,0,13,H*.72,S(back.straps)))};
 const tseg=(h,o,m)=>({h,w:1.94+shell+(o||0),d:.96+shell+(o||0),c:tc,r:.17,...m});
 if(top.puff){for(let i=0;i<4;i++)P.push({x:0,y:2+i*.5,z:0,segs:[tseg(.1,-.1,{c:pfShade(tc,.86)}),tseg(.3,0,{}),tseg(.1,0,{w1:2,d1:1.02})]});P.at(-1).segs[1].art={f:(c,W,H,S)=>top.art&&top.art(c,W,H,S)}}
 else P.push({x:0,y:2,z:0,segs:[tseg(1.92,0,{art:{f:front,b:(c,W,H,S)=>top.art&&top.art(c,W,H,S,num,'b'),l:(c,W,H,S)=>top.side&&top.side(c,W,H,S),r:(c,W,H,S)=>top.side&&top.side(c,W,H,S)}}),{h:.08,w:1.94+shell,d:.96+shell,w1:1.8,d1:.84,c:Array.isArray(tc)?tc[0]:tc,r:.17}]});
 if(top.hood){const z=-.5-shell/2-.13;P.push({x:0,y:3.42,z,segs:[{h:.5,w:1.15,d:.26,w1:1.3,d1:.26,c:Array.isArray(tc)?tc[0]:tc,r:.12},{h:.16,w:1.3,d:.26,w1:1.05,d1:.18,c:pfShade(Array.isArray(tc)?tc[0]:tc,.88),r:.1}]})}
 if(back&&back.t==='pack'&&!top.hood)P.push({x:0,y:2.25,z:-.86,segs:[{h:1.15,w:1.3,d:.6,c:back.c,r:.2,art:{b:(c,W,H,S)=>{PA.rect(c,W*.2,H*.45,W*.6,H*.42,S(pfShade(back.c,.8)));PA.line(c,[[W*.24,H*.52],[W*.76,H*.52]],S('#ffffff'),3)}}},{h:.3,w:1.3,d:.6,w1:.95,d1:.36,c:back.c,r:.2}]});
 if(back&&back.t==='pack'&&top.hood)P.push({x:0,y:2.15,z:-1.12,segs:[{h:1.35,w:1.3,d:.5,c:back.c,r:.2}]});
 if(back&&back.t==='cape'){const z=top.hood?-1.05:-.74;P.push({x:0,y:.55,z,segs:[{h:3,w:2.3,d:.24,w1:1.7,d1:.14,c:back.c,r:.06,art:{b:(c,W,H,S)=>{PA.line(c,[[W*.3,H],[W*.4,0]],S(back.fold),4);PA.line(c,[[W*.7,H],[W*.6,0]],S(back.fold),4);back.art&&back.art(c,W,H,S)}}},{h:.3,w:1.7,d:.14,w1:1.6,d1:.14,c:back.trim,r:.06}]})}
 /* arms */
 for(const s of [-1,1]){const lift=pose.arms!=null?pose.arms:0,turn={a:-(lift+(pose.swing||0)*s),py:3.62},sl=top.sleeve??'short',sc=top.sc||tc,first=Array.isArray(sc)?sc[0]:sc;
  const a=(h,c,o,m)=>({h,w:.8+(o||0),d:.8+(o||0),c,r:.19,...m}),one=arms&&(arms.both||s<0)?arms:null,g=[{h:.08,w:.62,d:.62,w1:.78,d1:.78,c:skin,r:.17},a(.24,skin,-.02)];
  const cl=top.puff?.18:.09;
  if(sl==='long')g.push(a(.14,top.cuff||pfShade(first,.82),.02),a(1.36,sc,cl,{art:top.arm&&pfSides(top.arm,num)}),a(.1,first,cl,{w1:.72,d1:.72}));
  else{const cut=sl==='none'?.02:.62,fore=1.6-cut;
   if(one&&one.t==='sleeve')g.push(a(.1,skin,-.02),a(fore-.1,one.c,.03,{art:one.art&&pfSides(one.art)}));
   else if(one&&one.t==='band')g.push(a(.16,one.c,.05),a(fore-.16,skin,-.02));
   else g.push(a(fore,skin,-.02));
   if(sl==='none')g.push(a(.1,skin,-.02,{w1:.68,d1:.68}));
   else g.push(a(cut-.1,sc,.1,{art:top.arm&&pfSides(top.arm,num)}),a(.1,first,.1,{w1:.72,d1:.72}))}
  P.push({x:s*(1.42+shell/2+.03),y:2.0-.0,z:0,turn,segs:g})}
 /* head: skin, hair painted on the back and sides, face on the front */
 const HY=4.06,HW=1.42,HD=1.28,HH=1.3,bald=L.hair==='bald',lid=hat&&hat.lid,hTop=HY+HH;
 P.push({x:0,y:4,z:0,segs:[{h:.08,w:.62,d:.6,c:pfShade(skin,.86),r:.2}]});
 const sideHair=(c,W,H,S)=>{if(!bald){PA.rect(c,0,0,W,30,S(hc));}},gl=w.face;
 const mirror=fn=>(c,W,H,S)=>{c.save();c.translate(W,0);c.scale(-1,1);fn(c,W,H,S);c.restore()};
 const sideL=(c,W,H,S)=>{if(!bald){PA.poly(c,[[-2,-2],[W+2,-2],[W+2,20],[W*.78,26],[W*.62,64],[W*.3,72],[-2,96]],S(hc))}c.beginPath();c.ellipse(W*.52,72,8,12,0,0,7);c.fillStyle=S(pfShade(skin,.88));c.fill();if(gl&&gl.side)PA.rect(c,W*.5,56,W*.52,6,S(gl.side))};
 P.push({x:0,y:HY,z:0,segs:[{h:.1,w:HW-.2,d:HD-.2,w1:HW,d1:HD,c:skin,r:.27,back:bald?null:skin},{h:HH-.2,w:HW,d:HD,c:skin,r:.27,back:bald?null:hc,art:{f:pfFace(L.face,gl&&gl.art,skin),l:sideL,r:mirror(sideL)}},{h:.1,w:HW,d:HD,w1:HW-.2,d1:HD-.2,c:bald?skin:hc,top:bald?skin:hc,r:.27}]});
 /* hair blocks */
 const T=(x,z,ww,d,h,k,yy)=>P.push({x,y:yy??hTop,z,segs:[{h:h*.65,w:ww,d,c:hc,r:k??.16},{h:h*.35,w:ww,d,w1:ww*.8,d1:d*.8,c:hc,r:k??.16}]});
 const bk=(y0,y1,th,ww)=>P.push({x:0,y:y0,z:-(HD/2+th/2),segs:[{h:y1-y0,w:ww||HW,d:th,c:hc,r:.05}]});
 const sd=(y0,y1,th,d,z)=>{for(const s of [-1,1])P.push({x:s*(HW/2+th/2),y:y0,z,segs:[{h:y1-y0,w:th,d,c:hc,r:.05}]})};
 const st=L.hair,edge=lid?HY+.9:hTop;
 if(st==='afro'){if(!lid)P.push({x:0,y:hTop,z:-.04,segs:[{h:.12,w:1.74,d:1.5,w1:1.98,d1:1.74,c:hc,r:.5},{h:.3,w:1.98,d:1.74,c:hc,r:.55},{h:.2,w:1.98,d:1.74,w1:1.72,d1:1.48,c:hc,r:.55},{h:.12,w:1.72,d:1.48,w1:1.2,d1:1,c:hc,r:.5}]});bk(HY+.35,edge,.3,1.7);sd(HY+.5,edge,.26,1.05,-.12)}
 else if(st==='long'){bk(3.35,edge,.2);sd(3.98+.08,edge,.12,.8,-.24);if(!lid){T(0,0,1.56,1.4,.22);P.push({x:-.1,y:HY+1.02,z:HD/2+.06,segs:[{h:.27,w:1.1,d:.1,c:hc,r:.05}]})}}
 else if(st==='braids'){for(let i=0;i<5;i++)P.push({x:-.56+i*.28,y:3.2+(i%2)*.12,z:-(HD/2+.1),segs:[{h:.12,w:.17,d:.16,c:'#ffb020',r:.05},{h:edge-3.32-(i%2)*.12,w:.22,d:.19,c:hc,r:.08}]});if(!lid)for(let i=0;i<5;i++)T(-.56+i*.28,0,.25,1.3,.16,.1)}
 else if(st==='curls'){bk(HY+.75,edge,.14);sd(HY+.8,edge,.1,.8,-.2);if(!lid)for(let i=0;i<4;i++)for(let j=0;j<4;j++)T(-.54+i*.36,-.5+j*.335,.37,.35,.26+((i*7+j*5)%4)*.06,.13)}
 else if(st==='tail'||st==='bun'){if(!lid)T(0,-.02,1.46,1.34,.17);bk(HY+.5,edge,.1);const y=HY+.72;if(st==='tail'){P.push({x:0,y:y+.02,z:-(HD/2+.2),segs:[{h:.18,w:.34,d:.2,c:'#ffb020',r:.08}]},{x:0,y:3.3,z:-(HD/2+.48),segs:[{h:.3,w:.26,d:.2,w1:.42,d1:.32,c:hc,r:.12},{h:1.2,w:.42,d:.32,c:hc,r:.14}]})}else if(!lid&&!(hat&&hat.sits))T(0,-.2,.62,.6,.5,.24,hTop+.17);else P.push({x:0,y:y-.1,z:-(HD/2+.36),segs:[{h:.45,w:.5,d:.45,c:hc,r:.2}]})}
 else if(st==='short'){if(!lid){T(0,-.02,1.52,1.36,.28);P.push({x:.12,y:HY+1.08,z:HD/2+.07,segs:[{h:.22,w:1.12,d:.12,c:hc,r:.05}]})}bk(HY+.55,edge,.1);sd(HY+.7,edge,.07,.85,-.18)}
 else if(st==='fade'&&!lid)T(0,-.02,1.34,1.2,.32,.22);
 else if(st==='buzz'&&!lid)T(0,0,1.26,1.12,.05,.22);
 const crownTop=(lid||st==='bald')?hTop:hTop+({afro:.74,long:.22,braids:.16,curls:.4,tail:.17,bun:.17,short:.28,fade:.32}[st]||.05);
 if(hat)hat.make(P,{HY,HW,HD,hTop,y:crownTop});
 /* in the hand */
 if(w.ball&&!(pose.arms>1))P.push(pfBall(1.5+shell/2,1.56,.12,.44,w.ball));
 return P}
// the same picture on all four sides
function pfSides(f,num){return f?{f:(c,W,H,S)=>f(c,W,H,S,'f',num),b:(c,W,H,S)=>f(c,W,H,S,'b',num),l:(c,W,H,S)=>f(c,W,H,S,'l',num),r:(c,W,H,S)=>f(c,W,H,S,'r',num)}:undefined}
function pfBall(x,y,z,r,b){return{box:[x-r,x+r,y-r,y+r,z-r,z+r],draw(c,at,S){const [X,Y]=at(x,y,z),R=r*S,g=c.createRadialGradient(X-R*.4,Y-R*.45,R*.1,X,Y,R*1.05);g.addColorStop(0,pfMul(b.c[0],1.05));g.addColorStop(.6,pfMul(b.c[1],1));g.addColorStop(1,pfMul(b.c[1],.6));
 c.save();c.beginPath();c.arc(X,Y,R,0,7);c.fillStyle=g;c.fill();c.clip();
 if(b.stars){c.translate(X-R,Y-R);c.scale(R/50,R/50);PA.stars(c,100,100,h=>h,3);c.setTransform(1,0,0,1,0,0);c.restore();c.save();c.beginPath();c.arc(X,Y,R,0,7);c.clip()}
 c.strokeStyle=b.line||'#2a1408';c.lineWidth=Math.max(.8,R*.07);c.beginPath();c.moveTo(X-R,Y+R*.12);c.quadraticCurveTo(X,Y+R*.3,X+R,Y-R*.05);c.moveTo(X-R*.1,Y-R);c.quadraticCurveTo(X+R*.16,Y,X-R*.02,Y+R);c.moveTo(X-R*.8,Y-R*.75);c.quadraticCurveTo(X-R*.1,Y,X-R*.7,Y+R*.85);c.moveTo(X+R*.8,Y-R*.75);c.quadraticCurveTo(X+R*.25,Y,X+R*.8,Y+R*.8);c.stroke();c.restore()}}}
