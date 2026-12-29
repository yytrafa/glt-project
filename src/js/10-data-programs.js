/* =========================================================
   WORKOUT PROGRAMS
   ========================================================= */
const LV=['Beginner','Intermediate','Advanced'];
const LVINFO=[
 {age:'Age 12 to 13, or new to strength training',load:'Bodyweight, bands and a medicine ball',dose:'1 to 2 sets of 10 to 15 reps'},
 {age:'Age 14 to 15, at least six months of experience',load:'Dumbbells, kettlebells and a light barbell',dose:'2 to 3 sets of 8 to 12 reps'},
 {age:'Age 16 to 18, solid technique',load:'Barbell and trap bar',dose:'3 to 4 sets of 5 to 8 reps'}
];
const MAIN=['2 × 12','3 × 10','4 × 6'];
// ex: n=name (string or [3 levels]), d=dose (string or [3 levels]), r=rest, w=why
const PROGRAMS=[
{id:'agility',n:'Change of direction',t:'Cuts, slides and reacting to the defense',time:'25–30 min',freq:'Twice a week · 25 to 30 minutes, at the start of the session',
 intro:'Basketball players change movement type every 1 to 3 seconds in a game. The program has three stages: stopping, planned changes of direction, and reacting to what happens in front of you. The reactive stage matters most.',
 groups:[
 {g:'Stage 1: Stopping',ex:[
  {n:'Snap-down to a defensive stance',d:'3 × 5',r:'35 seconds',w:'Rise onto your toes and drop fast into a low stance. Safe braking before every cut.'},
  {n:'1-meter lateral hop and stick on one leg',d:'3 × 4 per side',r:'35 seconds',w:'Hold the landing for 2 seconds. Knee and ankle control when moving sideways.'}]},
 {g:'Stage 2: Planned changes of direction',ex:[
  {n:'Defensive slides between two plates 2 meters apart',d:'4 × 10 seconds',r:'50 seconds',w:'Touch each plate. Quick defensive steps without crossing your feet.'},
  {n:'2 × 2 meter box drill',d:'4 rounds',r:'50 seconds',w:'Sprint forward, slide, backpedal, slide. Switch direction every round.'},
  {n:'Drop step',d:'3 × 4 per side',r:'35 seconds',w:'Open the hip 45 degrees from a defensive stance and take two steps. Cuts off a drive to the side.'},
  {n:'Dot drill',d:'3 × 10 seconds',r:'35 seconds',w:'Fast hops between 4 dots in a 60 cm square, on two feet and then on one.'}]},
 {g:'Stage 3: Reactive',ex:[
  {n:'Partner mirror drill within 2 meters',d:'6 × 5 seconds',r:'20 seconds',w:'One player leads with slides, the other copies. Reading an opponent\'s movement.'},
  {n:'Reaction to a call',d:'6 × 4 calls',r:'20 seconds',w:'4 numbered plates in a square. The coach calls a number, you touch it and return to the center.'},
  {n:'Tennis ball drop',d:'8 reps',r:'10 seconds',w:'The coach drops a ball from shoulder height. Burst out and catch it after one bounce.'},
  {n:'Side-to-side catch',d:'6 × 4 passes',r:'20 seconds',w:'The coach passes a medicine ball to the right or left. Slide a step and catch it.'}]}],
 steps:['Weeks 1 and 2: Stage 1 only, plus two drills from Stage 2. Focus on a low stance and quiet stops.','Weeks 3 and 4: all of Stage 2, plus two drills from Stage 3.','Weeks 5 and 6: all of Stage 3, and the coach calls a change of direction in the middle of the Stage 2 drills.','Every rep at full speed. When speed clearly drops, stop.']},

{id:'plyo',stages:1,n:'Explosiveness',t:'A 6-week jump program, step by step',time:'20 min',freq:'Once or twice a week · at least 6 weeks',
 intro:'Count ground contacts: 80 to 120 per session in Stage 1 and 100 to 140 in Stage 2. Rest fully for 50 to 80 seconds between sets. Move up to Stage 2 only when every landing is quiet and the knees don\'t cave in.',
 groups:[
 {g:'Stage 1: Repeated jumps',note:'Weeks 1 to 3',ex:[
  {n:'Repeated vertical jumps with an arm swing',d:'3 × 5',w:'Jumping for rebounds and blocks.'},
  {n:'Alternating split jumps in place',d:'3 × 6 per leg',w:'Single-leg power, like a first step.'},
  {n:'Single-leg jump onto a low box',d:'3 × 4 per leg',w:'One-foot takeoff for layups.'},
  {n:'1.5-meter skater bounds',d:'3 × 6 per side',w:'Pushing off sideways, like on defense.'},
  {n:'Medicine ball chest pass to a wall or partner',d:'3 × 6',w:'Strong passes and pushing through contact.'}]},
 {g:'Stage 2: Reactive speed',note:'Weeks 4 to 6 · age 14 and up, only with good landings',ex:[
  {n:'Depth jump from a 30 cm box',d:'3 × 4',w:'Step off the box and jump straight back up. Short ground contact, quick second jump.'},
  {n:'Repeated tuck jumps in place',d:'3 × 5',w:'Fast power and quick re-jumps.'},
  {n:'Single-leg jump off a one-step approach with a knee drive',d:'3 × 4 per leg',w:'A real game jump, no hoop needed.'},
  {n:'Rotational medicine ball throw to a wall or partner',d:'3 × 5 per side',w:'Transferring force from the legs through the torso.'},
  {n:'Rebound series: 3 vertical jumps without stopping',d:'3 × 3',w:'Second and third efforts on the glass.'}]}]},
{id:'plyos',n:'Plyos',t:'Quick plyometrics: ankles, vertical, lateral and upper body',time:'20 min',freq:'Once or twice a week · about 20 minutes · not the day before a game',
 intro:'Short, fast ground contacts. Every rep is about getting off the floor quickly, not about getting tired. Stop a set if the contacts get slow or the landings get loud. About 100 to 120 ground contacts in total.',
 groups:[
 {g:'1. Ankle stiffness',ex:[
  {n:'Pogo hops in place',d:'2 × 20 seconds',w:'Stiff, springy ankles for quick second jumps.'},
  {n:'Side-to-side line hops',d:'2 × 15 seconds',w:'Fast lateral contacts, like closing out.'},
  {n:'Single-leg pogo hops',d:'2 × 10 seconds per leg',w:'Ankle and foot strength for one-foot takeoffs.'}]},
 {g:'2. Vertical power',ex:[
  {n:'Countermovement jump with an arm swing, stick the landing',d:'3 × 4',w:'Maximum height on every jump.'},
  {n:'Continuous tuck jumps',d:'2 × 5',w:'Fast knees and quick re-jumps.'},
  {n:'Depth jump from a 30 cm box',d:'3 × 3',w:'Step off and jump straight back up with the shortest contact you can.'}]},
 {g:'3. Lateral and single-leg',ex:[
  {n:'1.5-meter lateral bound and stick',d:'2 × 4 per side',w:'Power and control moving sideways.'},
  {n:'Single-leg hop onto a low box',d:'2 × 4 per leg',w:'One-foot takeoff for layups.'},
  {n:'Continuous skater bounds',d:'2 × 15 seconds',w:'Repeated lateral pushes, like on defense.'}]},
 {g:'4. Upper body plyos',ex:[
  {n:'Plyo push-ups: hands leave the floor',d:'2 × 5',w:'Fast pushing power for contact and passes.'},
  {n:'Medicine ball slam',d:'2 × 6',w:'Whole-body power from hips to hands.'},
  {n:'Rotational medicine ball throw to a wall or partner',d:'2 × 5 per side',w:'Turning hip power into the ball.'}]}]},

{id:'strA',n:'Strength A',t:'Squat, hinge, push, pull and core',time:'45 min',lv:1,freq:'Two to three times a week, alternating with Strength B · 80 seconds rest',
 intro:'Built on the basic movements: squat, hip hinge, lunge, push, pull and core. Stop with 2 to 3 reps "left in the tank", and add weight only when every rep is clean.',
 groups:[{g:'Workout A',ex:[
  {n:['Bodyweight squat','Goblet squat with a dumbbell','Barbell front squat'],d:MAIN,w:'Leg strength for jumping and a low defensive stance.'},
  {n:['Romanian deadlift with a stick or band','Romanian deadlift with dumbbells','Romanian deadlift with a barbell'],d:MAIN,w:'Strong hamstrings for sprinting and protecting the knee.'},
  {n:['Bulgarian split squat, bodyweight','Bulgarian split squat with dumbbells','Bulgarian split squat with heavy dumbbells'],d:MAIN.map(x=>x+' per leg'),w:'Single-leg work, like layups and cuts.'},
  {n:['Incline push-ups on a bench','Push-ups','Dumbbell bench press'],d:MAIN,w:'Pushing through contact and strong passes.'},
  {n:['One-arm band row','One-arm dumbbell row','One-arm row, heavy dumbbell'],d:MAIN.map(x=>x+' per arm'),w:'Upper back and shoulder stability.'},
  {n:'Pallof press (band from the side)',d:['2 × 10 per side','3 × 10 per side','3 × 12 per side with a pause'],w:'A core that doesn\'t twist under contact.'}]}]},

{id:'strB',n:'Strength B',t:'Deadlift, pull-ups and injury prevention',time:'45 min',lv:1,freq:'Two to three times a week, alternating with Strength A · 80 seconds rest',
 intro:'The Nordic hamstring curl reduces hamstring injuries, and the Copenhagen plank reduces groin injuries. Start with small amounts, because both cause strong muscle soreness in the first week.',
 groups:[{g:'Workout B',ex:[
  {n:['Kettlebell deadlift from the floor','Light trap bar deadlift','Heavy trap bar deadlift'],d:MAIN,w:'Total-body strength.'},
  {n:['Step-up onto a low bench','Step-up with dumbbells','Step-up onto a high bench with dumbbells'],d:MAIN.map(x=>x+' per leg'),w:'Single-leg drive.'},
  {n:'Nordic hamstring curl (partner holds your heels)',d:['2 × 3','3 × 4','3 × 6'],w:'Prevents hamstring tears.'},
  {n:['Band-assisted pull-up or inverted row','Pull-up','Weighted pull-up'],d:MAIN,w:'Pulling down rebounds and healthy shoulders.'},
  {n:['Half-kneeling band shoulder press','Half-kneeling dumbbell shoulder press','Half-kneeling shoulder press, heavy dumbbell'],d:MAIN.map(x=>x+' per arm'),w:'Strong shoulders and torso stability.'},
  {n:['Copenhagen plank, knee on the bench','Copenhagen plank','Copenhagen plank, straight leg'],d:['2 × 15 seconds per side','3 × 20 seconds per side','3 × 30 seconds per side'],w:'Strengthens the adductors and reduces groin injuries.'},
  {n:'Single-leg calf raise',d:['2 × 12 per leg','3 × 15 per leg','3 × 15 per leg with a dumbbell'],w:'Strong Achilles tendon and ankle.'}]}]},

{id:'legs',n:'Lower body strength',t:'Legs, ankles and knees',time:'40–50 min',freq:'40 to 50 minute session · on its own day',
 intro:'In basketball most of the work is in the legs and core, and the ankle and knee are the joints young players injure most. So the leg day includes ankle stability too.',
 groups:[{g:'Legs, ankles and knees',ex:[
  {n:'Goblet squat or front squat',d:'3 × 6 to 10',w:'Base strength for jumping.'},
  {n:'Bulgarian split squat',d:'3 × 8 per leg',w:'Single-leg strength and balance between sides.'},
  {n:'Single-leg Romanian deadlift',d:'3 × 8 per leg',w:'Hamstrings and pelvic control.'},
  {n:'Lateral lunge',d:'3 × 8 per side',w:'Strength moving sideways, adductors.'},
  {n:'Nordic hamstring curl',d:'3 × 4 to 6',w:'Injury prevention.'},
  {n:'Single-leg calf raise (straight knee and bent knee)',d:'3 × 15 of each',w:'Calves and Achilles tendon.'},
  {n:'Single-leg balance on a soft pad, eyes closed',d:'3 × 30 seconds',w:'Ankle stability, preventing sprains.'}]}]},

{id:'upper',n:'Upper body',t:'Chest, back, shoulders and arms',time:'40–50 min',freq:'40 to 50 minute session · on its own day',
 intro:'Keep at least one pull for every push, to keep the shoulders healthy despite all the shooting.',
 groups:[{g:'Chest, back, shoulders and arms',ex:[
  {n:'Push-ups or dumbbell bench press',d:'3 × 8 to 12',w:'Pushing through contact.'},
  {n:'Pull-up or lat pulldown',d:'3 × 5 to 10',w:'Wide back, pulling down rebounds.'},
  {n:'One-arm row',d:'3 × 10 per arm',w:'Upper back.'},
  {n:'Half-kneeling shoulder press',d:'3 × 8 per arm',w:'Shoulders and stability.'},
  {n:'Band face pull',d:'3 × 15',w:'Small upper-back muscles, preventing shoulder pain.'},
  {n:'Half-kneeling band external rotation',d:'3 × 12 per arm',w:'Rotator cuff strength for a healthy shooting shoulder.'},
  {n:'Overhead medicine ball pass to a wall or partner',d:'3 × 8',w:'Long, strong passes.'}]}]},

{id:'core',n:'Core',t:'Stability and resisting contact',time:'15–20 min',freq:'15 to 20 minutes · can go at the end of any session',
 intro:'In basketball the core mostly needs to resist movement and contact, so these are stability exercises, not crunches.',
 groups:[{g:'Core',ex:[
  {n:'Plank with alternating shoulder taps',d:'3 × 20 taps',w:'Torso stability against rotation.'},
  {n:'Pallof press',d:'3 × 10 per side',w:'A core that doesn\'t twist under contact.'},
  {n:'Dead bug (on your back, opposite arm and leg)',d:'3 × 8 per side',w:'Lower-back control.'},
  {n:'Copenhagen plank',d:'3 × 20 to 30 seconds per side',w:'Side core and adductors.'},
  {n:'One-arm dumbbell hold with marching in place',d:'3 × 20 seconds per side',w:'A straight torso under an uneven load.'},
  {n:'Side-standing medicine ball rotation to a wall or partner',d:'3 × 6 per side',w:'Fast rotational power.'}]}]},

{id:'full',n:'Full body',t:'Jumps, strength and prevention in one hour',time:'60 min',freq:'One session of about an hour · for game season',
 intro:'Covers explosiveness, strength and injury prevention when there is time for only one or two sessions a week. The order is fixed: jumps first, while the body is fresh, and strength after. A superset means two exercises back to back, with 90 seconds of rest after the second.',
 groups:[
 {g:'1. Explosiveness',note:'10 minutes',ex:[
  {n:'Vertical jump with a quiet landing',d:'3 × 4'},
  {n:'1.5-meter skater bounds',d:'3 × 5 per side'},
  {n:'Medicine ball chest pass to a wall or partner',d:'3 × 5'}]},
 {g:'2. Strength, superset A',note:'12 minutes',pair:1,ex:[
  {n:'Goblet squat or trap bar deadlift',d:'3 × 6 to 8',r:'90 seconds'},
  {n:'Pull-up or inverted row',d:'3 × 6 to 10',r:'90 seconds'}]},
 {g:'3. Strength, superset B',note:'12 minutes',pair:1,ex:[
  {n:'Bulgarian split squat',d:'3 × 8 per leg',r:'90 seconds'},
  {n:'Push-ups or dumbbell bench press',d:'3 × 8 to 12',r:'90 seconds'}]},
 {g:'4. Injury prevention',note:'10 minutes',ex:[
  {n:'Nordic hamstring curl',d:'2 × 4'},
  {n:'Copenhagen plank',d:'2 × 20 seconds per side'},
  {n:'Single-leg calf raise',d:'2 × 15'}]},
 {g:'5. Core',note:'6 minutes',ex:[
  {n:'Pallof press and one-arm dumbbell hold, back to back',d:'2 rounds'}]},
 {g:'6. Cool-down',note:'5 minutes',ex:[
  {n:'Static stretches for the hips and calves',d:'30 seconds per stretch'}]}]},
{id:'bhspeed',n:'Dribble speed',t:'Quick hands and fast, hard pounds',time:'15 min',freq:'3 to 4 times a week · 15 minutes · rest 20 seconds between sets',
 intro:'Every set is at full speed for a short time. Pound the ball hard, keep it below the knee where the drill allows, and keep your eyes up. When the ball gets away from you, slow down a little and speed up again.',
 groups:[
 {g:'Warm-up',note:'1 minute',ex:[
  {n:'Around the world: head, waist and legs',d:'2 × 30 seconds',w:'Wakes up the fingertips.'}]},
 {g:'Pound series',ex:[
  {n:'Waist-high pound dribble, right hand',d:'2 × 20 seconds',w:'Hard pounds build strength in the fingers and wrist.'},
  {n:'Waist-high pound dribble, left hand',d:'2 × 20 seconds',w:'Same work for the weak hand.'},
  {n:'Ankle-high speed dribble, fingertips only',d:'2 × 15 seconds per hand',w:'The fastest, lowest dribble, hard for a defender to reach.'}]},
 {g:'Speed moves in place',ex:[
  {n:'Rapid crossover in front',d:'2 × 20 seconds',w:'A quick, low cross from hand to hand.'},
  {n:'Continuous between the legs',d:'2 × 20 seconds',w:'Wide stance, ball low and fast between the feet.'},
  {n:'Continuous behind the back',d:'2 × 20 seconds',w:'Protecting the ball while switching hands.'},
  {n:'30-second crossover test: count your crossovers',d:'2 × 30 seconds',w:'Write down the number and try to beat it next week.'}]}]},

{id:'bhcontrol',n:'Ball control',t:'Feel for the ball and dribbling with eyes up',time:'15–20 min',freq:'3 to 4 times a week · 15 to 20 minutes',
 intro:'Control comes from the fingertips, not the palm. Start slowly with no mistakes, then speed up. In the eyes-up drills, don\'t look at the ball at all.',
 groups:[
 {g:'Warm-up',note:'1 minute',ex:[
  {n:'Around the world: head, waist and legs',d:'2 × 30 seconds',w:'Wakes up the fingertips.'}]},
 {g:'Wraps, no dribbling',ex:[
  {n:'Figure 8 around the legs',d:'2 × 30 seconds',w:'Moving the ball low around the body.'}]},
 {g:'Dribbling control',ex:[
  {n:'Figure 8 dribble through the legs',d:'2 × 30 seconds',w:'Low control in tight spaces.'},
  {n:'Spider dribble: two taps in front, two behind',d:'2 × 20 seconds',w:'Fast, soft touches with both hands.'},
  {n:'One-hand V-dribble in front and to the side',d:'2 × 20 per hand',w:'Moving the ball side to side with one hand, the base of a crossover.'},
  {n:'Eyes-up dribble: a partner holds up fingers, you call the number',d:'2 × 30 seconds',w:'Seeing the court while dribbling.'},
  {n:'Dribble with one hand, toss and catch a tennis ball with the other',d:'2 × 30 seconds per hand',w:'Control while your attention is somewhere else.'}]}]},

{id:'bhpace',n:'Change of pace',t:'Hesitations, bursts and stops with the ball',time:'15–20 min',freq:'2 to 3 times a week · 15 to 20 minutes · needs a 3 to 4 meter lane',
 intro:'Beating a defender is about the contrast between slow and fast, not just speed. Go slow until the move, then explode for two or three hard dribbles. Rest 20 to 35 seconds between sets so every burst is at full speed.',
 groups:[
 {g:'Warm-up',note:'1 minute',ex:[
  {n:'Around the world: head, waist and legs',d:'2 × 30 seconds',w:'Wakes up the fingertips.'}]},
 {g:'Moves into a burst',ex:[
  {n:'Hesitation dribble: slow walk, sudden hesi, explode 3 meters',d:'2 × 5 per hand',w:'Freezing the defender before the drive.'},
  {n:'In-and-out dribble into a burst',d:'2 × 5 per hand',w:'Selling one direction and attacking it.'},
  {n:'Crossover into a long, low first step',d:'2 × 5 each way',w:'Getting past the defender\'s hip.'},
  {n:'Stop-and-go: dribble, two-foot stop, go again',d:'2 × 5',w:'Changing speed while keeping your balance.'}]},
 {g:'Retreat and reaction',ex:[
  {n:'Retreat dribble: two dribbles back, then attack forward',d:'2 × 5',w:'Escaping pressure and starting again.'},
  {n:'Speed on a clap: the coach claps and you switch between slow and fast',d:'2 × 20 seconds',w:'Changing pace on a signal, like in a game.'}]}]},

{id:'bhtwo',n:'Two balls & weak hand',t:'Two-ball drills and weak-hand work',time:'15 min',freq:'2 to 3 times a week · 15 minutes',
 intro:'Two balls make the weak hand work as hard as the strong one. If one ball gets away, stop, reset and start the set again.',
 groups:[
 {g:'Warm-up',note:'1 minute',ex:[
  {n:'Around the world: head, waist and legs',d:'2 × 30 seconds',w:'Wakes up the fingertips.'}]},
 {g:'Two balls',ex:[
  {n:'Two balls at the same time',d:'2 × 20 seconds',w:'Both hands at the same rhythm.'},
  {n:'Two balls alternating',d:'2 × 20 seconds',w:'Independent hands.'},
  {n:'One high, one low',d:'2 × 20 seconds',w:'Different control in each hand.'},
  {n:'Two-ball crossovers in front',d:'2 × 15 seconds',w:'Hard coordination for fast hands.'}]},
 {g:'Weak hand only',ex:[
  {n:'Weak-hand pound, in-and-out and V-dribble series',d:'2 × 20 seconds of each',w:'Making the weak hand a hand you can attack with.'},
  {n:'Weak-hand hesitation into a burst',d:'2 × 5',w:'Using the weak hand in a game move.'}]}]},
{id:'lplyo',n:'Lower body plyos',t:'Ankle, vertical, single-leg and lateral jumps',time:'20 min',freq:'Once or twice a week · about 20 minutes · rest 35 seconds · not the day before a game',
 intro:'Only the legs, only jumps. Every contact should be quick and every landing quiet. Stop a set when the jumps get slower or lower. About 100 ground contacts in total.',
 groups:[
 {g:'1. Ankles',ex:[
  {n:'Pogo hops in place',d:'2 × 20 seconds',w:'Stiff, springy ankles for quick second jumps.'},
  {n:'Single-leg pogo hops',d:'2 × 10 seconds per leg',w:'Ankle and foot strength for one-foot takeoffs.'}]},
 {g:'2. Vertical',ex:[
  {n:'Countermovement jump with an arm swing, stick the landing',d:'3 × 4',w:'Maximum height on every jump.'},
  {n:'Box jump onto a 50 to 60 cm box',d:'3 × 4',w:'Full power up without a hard landing. Step down.'},
  {n:'Depth jump from a 30 cm box',d:'3 × 3',w:'Step off and jump straight back up with the shortest contact you can.'}]},
 {g:'3. Single-leg and lateral',ex:[
  {n:'Single-leg hop onto a low box',d:'2 × 4 per leg',w:'One-foot takeoff for layups.'},
  {n:'1.5-meter lateral bound and stick',d:'2 × 4 per side',w:'Power and control moving sideways.'},
  {n:'Alternating split jumps in place',d:'2 × 6 per leg',w:'Single-leg power, like a first step.'},
  {n:'Continuous skater bounds',d:'2 × 15 seconds',w:'Repeated lateral pushes, like on defense.'}]}]},

{id:'lmix',n:'Lower body mixed',t:'Heavy strength paired with jumps',time:'40 min',freq:'Once or twice a week · about 40 minutes · rest 80 seconds after each pair',
 intro:'Each pair is one strength set, then straight into a jump set while the legs are switched on. The timer goes back and forth between the two, then rests. Lift heavy with clean reps, and make every jump fast and high.',
 groups:[
 {g:'Pair 1: squat and jump',pair:1,ex:[
  {n:'Barbell back squat',d:'3 × 5',w:'Heavy strength for the whole leg.'},
  {n:'Countermovement jump with an arm swing',d:'3 × 3',w:'Turning that strength into height.'}]},
 {g:'Pair 2: single leg',pair:1,ex:[
  {n:'Bulgarian split squat with dumbbells',d:'3 × 6 per leg',w:'Single-leg strength, like layups and cuts.'},
  {n:'Alternating split jumps in place',d:'3 × 4 per leg',w:'Fast single-leg power.'}]},
 {g:'Pair 3: hinge and lateral',pair:1,ex:[
  {n:'Romanian deadlift with dumbbells',d:'3 × 8',w:'Strong hamstrings and hips.'},
  {n:'1.5-meter lateral bound and stick',d:'3 × 3 per side',w:'Power moving sideways.'}]},
 {g:'Finisher',ex:[
  {n:'Nordic hamstring curl (partner holds your heels)',d:'2 × 5',w:'Prevents hamstring tears.'},
  {n:'Single-leg calf raise',d:'2 × 15 per leg',w:'Strong Achilles tendon and ankle.'},
  {n:'Pogo hops in place',d:'2 × 20 seconds',w:'Springy ankles to finish.'}]}]},
{id:'shform',shots:221,n:'Form shooting',t:'One-hand form, the Mikan drill and Curry\'s form ladder',time:'15 min',freq:'Before every shooting session',
 intro:'Great shooters like Curry and Ray Allen do "boring" form shooting every day. Start right at the rim and only move back when the ball goes in clean. Aim at the back of the rim, not your elbow: thinking about the target holds up better when you are tired.',
 groups:[
 {g:'1. Release',ex:[
  {n:'One-hand form shots from 5 spots, one meter from the rim',d:'5 × 8 makes',w:'Guide hand off. Only clean-form makes count.'},
  {n:'Form shots with the guide hand, same 5 spots',d:'5 × 5 makes',w:'Guide hand on the side of the ball, it never pushes.'},
  {n:'Mikan drill: alternating hook layups under the rim',d:'2 × 20 makes',w:'Soft touch with both hands and quick feet.'}]},
 {g:'2. Curry form ladder',ex:[
  {n:'Form ladder: 5 makes close, one big step back, 5 more, up to 20 makes',d:'5 × 20 makes',w:'One angle per set: right corner, right wing, middle, left wing, left corner.'},
  {n:'Free throws with the same routine every time',d:'2 × 8 makes',w:'Same breath, same dribbles, same target.'}]}]},

{id:'shspot',shots:146,n:'Catch and shoot',t:'Ray Allen ladders, 7-spot threes and rhythm threes',time:'25 min',freq:'2 to 3 times a week',
 intro:'Catch ready, feet set, shoot in one motion. Each drill is a game with a score, so write your result down and try to beat it. Mixing spots carries over to games better than 20 shots from one place.',
 groups:[
 {g:'1. Ray Allen ladder',ex:[
  {n:'Ray Allen ladder: 5 lines (both corners, both wings, middle), climb from the rim to the three-point line',d:'2 × 30 makes',w:'Each step up a line is one make: 6 per line, 5 lines. A miss sends you back to the start of that line.'}]},
 {g:'2. Threes around the arc',ex:[
  {n:'7-spot threes: corner, wing, slot, top, slot, wing, corner. Make 2 in a row to move to the next spot',d:'2 × 14 makes',w:'2 makes in a row at each of the 7 spots. Goal: under 25 shots.'},
  {n:'Random spots: a partner calls the spot after every shot',d:'3 × 6 makes',w:'You never know where the next shot comes from, like in a game.'}]},
 {g:'3. Rhythm',ex:[
  {n:'Rhythm threes: shoot fast, in rhythm, count your makes',d:'3 × 8 makes',w:'Shoot fast and count your shots. Goal: 8 makes in under 15 shots.'},
  {n:'Free throws',d:'2 × 8 makes',w:'Finish with free throws, like in a game.'}]}]},

{id:'shdribble',shots:72,n:'Off the dribble',t:'Pull-ups, step-backs and shot-fake threes',time:'20 min',freq:'2 times a week',
 intro:'Get to your spot in one or two hard dribbles, cover ground on the dribble, stop on balance and rise straight up. Go both directions every set.',
 groups:[
 {g:'1. Pull-ups',ex:[
  {n:'One-dribble pull-up jumper from the wing',d:'2 × 3 makes per side',w:'Quick stop and rise.'},
  {n:'Two-dribble pull-up at the free throw line',d:'2 × 3 makes per side',w:'Attacking the middle, the most common pull-up.'},
  {n:'Hesitation pull-up, Kevin Durant style',d:'2 × 3 makes per side',w:'Freeze the defender, then rise.'}]},
 {g:'2. Creating space',ex:[
  {n:'Shot fake, one dribble, three',d:'2 × 3 makes per side',w:'From Ray Allen\'s three-point workout: the fake gets the closeout to fly by.'},
  {n:'Step-back three',d:'2 × 3 makes per side',w:'Push off the front foot to create space.'},
  {n:'Pull-up game: pull-ups from anywhere, game speed',d:'2 × 6 makes',w:'Game speed. Goal: 6 makes in under 10 shots.'}]}]},

{id:'shmove',shots:83,n:'Shooting on the move',t:'The Hornacek drill, curls, flares and Curry\'s star drill',time:'30 min',freq:'2 times a week · the most tiring shooting day',
 intro:'Shooters score on the move. Curry\'s offseason drills rarely have more than a few shots from one spot and mix running with shooting. Sprint into every catch, land balanced and shoot.',
 groups:[
 {g:'1. Hornacek drill',ex:[
  {n:'Hornacek drill: run from spot to spot, one shot per spot. Rounds with 7, 6, 5, 4 and 3 spots, 2 free throws between rounds',d:'5 × 7 makes',w:'Jeff Hornacek\'s drill: keep moving through the spots until you have 7 makes, with 2 free throws between rounds.'}]},
 {g:'2. Off screens',ex:[
  {n:'Curl jumper: run around a chair or cone, catch and shoot',d:'2 × 3 makes per side',w:'Shooting off a curl screen.'},
  {n:'Flare three: step away from the cone, catch and shoot',d:'2 × 3 makes per side',w:'Fading to the open spot.'}]},
 {g:'3. Curry star drill',ex:[
  {n:'Star drill: shots from the corner, baseline and wing, with a full-court sprint between shots',d:'3 × 8 makes',w:'Curry\'s goal: 8 makes in 10 shots, or the set repeats.'}]}]},

{id:'shfatigue',shots:36,n:'Shooting under fatigue',t:'Free throws and threes when you are tired',time:'15 min',freq:'Once or twice a week · at the end of practice',
 intro:'Games are decided when you are tired, so practice threes at a high heart rate. Before every shot, look at the back of the rim and say your cue word: both hold up better than thinking about your arm.',
 groups:[
 {g:'Tired shooting',ex:[
  {n:'Sprint baseline to baseline, then make 2 free throws',d:'5 × 2 makes',w:'Sprint, then shoot free throws until you make 2. Like the end of a game.'},
  {n:'20 seconds of defensive slides, then make a three',d:'6 × 1 make',w:'Slides, then threes until one goes in.'},
  {n:'5 burpees, then make 2 free throws',d:'5 × 2 makes',w:'Burpees, then free throws until you make 2.'},
  {n:'Threes right after a full-court sprint',d:'2 × 5 makes',w:'Count how many shots you needed and compare to a fresh day.'}]}]},

{id:'shtest',shots:84,n:'Weekly shooting test',t:'The same tests every week, so you can see your progress',time:'15 min',freq:'Once a week, on a fresh day',
 intro:'Every drill is a game. Do the same tests every week, write the scores down, and log your spot-ups in the Shooting tab so the shot chart shows your progress. Dave Hopla, one of the best shooters ever, writes down every shot he takes.',
 groups:[
 {g:'Tests',ex:[
  {n:'Mikan drill: count your shots',d:'1 × 20 makes',w:'Score: shots needed for 20 makes. Goal: under 23.'},
  {n:'Block to block: shots just outside the lane, both sides',d:'1 × 15 makes',w:'Score: shots needed. Goal: under 20.'},
  {n:'7-spot threes: make 2 in a row to move on',d:'1 × 14 makes',w:'Score: shots needed for all 7 spots. Goal: under 25.'},
  {n:'Threes around the arc: 3 makes from each of 5 spots',d:'1 × 15 makes',w:'3 makes from each of 5 spots. Score: shots needed. Goal: under 30.'},
  {n:'Free throws',d:'1 × 20 makes',w:'Score: shots needed. Goal: under 24.'}]}]},

{id:'shfull',shots:213,n:'Full shooting workout',t:'Everything in one session, in the order the pros use',time:'60 min',freq:'2 to 3 times a week',
 intro:'The order follows the routines of top shooters: hands first, then form close to the rim, then catch and shoot, then shots off the dribble and on the move, and tired free throws at the end. Shoot at game speed: 100 game-speed shots beat 500 lazy ones.',
 groups:[
 {g:'1. Warm up the hands',ex:[
  {n:'Stationary dribble series: pound, crossover, between the legs',d:'2 × 20 dribbles each',w:'Hands ready before the first shot.'},
  {n:'Mikan drill: alternating hook layups under the rim',d:'2 × 20 makes',w:'Touch at the rim.'}]},
 {g:'2. Form',ex:[
  {n:'Form ladder: 5 makes close, one big step back, 5 more',d:'5 × 10 makes',w:'One angle per set.'}]},
 {g:'3. Catch and shoot',ex:[
  {n:'Ray Allen ladder: 5 lines, one step back per make, a miss starts the line over',d:'1 × 30 makes',w:'6 makes per line, 5 lines. A miss starts the line over.'},
  {n:'7-spot threes: make 2 in a row to move to the next spot',d:'2 × 14 makes',w:'Goal: all 7 spots in under 25 shots.'}]},
 {g:'4. Off the dribble and on the move',ex:[
  {n:'One-dribble pull-up jumper from the wing',d:'2 × 3 makes per side',w:'Quick stop and rise.'},
  {n:'Step-back three',d:'2 × 3 makes per side',w:'Creating space.'},
  {n:'Hornacek drill: run spot to spot, one shot per spot, 7 then 5 then 3 spots',d:'3 × 7 makes',w:'Keep moving through the spots until you have 7 makes.'}]},
 {g:'5. Tired free throws',ex:[
  {n:'Sprint baseline to baseline, then make 2 free throws',d:'5 × 2 makes',w:'Sprint, then free throws until you make 2.'},
  {n:'Make 10 free throws in a row',d:'1 × 10 makes in a row',w:'Start over after a miss.'}]}]},
{id:'rcpost',n:'Post-practice stretch',t:'Slow holds for hips, hamstrings, calves and back',time:'12 min',freq:'After every practice · about 12 minutes',
 intro:'Long holds belong after practice, not right before you jump: holding a stretch for a long time can take a little pop out of your legs for a while. Breathe out slowly as you sink into each stretch and keep it gentle, never painful.',
 groups:[
 {g:'1. Calm down',ex:[
  {n:"Child's pose with slow breathing",d:'1 × 60 seconds',w:'Breathe in for 4 seconds, out for 6.'}]},
 {g:'2. Hips and legs',ex:[
  {n:'Half-kneeling hip flexor stretch',d:'2 × 30 seconds per side',w:'Squeeze the back glute and reach up. Sitting all day and sprinting both tighten this spot.'},
  {n:'Seated hamstring fold',d:'2 × 30 seconds',w:'Long back, chest toward the knees.'},
  {n:'Pigeon stretch',d:'2 × 30 seconds per side',w:'Deep hip and glute. Keep the hips square.'},
  {n:'Knee-to-wall calf and ankle stretch',d:'2 × 30 seconds per side',w:'Heel down, knee toward the wall. Ankles take a beating in basketball.'}]},
 {g:'3. Upper back',ex:[
  {n:'Open book: side-lying chest opener',d:'1 × 30 seconds per side',w:'Let the top arm fall back and follow it with your eyes.'},
  {n:'Lying breathing, knees bent',d:'1 × 60 seconds',w:'Hand on the belly, slow breaths. Tells the body practice is over.'}]}]},

{id:'rcflow',n:'Mobility flow',t:'Moving mobility for hips, ankles, spine and shoulders',time:'12 min',freq:'Before practice or on any day · about 12 minutes',
 intro:'Mobility in motion: big, controlled movements instead of long holds, so it fits before practice too. Move slowly through the full range without forcing it.',
 groups:[
 {g:'1. Legs',ex:[
  {n:'Leg swings front to back',d:'1 × 30 seconds per side',w:'Hold a wall. Loosen the hips gradually.'},
  {n:'Leg swings side to side',d:'1 × 30 seconds per side',w:'For the inner thigh and the side of the hip.'},
  {n:'Knee-to-wall ankle rocks',d:'2 × 10 per side',w:'Rock the knee over the toes, heel stays down.'}]},
 {g:'2. Spine',ex:[
  {n:'Cat-cow',d:'2 × 30 seconds',w:'Round the back up, then let it sink. Slow.'},
  {n:'Thread the needle',d:'1 × 30 seconds per side',w:'Upper back rotation, great for shooters.'}]},
 {g:'3. Whole body',ex:[
  {n:"World's greatest stretch",d:'2 × 30 seconds per side',w:'Lunge, elbow down to the foot, then rotate the arm to the ceiling.'},
  {n:'Deep squat hold with prying',d:'2 × 30 seconds',w:'Elbows push the knees out, rock side to side.'},
  {n:'Arm circles and shoulder rolls',d:'1 × 40 seconds',w:'Small to big circles, both directions.'}]}]},

{id:'rcgame',n:'After a game',t:'Gentle recovery for the night after a game',time:'15 min',freq:'After games and hard practices · about 15 minutes',
 intro:'After a game the goal is to calm the body down, not to work hard. Everything is easy and slow, with long breaths. Sleep, water and food do the rest.',
 groups:[
 {g:'1. Bring the heart rate down',ex:[
  {n:'Easy walk or very slow jog',d:'1 × 120 seconds',w:'Just keep moving lightly.'},
  {n:'Legs up the wall',d:'1 × 120 seconds',w:'Lie on your back with your legs resting up a wall.'}]},
 {g:'2. Easy stretches',ex:[
  {n:"Child's pose with slow breathing",d:'1 × 60 seconds',w:'Let the back relax.'},
  {n:'Half-kneeling hip flexor stretch',d:'1 × 45 seconds per side',w:'Gentle, no pushing.'},
  {n:'Pigeon stretch',d:'1 × 45 seconds per side',w:'Breathe into the hip.'},
  {n:'Seated hamstring fold',d:'1 × 45 seconds',w:'Easy fold, knees can bend a little.'}]},
 {g:'3. Switch off',ex:[
  {n:'Lying breathing, knees bent',d:'1 × 120 seconds',w:'4 seconds in, 6 seconds out.'}]}]},

{id:'rcankle',n:'Ankles and hips',t:'Mobility for the joints basketball uses most',time:'10 min',freq:'2 to 3 times a week · about 10 minutes',
 intro:'Ankles and hips that move well help you land softer, cut sharper and get lower on defense. Do it on days off or after a warm-up.',
 groups:[
 {g:'1. Ankles',ex:[
  {n:'Knee-to-wall ankle rocks',d:'2 × 10 per side',w:'Move the foot a little further from the wall each week.'},
  {n:'Straight-leg calf stretch on the wall',d:'2 × 30 seconds per side',w:'Back leg straight, heel down.'},
  {n:'Single-leg balance',d:'2 × 30 seconds per side',w:'Eyes closed if it is easy.'}]},
 {g:'2. Hips',ex:[
  {n:'90/90 hip switches',d:'2 × 8 per side',w:'Sit tall and switch the knees from side to side.'},
  {n:'Adductor rock-backs',d:'2 × 10',w:'On hands and knees, one leg out to the side, sit back.'},
  {n:'Deep squat hold with prying',d:'2 × 30 seconds',w:'Get comfortable at the bottom.'}]}]},
{id:'bhfull',n:'Ball handling workout',t:'Hand speed, ball control and changes of pace in one session',time:'30 min',freq:'2 to 3 times a week · about 30 minutes · the last part needs a 3 to 4 meter lane',
 intro:'One session that covers all three skills. It starts with control to wake up the hands, moves to hand speed while you are fresh, then control under pressure, and ends with game moves that change pace. Rest 20 seconds between sets.',
 groups:[
 {g:'1. Warm-up',note:'1 minute',ex:[
  {n:'Around the world: head, waist and legs',d:'2 × 30 seconds',w:'Wakes up the fingertips.'}]},
 {g:'2. Hand speed',note:'8 minutes',ex:[
  {n:'Ankle-high speed dribble, fingertips only',d:'2 × 15 seconds per hand',w:'The fastest, lowest dribble.'},
  {n:'Rapid crossover in front',d:'2 × 20 seconds',w:'A quick, low cross from hand to hand.'},
  {n:'Continuous between the legs',d:'2 × 20 seconds',w:'Wide stance, ball low and fast.'},
  {n:'30-second crossover test: count your crossovers',d:'30 seconds',w:'Write down the number and beat it next time.'}]},
 {g:'3. Control under pressure',note:'7 minutes',ex:[
  {n:'Eyes-up dribble: a partner holds up fingers, you call the number',d:'2 × 30 seconds',w:'Seeing the court while dribbling.'},
  {n:'Dribble with one hand, toss and catch a tennis ball with the other',d:'2 × 30 seconds per hand',w:'Control while your attention is elsewhere.'},
  {n:'Two balls alternating',d:'2 × 20 seconds',w:'Makes the weak hand work as hard as the strong one.'}]},
 {g:'4. Changes of pace',note:'10 minutes',ex:[
  {n:'Hesitation dribble: slow walk, sudden hesi, explode 3 meters',d:'2 × 4 per hand',w:'Freezing the defender before the drive.'},
  {n:'In-and-out dribble into a burst',d:'2 × 4 per hand',w:'Selling one direction and attacking it.'},
  {n:'Crossover into a long, low first step',d:'2 × 4 each way',w:'Getting past the defender\'s hip.'},
  {n:'Speed on a clap: the coach claps and you switch between slow and fast',d:'2 × 20 seconds',w:'Changing pace on a signal, like in a game.'}]}]},
{id:'bhstill',n:'Stand-still ball handling',t:'A full ball handling workout without moving your feet',time:'25 min',freq:'3 to 4 times a week · about 25 minutes · fits in 2 × 2 meters',
 intro:'Every drill is done in one spot, so it works in a crowded gym, a hallway or at home. Stay in a low, wide stance and keep your feet still. Changes of pace here come from the rhythm of the dribble, not from running. Rest 20 seconds between sets.',
 groups:[
 {g:'1. Warm-up',note:'1 minute',ex:[
  {n:'Around the world: head, waist and legs',d:'2 × 30 seconds',w:'Wakes up the fingertips.'}]},
 {g:'2. Hand speed',note:'7 minutes',ex:[
  {n:'Waist-high pound dribble',d:'2 × 20 seconds per hand',w:'Strength in the fingers and wrist.'},
  {n:'Ankle-high speed dribble, fingertips only',d:'2 × 15 seconds per hand',w:'The fastest, lowest dribble.'},
  {n:'Rapid crossover in front',d:'2 × 20 seconds',w:'A quick, low cross from hand to hand.'},
  {n:'Continuous between the legs',d:'2 × 20 seconds',w:'Wide stance, ball low and fast.'}]},
 {g:'3. Rhythm changes in place',note:'7 minutes',ex:[
  {n:'Slow and fast: 3 high, slow dribbles, then 3 hard, low pounds',d:'2 × 20 seconds per hand',w:'The slow-to-fast contrast that beats a defender, without moving.'},
  {n:'Hesitation in place: rise up tall, then drop low and pound hard',d:'2 × 6 per hand',w:'Selling the hesitation with your body.'},
  {n:'Combo: in-and-out, then crossover, then between the legs',d:'2 × 20 seconds',w:'Linking moves the way you use them in a game.'},
  {n:'Behind the back into a crossover',d:'2 × 20 seconds',w:'Quick changes of hand under pressure.'}]},
 {g:'4. Control and two balls',note:'6 minutes',ex:[
  {n:'Eyes-up dribble: a partner holds up fingers, you call the number',d:'2 × 30 seconds',w:'Seeing the court while dribbling.'},
  {n:'Dribble with one hand, toss and catch a tennis ball with the other',d:'2 × 30 seconds per hand',w:'Control while your attention is elsewhere.'},
  {n:'Two balls at the same time, then alternating',d:'2 × 20 seconds of each',w:'Both hands as strong as each other.'}]}]}
];
const SRCS=[
 ['Integrative Neuromuscular Training for Youth Basketball Players, NSCA','https://www.nsca.com/education/articles/nsca-coach/integrative-neuromuscular-training-for-youth-basketball-players/'],
 ['Meta-analysis: plyometric training in youth basketball players, Zhou 2024','https://pmc.ncbi.nlm.nih.gov/articles/PMC11457583'],
 ['Plyometric jump training in basketball players, Ramirez-Campillo','https://pmc.ncbi.nlm.nih.gov/articles/PMC9729929/'],
 ['Strength and Conditioning in the Young Athlete, HSS Journal 2024','https://pmc.ncbi.nlm.nih.gov/articles/PMC11299322'],
 ['Position statement on youth resistance training, 2014 International Consensus','https://pubmed.ncbi.nlm.nih.gov/24055781/'],
 ['Injuries in youth basketball: review 2024','https://pmc.ncbi.nlm.nih.gov/articles/PMC11534288'],
 ['Lower extremity muscle injuries consensus, BJSM','https://pmc.ncbi.nlm.nih.gov/articles/PMC7212929'],
 ['Change of direction speed tests in basketball, Sugiyama 2021','https://pmc.ncbi.nlm.nih.gov/articles/PMC8117963'],
 ['Computerized agility training vs rope ladder, Frontiers 2026','https://www.frontiersin.org/articles/10.3389/fphys.2026.1772554']];

