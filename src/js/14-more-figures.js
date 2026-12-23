Object.assign(FIGS,{
 bridge:{d:900,f:[{n:[74,90],p:[46,89],le:[82,92],lh:[92,92],re:[83,92],rh:[93,92],lk:[32,72],lf:[24,93],rk:[30,70],rf:[16,62]},{n:[74,88],p:[46,72],le:[82,92],lh:[92,92],re:[83,92],rh:[93,92],lk:[30,70],lf:[24,93],rk:[28,62],rf:[14,50]}]},
 prone:{d:1000,f:[{n:[70,90],p:[42,91],le:[62,92],lh:[52,92],re:[63,92],rh:[53,92],lk:[26,92],lf:[10,92],rk:[27,92],rf:[11,92]},{n:[70,86],p:[42,91],le:[82,82],lh:[94,78],re:[83,82],rh:[95,78],lk:[26,92],lf:[10,91],rk:[27,92],rf:[11,91]}]},
 pike:{d:900,f:[{n:[64,74],p:[46,52],le:[68,84],lh:[72,94],re:[69,84],rh:[73,94],lk:[34,73],lf:[22,94],rk:[35,73],rf:[23,94]},{n:[68,86],p:[46,54],le:[60,84],lh:[72,94],re:[61,84],rh:[73,94],lk:[34,74],lf:[22,94],rk:[35,74],rf:[23,94]}]},
 birddog:{d:1000,f:[{n:[68,68],p:[40,70],le:[68,81],lh:[68,94],re:[69,81],rh:[69,94],lk:[40,92],lf:[24,94],rk:[41,92],rf:[25,94]},{n:[68,68],p:[40,70],le:[68,81],lh:[68,94],re:[80,64],rh:[93,62],lk:[40,92],lf:[24,94],rk:[24,70],rf:[8,70]}]},
 sidelie:{d:900,f:[{n:[72,88],p:[44,90],le:[78,80],lh:[86,84],re:[66,92],rh:[60,92],lk:[28,91],lf:[12,92],rk:[28,90],rf:[12,90]},{n:[72,88],p:[44,90],le:[78,80],lh:[86,84],re:[66,92],rh:[60,92],lk:[28,91],lf:[12,92],rk:[28,82],rf:[12,74]}]},
 twist:{d:600,f:[F({n:[48,60],p:[50,86],le:[40,68],lh:[38,76],re:[48,70],rh:[40,76],lk:[40,72],lf:[30,80],rk:[58,72],rf:[68,80]}),F({n:[52,60],p:[50,86],le:[52,70],lh:[60,76],re:[60,68],rh:[62,76],lk:[40,72],lf:[30,80],rk:[58,72],rf:[68,80]})]},
 bear:{d:800,f:[{n:[68,68],p:[40,70],le:[68,81],lh:[68,94],re:[69,81],rh:[69,94],lk:[46,84],lf:[28,94],rk:[47,84],rf:[29,94]},{n:[68,68],p:[40,70],le:[68,81],lh:[68,94],re:[74,76],rh:[78,86],lk:[46,84],lf:[28,94],rk:[47,84],rf:[29,94]}]},
 burpee:{d:380,f:[S({}),S({n:[60,50],p:[44,70],le:[62,66],lh:[62,93],re:[63,66],rh:[63,93],lk:[56,74],lf:[48,94],rk:[58,75],rf:[50,94]}),plankLine(66),S({n:[60,50],p:[44,70],le:[62,66],lh:[62,93],re:[63,66],rh:[63,93],lk:[56,74],lf:[48,94],rk:[58,75],rf:[50,94]}),JUMP_AIR]},
 lunge:{d:1000,f:[S({n:[51,24],p:[50,52],lk:[60,73],lf:[64,94],rk:[42,72],rf:[34,94]}),LUNGE_A]}
});
Object.assign(FIGS,{
 shoot:{d:450,ball:1,props:'<g><line class="hoop" x1="104" y1="-15" x2="104" y2="8"/><line class="hoop" x1="104" y1="0" x2="100" y2="0"/><line class="rim" x1="83" y1="0" x2="100" y2="0"/><path class="net" d="M83 0L87 14L96 14L100 0M87 14L91.5 0L96 14M85 7H98"/></g>',f:[
  S({n:[53,33],p:[48,60],lk:[57,76],lf:[50,94],rk:[59,77],rf:[53,94],le:[57,46],lh:[58,36],re:[58,46],rh:[59,36],b:[61,31]}),
  lift(S({le:[57,16],lh:[58,5],re:[58,16],rh:[59,5],b:[60,0]}),-2,['lf','rf']),
  lift(S({le:[58,12],lh:[64,-2],re:[59,12],rh:[65,-2],b:[80,-13]}),-9),
  S({le:[58,14],lh:[63,2],re:[59,14],rh:[64,2],b:[91.5,2]}),
  S({b:[91.5,20]})]},
 layup:{d:420,ball:1,props:'<g><line class="hoop" x1="80" y1="-16" x2="80" y2="2"/><line class="rim" x1="66" y1="-8" x2="78" y2="-8"/><path class="net" d="M66 -8L69 3L75 3L78 -8M69 3L72 -8L75 3"/></g>',f:[
  S({lk:[56,72],lf:[60,94],rk:[44,74],rf:[36,90],re:[58,44],rh:[60,40],le:[56,44],lh:[58,40],b:[62,36]}),
  {...JUMP_AIR,rk:[64,30],rf:[60,46],re:[56,0],rh:[60,-12],b:[62,-16]},
  S({b:[72,-2],rh:[56,52]}),S({b:[72,60],rh:[56,52]})]}
});
FIGRULES.unshift([/mikan|layup|euro step|floater|finish at|inside-hand finish/,'layup'],[/free throw|form shots|form ladder|ladder|three|pull-up jumper|pull-up at|hesitation pull-up|pull-up game|pull-ups from anywhere|jumper|step-back|shot fake|curl jumper|flare three|hornacek|star drill|block to block|random spots|mid-range|elbow catch|fadeaway/,'shoot'],[/bridge|walkout/,'bridge'],[/snow angel|y-t-w|swimmer/,'prone'],[/pike/,'pike'],[/bird dog/,'birddog'],[/side-lying adductor/,'sidelie'],[/russian twist/,'twist'],[/bear crawl/,'bear'],[/burpee/,'burpee'],[/reverse lunge|slow split squat/,'lunge'],[/side plank/,'sideplank'],[/shadow defense|lateral shuffle/,'slide'],[/fast feet|quick feet/,'sprint'],[/pistol/,'squat'],[/drop jump|squat jumps|vertical jump in place|hop in place/,'jump'],[/explosive push-up/,'pushup']);

Object.assign(FIGS,{
 child:{d:2600,f:[{n:[64,82],p:[40,82],le:[76,88],lh:[90,92],re:[77,88],rh:[91,92],lk:[56,92],lf:[32,93],rk:[57,92],rf:[33,93]},{n:[66,85],p:[38,85],le:[78,90],lh:[91,92],re:[79,90],rh:[92,92],lk:[56,92],lf:[32,93],rk:[57,92],rf:[33,93]}]},
 hipflex:{d:2000,f:[{n:[47,40],p:[46,70],le:[48,26],lh:[50,12],re:[49,26],rh:[51,12],lk:[36,92],lf:[22,93],rk:[62,72],rf:[62,94]},{n:[51,42],p:[51,72],le:[52,28],lh:[54,14],re:[53,28],rh:[55,14],lk:[36,92],lf:[22,93],rk:[66,74],rf:[64,94]}]},
 hamfold:{d:2400,f:[{n:[48,64],p:[32,90],le:[56,74],lh:[64,84],re:[57,74],rh:[65,84],lk:[54,91],lf:[76,92],rk:[55,91],rf:[77,92]},{n:[58,74],p:[32,90],le:[66,80],lh:[74,88],re:[67,80],rh:[75,88],lk:[54,91],lf:[76,92],rk:[55,91],rf:[77,92]}]},
 pigeon:{d:2400,f:[{n:[50,58],p:[46,86],le:[54,74],lh:[58,92],re:[55,74],rh:[59,92],rk:[62,90],rf:[50,93],lk:[30,92],lf:[12,93]},{n:[66,80],p:[46,87],le:[74,86],lh:[84,93],re:[75,86],rh:[85,93],rk:[62,90],rf:[50,93],lk:[30,92],lf:[12,93]}]},
 kneewall:{d:1200,props:'<line class="prop" x1="86" y1="20" x2="86" y2="94"/>',f:[{n:[56,44],p:[52,72],le:[68,46],lh:[84,44],re:[69,48],rh:[84,48],lk:[40,92],lf:[28,93],rk:[66,74],rf:[70,94]},{n:[60,44],p:[56,72],le:[72,46],lh:[84,44],re:[73,48],rh:[84,48],lk:[42,92],lf:[28,93],rk:[76,74],rf:[70,94]}]},
 catcow:{d:1800,f:[{n:[70,74],p:[40,72],le:[68,84],lh:[68,94],re:[69,84],rh:[69,94],lk:[40,92],lf:[24,94],rk:[41,92],rf:[25,94]},{n:[67,66],p:[41,63],le:[68,82],lh:[68,94],re:[69,82],rh:[69,94],lk:[40,92],lf:[24,94],rk:[41,92],rf:[25,94]}]},
 openbook:{d:2000,f:[{n:[72,88],p:[44,90],le:[80,86],lh:[90,88],re:[80,88],rh:[90,90],lk:[50,80],lf:[34,82],rk:[51,81],rf:[35,83]},{n:[72,88],p:[44,90],le:[66,78],lh:[58,70],re:[80,88],rh:[90,90],lk:[50,80],lf:[34,82],rk:[51,81],rf:[35,83]}]},
 lieback:{d:3000,f:[{n:[74,90],p:[46,90],le:[60,86],lh:[54,84],re:[61,87],rh:[55,85],lk:[32,72],lf:[24,93],rk:[30,71],rf:[22,93]},{n:[74,89],p:[46,90],le:[60,84],lh:[54,82],re:[61,85],rh:[55,83],lk:[32,72],lf:[24,93],rk:[30,71],rf:[22,93]}]},
 legswall:{d:3000,props:'<line class="prop" x1="28" y1="20" x2="28" y2="94"/>',f:[{n:[66,90],p:[38,90],le:[76,92],lh:[88,92],re:[77,91],rh:[89,91],lk:[34,70],lf:[31,48],rk:[35,70],rf:[32,48]},{n:[66,90],p:[38,90],le:[76,91],lh:[88,91],re:[77,90],rh:[89,90],lk:[34,70],lf:[31,48],rk:[35,70],rf:[32,48]}]},
 legswing:{d:900,f:[{n:[50,24],p:[50,52],le:[56,36],lh:[64,40],re:[44,38],rh:[40,50],lk:[50,73],lf:[50,94],rk:[62,68],rf:[72,82]},{n:[50,24],p:[50,52],le:[56,36],lh:[64,40],re:[44,38],rh:[40,50],lk:[50,73],lf:[50,94],rk:[42,72],rf:[32,86]}]},
 armcircle:{d:1100,f:[{n:[50,24],p:[50,52],le:[40,32],lh:[30,22],re:[60,32],rh:[70,22],lk:[48,73],lf:[46,94],rk:[52,73],rf:[54,94]},{n:[50,24],p:[50,52],le:[38,38],lh:[28,44],re:[62,38],rh:[72,44],lk:[48,73],lf:[46,94],rk:[52,73],rf:[54,94]}]},
 thread:{d:1800,f:[{n:[68,68],p:[40,70],le:[68,81],lh:[68,94],re:[78,62],rh:[86,52],lk:[40,92],lf:[24,94],rk:[41,92],rf:[25,94]},{n:[66,80],p:[40,70],le:[68,81],lh:[68,94],re:[62,88],rh:[52,92],lk:[40,92],lf:[24,94],rk:[41,92],rf:[25,94]}]},
 sit9090:{d:1400,f:[{n:[48,56],p:[46,88],le:[52,72],lh:[58,86],re:[44,72],rh:[38,86],lk:[64,88],lf:[66,93],rk:[30,88],rf:[26,93]},{n:[48,56],p:[46,88],le:[52,72],lh:[58,86],re:[44,72],rh:[38,86],lk:[60,76],lf:[70,92],rk:[34,76],rf:[24,92]}]}
});
FIGRULES.unshift([/child's pose/,'child'],[/hip flexor/,'hipflex'],[/hamstring fold/,'hamfold'],[/pigeon/,'pigeon'],[/knee-to-wall|calf stretch on the wall/,'kneewall'],
 [/cat-cow|adductor rock/,'catcow'],[/open book/,'openbook'],[/lying breathing/,'lieback'],[/legs up the wall/,'legswall'],[/leg swings/,'legswing'],[/arm circles/,'armcircle'],
 [/thread the needle/,'thread'],[/90\/90/,'sit9090'],[/world's greatest/,'lunge'],[/deep squat hold/,'squat'],[/easy walk|slow jog/,'march']);
FIGRULES.unshift([/lat pulldown|inverted row|^pull-up$|weighted pull-up|band-assisted pull-up/,'pullup'],[/nordic/,'nordic'],[/rotational medicine ball/,'rotthrow'],[/eyes-up dribble/,'dribble'],[/one high, one low/,'dribble2'],[/figure 8 around the legs/,'aroundworld']);

/* home versions: only you and sneakers, a small space */
