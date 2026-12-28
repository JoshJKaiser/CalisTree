/*
 * Skill data. Edit this file to change progressions, gates or prescriptions.
 *
 * S(id, name, branch, col, row, tier, unit, start, goal, prerequisites, pose, gear, cue, training, milestone)
 *   unit      r = reps, s = seconds, R = reps per side, H = seconds per side
 *   start     first target once the skill unlocks
 *   goal      best single clean set that counts as mastered
 *   prereqs   { skillId: best single set needed there before this skill unlocks }
 *   gear      B pull-up bar, F floor mat, D dip bars, A ab wheel, P parallettes, V weighted vest, W wall
 *   training  'exercise | sets × reps'
 */
const BRANCHES = {
  levers:   { name: 'Levers',   sub: 'Rows, front & back lever', x: 0,    y: -1, color: '#9a7bf0' },
  pull:     { name: 'Pull',     sub: 'Pull-ups to muscle-up',    x: 7,    y: -1, color: '#2fb5b0' },
  overhead: { name: 'Overhead', sub: 'Dips & handstands',        x: 14.5, y: -1, color: '#3f8fe8' },
  core:     { name: 'Core',     sub: 'L-sit, hanging & ab wheel', x: 0,   y: 1,  color: '#ee7a35' },
  legs:     { name: 'Legs',     sub: 'Pistol & shrimp squats',   x: 8,    y: 1,  color: '#5cb85f' },
  push:     { name: 'Push',     sub: 'Push-ups to planche',      x: 15,   y: 1,  color: '#e5484d' },
};
const TIERS = ['', 'Beginner', 'Intermediate', 'Advanced', 'Elite'];
const GEAR = { B: 'Pull-up bar', F: 'Floor mat', D: 'Dip bars', A: 'Ab wheel', P: 'Parallettes', V: 'Weighted vest', W: 'Wall' };

const SKILLS = [];
function S(id, name, branch, col, row, tier, unit, start, goal, pre, pose, gear, cue, train, milestone) {
  SKILLS.push({ id, name, branch, col, row, tier, unit, start, goal, pre, pose, gear, cue,
    train: train.map(t => t.split('|').map(x => x.trim())), milestone: !!milestone });
}

/* ───────────── PULL ───────────── */
S('hang','Dead Hang','pull',2.5,0,1,'s',10,45,{},'hang','B','Full grip, arms straight, ribs down. Breathe normally.',
  ['Dead hang | 3 × 15–30 s','Active hang, shoulders pulled down | 3 × 10–15 s','Feet-assisted hang, toes on floor | 2 × 45 s']);
S('scap','Scapular Pull','pull',2.5,1,1,'r',5,12,{hang:30},'scap','B','Elbows stay locked. Only the shoulder blades move, down and back.',
  ['Scapular pull, 1 s hold at top | 3 × 6–10','Active hang | 3 × 15–20 s','Bent-knee row under dip bars | 3 × 8–12']);
S('archhang','Arch Hang','pull',4.5,2,1,'r',4,10,{scap:10},'archhang','B','From a scapular pull, lift the chest to the bar line and squeeze the blades together.',
  ['Arch hang, 2 s hold | 3 × 5–8','Scapular pull | 2 × 12','Arch body hold on mat | 3 × 20–30 s']);
S('pullneg','Pull-Up Negative','pull',2.5,2,1,'r',3,8,{scap:10},'pullneg','B','Jump to the top, then take 5 seconds to reach a full hang. Count only reps of 5 s or slower.',
  ['Pull-up negative, 5–8 s down | 3 × 3–5','Top hold, chin over bar | 3 × 8–12 s','Bodyweight row | 3 × 8–12']);
S('chinup','Chin-Up','pull',0.5,3,1,'r',2,12,{pullneg:6},'chinup','B','Palms toward you. Start every rep from straight arms.',
  ['Chin-up | 3 × 3–8','Chin-up negative, 5 s | 2 × 4','Bodyweight row, palms up | 3 × 8–12']);
S('pullup','Pull-Up','pull',2.5,3,1,'r',2,15,{pullneg:6},'pullup','B','Dead hang to chin over the bar. No kick or swing.',
  ['Pull-up | 3 × 5–8','Pull-up negative after last set, 5 s | 2 × 3','Scapular pull | 2 × 10'],1);
S('wpullup','Vest Pull-Up (10 lb)','pull',0,4,2,'r',3,10,{chinup:10,pullup:12},'wpullup','BV','Start with the vest at 2–5 lb and build to 10 lb. Log sets done at 10 lb.',
  ['Vest pull-up, 5–10 lb | 4 × 4–6','Slow vest negative, 6–8 s | 2 × 3','Bodyweight pull-up back-off set | 1 × max minus 1']);
S('widepull','Wide Pull-Up','pull',1.5,4,2,'r',4,10,{pullup:10},'widepull','B','Hands about 1.5 × shoulder width. Drive elbows down to the ribs.',
  ['Wide pull-up | 3 × 5–8','Wide top hold | 3 × 10 s','Wide row | 3 × 8–10']);
S('lsitpull','L-Sit Pull-Up','pull',2.5,4,2,'r',3,10,{pullup:10,lsit:10},'lsitpull','B','Legs stay parallel to the floor for the whole rep.',
  ['L-sit pull-up | 4 × 3–5','Tuck L-sit pull-up | 2 × 6–8','Hanging L-hold | 3 × 10–15 s']);
S('pullover','Pullover','pull',3.5,4,2,'r',1,5,{pullup:8,hlr:8},'pullover','B','Pull high while lifting the hips to the bar, then roll over into support. Needs clear space above the bar.',
  ['Pullover | 4 × 1–3','Slow pullover descent | 3 × 2','Pull-up with leg raise at the top | 3 × 4–6']);
S('c2b','Chest-to-Bar Pull-Up','pull',4.5,4,2,'r',2,10,{pullup:10,archhang:10},'c2b','B','The chest touches the bar on each rep. Lean back slightly and lead with the sternum.',
  ['Chest-to-bar pull-up | 4 × 3–5','Chest-to-bar top hold | 3 × 5–8 s','Arch hang | 2 × 8']);
S('typewriter','Typewriter Pull-Up','pull',1.5,5,3,'R',2,6,{widepull:8},'typewriter','B','Chin stays above the bar while you travel from hand to hand.',
  ['Typewriter pull-up | 4 × 2–4 per side','Off-centre top hold | 3 × 6–10 s per side','Wide pull-up | 2 × 6–8']);
S('highpull','High Pull-Up','pull',4.5,5,3,'r',1,6,{c2b:8},'highpull','B','Pull explosively until the bar reaches the lower ribs. Stop the set when height drops.',
  ['High pull-up, full rest | 5 × 2–3','Chest-to-bar pull-up | 3 × 5','Straight bar dip | 3 × 6–8']);
S('archer','Archer Pull-Up','pull',1.5,6,3,'R',2,8,{typewriter:5},'archer','B','Pull to one hand while the other arm straightens along the bar.',
  ['Archer pull-up | 4 × 3–5 per side','Archer negative, 5 s | 2 × 3 per side','Vest pull-up | 3 × 5']);
S('muneg','Muscle-Up Negative','pull',4.5,6,3,'r',2,5,{highpull:5,sbdip:10},'muneg','B','Start in support, lower through the transition slowly with the bar close to the body.',
  ['Muscle-up negative, 5 s | 4 × 2–3','High pull-up | 4 × 3','Straight bar dip, deep | 3 × 6–8']);
S('oaneg','One-Arm Pull-Up Negative','pull',0.5,7,4,'R',1,5,{archer:8,wpullup:8},'oaneg','B','Lower for 5 seconds or longer without letting the elbow drop suddenly. Stop if the elbow hurts.',
  ['One-arm negative, 5–8 s | 4 × 1–3 per side','One-arm top hold | 3 × 5–8 s per side','Archer pull-up | 3 × 5 per side']);
S('muscleup','Muscle-Up','pull',4.5,7,3,'r',1,5,{muneg:5,c2b:8},'muscleup','B','Pull to the waist, turn the wrists over, then press out. Needs clear space above the bar; not for doorway bars.',
  ['Muscle-up, full rest | 5 × 1–2','Muscle-up negative | 3 × 3','High pull-up | 3 × 3–5'],1);
S('oapull','One-Arm Pull-Up','pull',0.5,8,4,'R',1,3,{oaneg:5},'oapull','B','From a dead hang with the free arm off the bar. One clean rep per side already counts as achieved.',
  ['One-arm pull-up attempt | 5 × 1 per side','One-arm negative, 6–8 s | 3 × 2 per side','Vest pull-up, 10 lb | 3 × 5'],1);
S('lsitmu','L-Sit Muscle-Up','pull',3.5,8,4,'r',1,3,{muscleup:5,lsitpull:8},'lsitmu','B','Hold the L from hang to support. No kip is possible in this position.',
  ['L-sit muscle-up | 5 × 1','Tuck L muscle-up | 3 × 2','L-sit pull-up, chest to bar | 3 × 4–6']);
S('strictmu','Strict Muscle-Up','pull',4.5,8,4,'r',1,5,{muscleup:5,pullup:15},'strictmu','B','From a dead stop with legs still. No swing or knee drive.',
  ['Strict muscle-up | 5 × 1–3','Slow transition negative | 3 × 3','Vest pull-up, chest to bar | 3 × 4–6']);

/* ───────────── LEVERS ───────────── */
S('bentrow','Bent-Knee Row','levers',1,0,1,'r',5,15,{},'bentrow','D','Hang under the dip bars with knees bent. Pull the chest to bar height. Check the bars are stable first.',
  ['Bent-knee row | 3 × 8–12','Top hold | 3 × 10 s','Scapular pull | 2 × 8']);
S('row','Bodyweight Row','levers',1,1,1,'r',5,15,{bentrow:12},'row','D','Legs straight, body in one line. Lower until arms are straight.',
  ['Bodyweight row | 3 × 5–8','Row negative, 5 s | 2 × 5','Hollow body hold | 3 × 20–30 s']);
S('widerow','Wide Row','levers',1,2,1,'r',5,12,{row:12},'widerow','D','Flare the elbows to about 60–80° and squeeze the blades together.',
  ['Wide row | 3 × 6–10','Bodyweight row, 2 s top hold | 2 × 8','Arch hang | 2 × 8']);
S('archerrow','Archer Row','levers',0,3,2,'R',3,10,{widerow:12},'archerrow','D','One arm pulls while the other stays straight and assists.',
  ['Archer row | 3 × 4–8 per side','Archer top hold | 2 × 8 s per side','Wide row | 2 × 10']);
S('oarow','One-Arm Row','levers',0,4,3,'R',2,8,{archerrow:10},'oarow','D','Feet wide, hips square. Resist rotation.',
  ['One-arm row | 4 × 3–5 per side','One-arm row, bent knee | 2 × 6–8 per side','One-arm plank | 3 × 15 s per side']);
S('tuckfl','Tuck Front Lever','levers',3,3,2,'s',5,25,{pullup:8,row:12,hlr:8},'tuckfl','B','Arms straight, shoulders pulled down, back parallel to the floor.',
  ['Tuck front lever hold | 5 × 8–12 s','Tuck front lever raise from hang | 3 × 4–6','Pull-up | 3 × 5–8']);
S('tuckflrow','Tuck Front Lever Row','levers',2,4,2,'r',3,10,{tuckfl:15},'tuckflrow','B','Hips stay level with the shoulders through the row.',
  ['Tuck front lever row | 4 × 4–6','Tuck front lever hold | 3 × 10–15 s','Archer row | 2 × 6 per side']);
S('advfl','Advanced Tuck Front Lever','levers',3,4,2,'s',4,15,{tuckfl:20},'advfl','B','Flat back, knees over hips. The hip angle opens to 90°.',
  ['Advanced tuck hold | 5 × 6–10 s','Advanced tuck negative from inverted | 3 × 3','Tuck front lever row | 3 × 6–8']);
S('advflrow','Advanced Tuck Front Lever Row','levers',2,5,3,'r',2,8,{tuckflrow:8,advfl:10},'advflrow','B','Pull the bar to the lower ribs while the back stays flat.',
  ['Advanced tuck row | 4 × 3–5','Advanced tuck hold | 3 × 10 s','Tuck row | 2 × 8']);
S('strfl','Straddle Front Lever','levers',3,5,3,'s',2,10,{advfl:12},'strfl','B','Start with a wide straddle and narrow it over time. One-leg front lever is a fair intermediate.',
  ['Straddle hold | 5 × 3–8 s','One-leg front lever | 3 × 5–8 s per side','Straddle negative from inverted, 5 s | 3 × 2–3']);
S('strflrow','Straddle Front Lever Row','levers',2,6,4,'r',1,6,{advflrow:8,strfl:8},'strflrow','B','Keep the hips from dropping at the bottom of each rep.',
  ['Straddle row | 5 × 2–3','Advanced tuck row | 3 × 5–8','Straddle hold | 3 × 6–8 s']);
S('frontlever','Front Lever','levers',3,6,4,'s',2,10,{strfl:8},'frontlever','B','Legs together, glutes tight, arms straight. A 3 s hold counts as first contact.',
  ['Full front lever hold | 5 × 2–5 s','Front lever negative from inverted | 4 × 2','Straddle row | 3 × 3–5'],1);
S('flrow','Front Lever Row','levers',2,7,4,'r',1,3,{frontlever:6,strflrow:5},'flrow','B','Full lever position throughout. Partial range is common at first; log full range only.',
  ['Front lever row | 5 × 1–2','Straddle row | 3 × 4–6','Front lever hold | 3 × 5–8 s']);
S('flpull','Front Lever Pull to Inverted','levers',3,7,4,'r',1,5,{frontlever:6},'flpull','B','Straight arms from hang, through the lever, to inverted hang.',
  ['Front lever pull | 5 × 1–3','Advanced tuck pull | 3 × 5','Front lever hold | 3 × 5 s']);
S('tuckstc','Tuck Skin the Cat','levers',5,0,1,'r',1,6,{hang:30,hkr:10},'tuckstc','B','Rotate slowly and go only as far as the shoulders are comfortable. Needs clearance under the bar.',
  ['Tuck skin the cat, slow | 3 × 2–4','Tuck inverted hang | 3 × 10–15 s','Hanging knee raise | 3 × 8–12']);
S('german','German Hang','levers',5,1,1,'s',5,30,{tuckstc:4},'german','B','Lower into the shoulder stretch gradually. Keep toes near the floor until it is comfortable.',
  ['German hang, partly foot supported | 3 × 10–20 s','Tuck skin the cat | 3 × 3–5','Reverse plank | 3 × 20–30 s']);
S('pikestc','Pike Skin the Cat','levers',5,2,2,'r',2,6,{german:20,tuckstc:6},'pikestc','B','Legs straight throughout. Three to five seconds each way.',
  ['Pike skin the cat | 3 × 3–5','German hang | 3 × 15–20 s','Hanging leg raise | 3 × 6–10']);
S('tuckbl','Tuck Back Lever','levers',5,3,2,'s',5,20,{pikestc:5},'tuckbl','B','Hips level with shoulders. Biceps and elbows need gradual loading here.',
  ['Tuck back lever hold | 5 × 8–12 s','Skin the cat | 3 × 3','German hang | 2 × 20 s']);
S('advbl','Advanced Tuck Back Lever','levers',5,4,2,'s',5,15,{tuckbl:15},'advbl','B','Open the hips to 90° with a flat back.',
  ['Advanced tuck hold | 5 × 6–10 s','Negative from inverted to advanced tuck | 3 × 3','Arch body hold | 3 × 30 s']);
S('strbl','Straddle Back Lever','levers',5,5,3,'s',3,12,{advbl:12},'strbl','B','Squeeze glutes and keep the straddle active.',
  ['Straddle hold | 5 × 4–8 s','Straddle negative from inverted, 5 s | 3 × 2–3','Pike skin the cat | 2 × 4']);
S('backlever','Back Lever','levers',5,6,3,'s',3,10,{strbl:10},'backlever','B','Legs together, arms straight, body level.',
  ['Back lever hold | 5 × 3–6 s','Back lever negative from inverted | 3 × 2–3','Straddle hold | 2 × 8–10 s'],1);
S('blpull','Back Lever Pullout','levers',5,7,4,'r',1,5,{backlever:8},'blpull','B','From the lever, pull back to inverted with straight arms.',
  ['Back lever pullout | 5 × 1–3','Straddle pullout | 3 × 3','Back lever hold | 3 × 6–8 s']);
S('germanpull','German Hang Pullout','levers',5,8,4,'r',1,3,{blpull:5,german:30},'germanpull','B','Reverse the whole arc from German hang with legs straight.',
  ['German hang pullout | 5 × 1','Advanced tuck pullout from German hang | 3 × 3','Back lever pullout | 3 × 3']);

/* ───────────── OVERHEAD ───────────── */
S('support','Support Hold','overhead',1,0,1,'s',10,45,{},'support','D','Elbows locked, shoulders pushed down away from the ears.',
  ['Support hold | 3 × 15–30 s','Support shrugs, straight arms | 3 × 6–10','Push-up or incline push-up | 3 × 8–12']);
S('dipneg','Dip Negative','overhead',1,1,1,'r',3,8,{support:30},'dipneg','D','Five seconds down, step back up. Stop where the upper arm is parallel to the floor.',
  ['Dip negative, 5 s | 3 × 4–6','Support hold | 3 × 30 s','Push-up | 3 × 8–12']);
S('dip','Dip','overhead',1,2,1,'r',3,15,{dipneg:6},'dip','D','Upper arms at least parallel, elbows locked at the top.',
  ['Dip | 3 × 5–8','Dip negative after last set | 2 × 3','Support shrugs | 2 × 10'],1);
S('wdip','Vest Dip (10 lb)','overhead',0,3,2,'r',4,12,{dip:15},'wdip','DV','Build the vest from 2–5 lb to 10 lb. Log sets done at 10 lb.',
  ['Vest dip, 5–10 lb | 4 × 5–8','Bottom pause dip, 2 s | 2 × 6','Bodyweight dip | 1 × max minus 1']);
S('sbdip','Straight Bar Dip','overhead',1,3,2,'r',3,12,{dip:10},'sbdip','B','On top of the pull-up bar, lower until the bar touches the lower chest. Lean forward. Needs clear space above the bar.',
  ['Straight bar dip | 4 × 4–8','Straight bar support | 3 × 20 s','Dip, deep | 2 × 8']);
S('lsitdip','L-Sit Dip','overhead',2,3,2,'r',3,10,{dip:12,lsit:10},'lsitdip','D','Hold the legs level for the whole set.',
  ['L-sit dip | 4 × 3–6','Tuck L-sit dip | 2 × 8','L-sit on dip bars | 3 × 10–15 s']);
S('russiandip','Russian Dip','overhead',0,4,3,'r',2,8,{wdip:10},'russiandip','D','From the bottom of a dip, rock back until the forearms rest on the bars, then return. Pad the bars if needed.',
  ['Russian dip | 4 × 3–5','Russian dip negative | 2 × 4','Vest dip | 3 × 6–8']);
S('wallplank','Wall Plank','overhead',5,0,1,'s',10,45,{},'wallplank','FW','Feet on the wall at hip height, hands on the mat, body straight. Push the floor away.',
  ['Wall plank | 3 × 20–30 s','Plank shoulder taps | 3 × 8 per side','Wrist rocks on mat | 2 × 10']);
S('pike','Pike Push-Up','overhead',3,1,1,'r',4,12,{pushup:10},'pike','F','Hips high. The head travels forward of the hands to form a triangle.',
  ['Pike push-up | 3 × 6–10','Pike hold | 3 × 20 s','Wall plank | 3 × 30 s']);
S('wallhs','Chest-to-Wall Handstand','overhead',5,1,1,'s',10,60,{wallplank:40},'wallhs','FW','Walk the feet up and the hands in. Toes touch, ribs in, shoulders by the ears.',
  ['Chest-to-wall handstand | 4 × 20–40 s','Wall walk | 3 × 3–5','Hollow body hold | 3 × 30 s']);
S('elevpike','Elevated Pike Push-Up','overhead',3,2,2,'r',4,12,{pike:12},'elevpike','FDP','Feet raised on a dip bar or a parallette, hips over the shoulders.',
  ['Elevated pike push-up | 4 × 5–8','Pike push-up on parallettes, deeper | 2 × 8','Chest-to-wall handstand | 3 × 30 s']);
S('handstand','Freestanding Handstand','overhead',5,2,2,'s',3,45,{wallhs:60},'handstand','F','Balance with the fingertips. Practise the bail (cartwheel out) before leaving the wall.',
  ['Kick-up to balance attempts | 10 min practice','Toe pulls off the wall | 4 × 5','Chest-to-wall handstand | 3 × 45–60 s'],1);
S('hspuneg','Wall Handstand Push-Up Negative','overhead',4,3,2,'r',2,6,{elevpike:10,wallhs:40},'hspuneg','FW','Five seconds down until the head touches the mat lightly, then kick down and reset.',
  ['Handstand push-up negative, 5 s | 4 × 2–4','Elevated pike push-up | 3 × 6–8','Wall handstand shrugs | 3 × 8']);
S('pbhs','Parallette Handstand','overhead',6,3,2,'s',5,45,{handstand:20},'pbhs','P','Balance comes from the wrists turning the bars rather than the fingers.',
  ['Parallette handstand | 5 × 10–20 s','Parallette wall handstand | 3 × 40 s','Tuck handstand on floor | 3 × 10 s']);
S('strpress','Straddle Press to Handstand','overhead',7,3,3,'r',1,5,{handstand:30,compress:15,crane:15},'strpress','FP','Lean the shoulders past the hands, then float the feet up in a straddle.',
  ['Straddle press negative, 5 s | 4 × 2–3','Press from raised feet | 4 × 2–3','Seated leg lifts | 3 × 12']);
S('wallhspu','Wall Handstand Push-Up','overhead',4,4,3,'r',1,10,{hspuneg:6},'wallhspu','FW','Head touches the mat in front of the hands. Elbows about 45°.',
  ['Wall handstand push-up | 5 × 2–5','Negative | 2 × 3','Elevated pike push-up | 3 × 8–10']);
S('oahsprep','Shoulder-Tap Handstand','overhead',6,4,3,'R',2,10,{pbhs:30,handstand:45},'oahsprep','FW','Shift the weight fully over one arm before lifting the other hand. Start chest to wall, log freestanding taps.',
  ['Wall shoulder taps, slow | 4 × 6–8 per side','Freestanding weight shifts | 4 × 6 per side','Straddle handstand | 4 × 20 s']);
S('pikepress','Pike Press to Handstand','overhead',7,4,4,'r',1,5,{strpress:5},'pikepress','FP','Legs together and straight. Needs strong compression.',
  ['Pike press attempt or negative | 5 × 1–2','Straddle press | 3 × 3–5','Seated pike leg lifts | 3 × 15']);
S('defhspu','Deficit Wall Handstand Push-Up','overhead',4,5,3,'r',1,8,{wallhspu:8},'defhspu','PW','Hands on parallettes, head travels below hand height.',
  ['Deficit handstand push-up | 5 × 2–4','Deficit negative, 5 s | 2 × 3','Wall handstand push-up | 2 × 6–8']);
S('hspu','Freestanding Handstand Push-Up','overhead',5,5,4,'r',1,5,{wallhspu:10,handstand:30},'hspu','F','Lean slightly forward as you lower. The hollow body keeps balance.',
  ['Freestanding handstand push-up | 5 × 1–3','Freestanding negative | 3 × 2–3','Wall handstand push-up, toes barely touching | 3 × 5'],1);
S('oahs','One-Arm Handstand','overhead',6,5,4,'H',1,10,{oahsprep:10,handstand:45},'oahs','F','A long-term skill, usually years of regular practice. Straddle first.',
  ['One-arm attempts, fingertip assist | 10–15 min practice','Straddle weight shift hold | 5 × 10 s per side','Handstand endurance | 2 × 60 s'],1);
S('freedef','Parallette Handstand Push-Up','overhead',4,6,4,'r',1,5,{defhspu:8,hspu:4,pbhs:30},'freedef','P','Full range freestanding, shoulders to hand height.',
  ['Parallette handstand push-up | 5 × 1–2','Deficit wall handstand push-up | 3 × 5–6','Parallette handstand | 3 × 30 s']);
S('push90','90° Push-Up','overhead',5,6,4,'r',1,3,{hspu:5,advplpu:5},'push90','FP','Lower from handstand to a bent-arm planche with hips level, then press back up.',
  ['90° negative, 4–5 s | 5 × 1–2','Freestanding handstand push-up | 3 × 3–5','Advanced tuck planche push-up | 3 × 5']);

/* ───────────── CORE ───────────── */
S('footlsit','Foot-Supported L-Sit','core',1,0,1,'s',10,30,{},'footlsit','P','Hips lifted, heels resting lightly. Press the shoulders down.',
  ['Foot-supported L-sit | 3 × 15–30 s','Support shrugs on parallettes | 3 × 8','Seated pike stretch | 2 × 45 s']);
S('plank','Plank','core',3,0,1,'s',20,60,{},'plank','F','Glutes and abs tight, lower back flat.',
  ['Plank | 3 × 20–45 s','Dead bug | 3 × 8 per side','Hollow hold, knees tucked | 3 × 15–20 s']);
S('revplank','Reverse Plank','core',6,0,1,'s',10,45,{},'revplank','F','Hips high, chest open, fingers pointing to the feet.',
  ['Reverse plank | 3 × 15–30 s','Glute bridge | 2 × 15','Shoulder extension stretch | 2 × 30 s']);
S('compress','Seated Leg Lifts','core',0,1,1,'r',5,20,{footlsit:20},'compress','F','Hands beside the knees, legs straight. Lift the heels without leaning back.',
  ['Seated pike leg lifts | 3 × 8–15','Top hold | 3 × 5–10 s','Seated pike stretch | 2 × 60 s']);
S('tucklsit','Tuck L-Sit','core',1,1,1,'s',5,30,{footlsit:30},'tucklsit','P','Feet off the floor, knees to the chest, arms locked.',
  ['Tuck L-sit | 5 × 8–15 s','One foot supported L-sit | 3 × 15 s','Seated leg lifts | 2 × 10']);
S('hollow','Hollow Body Hold','core',3,1,1,'s',10,60,{plank:40},'hollow','F','Lower back pressed into the mat. Bend the knees if it lifts.',
  ['Hollow body hold | 3 × 20–40 s','Hollow rocks | 3 × 10–15','Lying leg raise | 3 × 8–12']);
S('oaplank','One-Arm Plank','core',4,1,1,'H',8,30,{plank:60},'sideplank','F','Hips square to the floor, feet wide at first.',
  ['One-arm plank | 3 × 10–20 s per side','Side plank | 3 × 20–30 s per side','Plank shoulder taps | 2 × 10 per side']);
S('arch','Arch Body Hold','core',5,1,1,'s',10,45,{plank:30},'arch','F','Face down, lift chest and straight legs together.',
  ['Arch body hold | 3 × 15–30 s','Arch rocks | 3 × 10','Glute bridge | 2 × 15']);
S('table','Table Bridge','core',6,1,1,'s',10,45,{revplank:30},'table','F','Hips level with shoulders and knees. Squeeze the glutes.',
  ['Table bridge | 3 × 15–30 s','Reverse plank | 2 × 30 s','Wall chest opener | 2 × 45 s per side']);
S('ollsit','One-Leg L-Sit','core',1,2,1,'H',5,20,{tucklsit:20},'ollsit','P','One leg straight and level, the other tucked.',
  ['One-leg L-sit | 4 × 8–12 s per side','Tuck L-sit | 2 × 20 s','Seated leg lifts | 3 × 12']);
S('hkr','Hanging Knee Raise','core',3,2,1,'r',5,15,{hollow:20,hang:20},'hkr','B','Curl the pelvis up as the knees rise. No swinging.',
  ['Hanging knee raise | 3 × 8–12','Hanging tuck hold | 3 × 10–15 s','Hollow body hold | 3 × 30 s']);
S('kneewheel','Kneeling Ab Wheel','core',4,2,1,'r',3,15,{hollow:40},'kneewheel','AF','Keep the pelvis tucked. Roll only as far as the lower back stays flat.',
  ['Kneeling rollout | 3 × 6–12','Rollout with 3 s pause | 2 × 5','Plank | 2 × 45 s']);
S('bridge','Full Bridge','core',6,2,2,'s',5,45,{table:30,arch:20},'bridge','F','Push the chest past the hands. Shoulders open more than the lower back.',
  ['Full bridge | 4 × 10–20 s','Bridge push-up | 3 × 5–8','Table bridge | 2 × 30 s']);
S('lsit','L-Sit','core',1,3,2,'s',5,30,{ollsit:15,compress:10},'lsit','P','Knees locked, toes pointed, legs parallel to the floor.',
  ['L-sit | 5 × 6–12 s','One-leg L-sit | 2 × 15 s per side','Seated leg lifts | 3 × 12–15'],1);
S('hlr','Hanging Leg Raise','core',3,3,2,'r',5,15,{hkr:15},'hlr','B','Legs straight to parallel. Lower for 2–3 seconds.',
  ['Hanging leg raise | 3 × 5–8','Hanging L-hold | 3 × 8–12 s','Hanging knee raise | 2 × 12–15']);
S('standneg','Standing Ab Wheel Negative','core',4,3,3,'r',2,8,{kneewheel:15,hollow:60},'standneg','AF','Roll out from standing as slowly as possible, then drop to the knees to return.',
  ['Standing negative, 5 s | 4 × 3–5','Kneeling rollout, full range | 3 × 10','Standing rollout to wall, partial | 3 × 5']);
S('vestwheel','Vest Ab Wheel (10 lb)','core',5,3,2,'r',4,12,{kneewheel:15},'vestwheel','AVF','Kneeling, vest at 5–10 lb. Log sets done at 10 lb.',
  ['Vest kneeling rollout | 3 × 6–10','Vest plank | 3 × 45 s','Slow kneeling rollout, 5 s out | 2 × 6']);
S('standbridge','Stand-to-Bridge','core',6,3,3,'r',1,5,{bridge:40},'standbridge','FW','Reach back with the hips pushed forward and lower under control. Walk down a wall first.',
  ['Wall walk-down to bridge | 3 × 3–5','Drop-back, partial to full | 4 × 1–3','Full bridge | 3 × 20–30 s']);
S('strlsit','Straddle L-Sit','core',1,4,2,'s',3,15,{lsit:20},'strlsit','P','Hands in front of the hips, legs wide and lifted.',
  ['Straddle L-sit | 5 × 5–10 s','Straddle leg lifts, seated | 3 × 10–12','L-sit | 2 × 20 s']);
S('t2b','Toes-to-Bar','core',3,4,2,'r',3,15,{hlr:10},'t2b','B','Straight legs all the way to the bar with no swing.',
  ['Toes-to-bar | 4 × 4–8','Slow negative from bar, 5 s | 2 × 4','Hanging leg raise | 2 × 10']);
S('standwheel','Standing Ab Wheel','core',4,4,4,'r',1,8,{standneg:8},'standwheel','AF','Full extension and back with the knees off the floor.',
  ['Standing rollout | 5 × 1–4','Standing negative, 5–8 s | 3 × 4','Vest kneeling rollout | 2 × 10'],1);
S('vsit','V-Sit (45°)','core',0,5,3,'s',2,12,{strlsit:12,compress:20},'vsit','P','Lean the shoulders back slightly as the legs rise to 45°.',
  ['V-sit hold | 5 × 3–8 s','L-sit to V-sit raise | 3 × 5','Seated leg lifts, hands forward | 3 × 15']);
S('wipers','Windshield Wipers','core',3,5,3,'R',2,10,{t2b:10},'wipers','B','Legs up at the bar, rotate side to side under control.',
  ['Windshield wipers | 4 × 3–6 per side','Bent-knee wipers | 2 × 8 per side','Toes-to-bar | 2 × 8–10']);
S('oawheel','One-Arm Ab Wheel','core',4,5,4,'R',1,5,{standwheel:5,oaplank:30},'oawheel','AF','From the knees, one hand centred on the wheel. Keep the hips square.',
  ['One-arm kneeling rollout, short range | 4 × 3–5 per side','Standing rollout | 3 × 5','One-arm plank | 3 × 25 s per side']);
S('highv','High V-Sit (90°)','core',0,6,4,'s',2,10,{vsit:10},'highv','P','Shoulders travel back, hips forward, legs close to vertical.',
  ['High V-sit attempts | 6 × 2–5 s','V-sit | 3 × 8–10 s','Pike compression pulses | 3 × 20']);
S('manna','Manna','core',0,7,4,'s',1,5,{highv:8,revplank:45},'manna','FP','Hips above shoulder height with legs parallel to the floor. Commonly takes years.',
  ['Manna attempts, heels assisted | 5 × 3–5 s','Reverse-plank shoulder extension lifts | 4 × 8','High V-sit | 3 × 6–8 s'],1);

/* ───────────── LEGS ───────────── */
S('asquat','Assisted Squat','legs',2,0,1,'r',8,20,{},'asquat','D','Hold a dip bar for balance. Full depth with heels down.',
  ['Assisted squat | 3 × 10–15','Bottom squat hold | 3 × 20–30 s','Calf raise, both legs | 2 × 15']);
S('glute','Glute Bridge','legs',5,0,1,'r',8,25,{},'glute','F','Ribs down, squeeze the glutes for 1 second at the top.',
  ['Glute bridge, 1 s hold | 3 × 12–20','Top hold | 3 × 20–30 s','Dead bug | 2 × 8 per side']);
S('squat','Bodyweight Squat','legs',2,1,1,'r',10,30,{asquat:15},'squat','F','Hips below the knees, heels flat, chest up.',
  ['Bodyweight squat | 3 × 12–20','Tempo squat, 4 s down | 2 × 10','Bottom squat hold | 2 × 45 s']);
S('calf','Single-Leg Calf Raise','legs',3.5,1,1,'R',6,20,{asquat:20},'calf','D','Full stretch and full height. Hold a dip bar for balance.',
  ['Single-leg calf raise | 3 × 10–15 per side','Top hold | 2 × 15 s per side','Tempo calf raise, 3 s down | 2 × 10 per side']);
S('slbridge','Single-Leg Glute Bridge','legs',5,1,1,'R',5,15,{glute:20},'slbridge','F','Hips level. Drive through the heel.',
  ['Single-leg glute bridge | 3 × 8–12 per side','Top hold | 2 × 15 s per side','Glute bridge | 1 × 25']);
S('jump','Jump Squat','legs',0,2,1,'r',5,15,{squat:25},'jump','F','Land softly in a quarter squat. Stop when height drops.',
  ['Jump squat | 4 × 5–8','Bodyweight squat, fast up | 2 × 15','Single-leg calf raise | 2 × 12 per side']);
S('split','Split Squat','legs',1,2,1,'R',5,15,{squat:20},'split','F','Back knee lightly touches the mat. Torso tall.',
  ['Split squat | 3 × 8–12 per side','Split squat, 3 s down | 2 × 8 per side','Bodyweight squat | 2 × 15']);
S('cossack','Cossack Squat','legs',3,2,1,'R',3,12,{squat:25},'cossack','F','Shift side to side, straight leg toes up, working heel down.',
  ['Cossack squat | 3 × 5–8 per side','Cossack hold | 2 × 20 s per side','Bottom squat hold | 2 × 45 s']);
S('slrdl','Single-Leg Deadlift','legs',4,2,1,'R',5,15,{slbridge:12},'slrdl','F','Hinge until torso and back leg are parallel to the floor. Soft knee.',
  ['Single-leg deadlift | 3 × 8–10 per side','Slow version, 4 s down | 2 × 6 per side','Single-leg glute bridge | 2 × 12 per side']);
S('walkout','Hamstring Walkout','legs',5,2,2,'r',3,12,{slbridge:12},'walkout','F','From a bridge, walk the heels out until the legs are nearly straight, then back. Hips stay up.',
  ['Hamstring walkout | 3 × 5–8','Long-lever bridge hold | 3 × 20 s','Single-leg glute bridge | 2 × 12 per side']);
S('splitjump','Jumping Split Squat','legs',0,3,2,'R',4,12,{jump:12,split:12},'splitjump','F','Switch legs in the air. Land quietly.',
  ['Jumping split squat | 4 × 4–6 per side','Split squat | 2 × 12 per side','Jump squat | 2 × 6']);
S('bulgarian','Bulgarian Split Squat','legs',1,3,2,'R',5,15,{split:12},'bulgarian','DP','Back foot on a stable parallette or low dip bar.',
  ['Bulgarian split squat | 3 × 6–10 per side','Bottom hold | 2 × 20 s per side','Split squat | 2 × 12 per side']);
S('apistol','Assisted Pistol Squat','legs',3,3,2,'R',3,12,{cossack:8,split:12},'apistol','D','Hold a dip bar and use as little help as possible.',
  ['Assisted pistol | 3 × 5–8 per side','Pistol negative, 5 s | 2 × 4 per side','Seated leg lifts | 2 × 10']);
S('vrdl','Vest Single-Leg Deadlift (10 lb)','legs',4,3,2,'R',5,15,{slrdl:15},'vrdl','VF','Vest at 10 lb. Keep the hips square.',
  ['Vest single-leg deadlift | 3 × 8–12 per side','Paused at the bottom, 2 s | 2 × 6 per side','Hamstring walkout | 2 × 8']);
S('slwalkout','Single-Leg Long-Lever Bridge','legs',5,3,3,'R',3,12,{walkout:12},'slwalkout','F','Heel far from the hips, knee nearly straight. Full hip extension.',
  ['Single-leg long-lever bridge | 4 × 5–8 per side','Top hold | 3 × 10–15 s per side','Hamstring walkout, slow | 2 × 8']);
S('vbulg','Vest Bulgarian Split Squat (10 lb)','legs',0,4,2,'R',5,15,{bulgarian:15},'vbulg','DPV','Vest at 10 lb. Add a 3 s descent once 15 is easy.',
  ['Vest Bulgarian split squat | 4 × 8–12 per side','Tempo reps, 4 s down | 2 × 6 per side','Vest squat | 2 × 20']);
S('shrimp1','Beginner Shrimp Squat','legs',1,4,2,'R',3,10,{bulgarian:12},'shrimp1','F','Back knee touches the mat, both hands forward, back foot free.',
  ['Beginner shrimp squat | 3 × 4–8 per side','Shrimp negative, 5 s | 2 × 4 per side','Bulgarian split squat | 2 × 10 per side']);
S('pistol','Pistol Squat','legs',3,4,2,'R',1,10,{apistol:10},'pistol','F','Full depth, heel down, free leg straight and off the floor.',
  ['Pistol squat | 4 × 3–5 per side','Pistol negative | 2 × 4 per side','Assisted pistol | 2 × 8 per side'],1);
S('shrimp2','Shrimp Squat','legs',1,5,3,'R',2,8,{shrimp1:10},'shrimp2','F','Hold the back foot with one hand. Only the knee touches down.',
  ['Shrimp squat | 4 × 3–6 per side','Shrimp negative | 2 × 4 per side','Beginner shrimp | 2 × 8 per side']);
S('vpistol','Vest Pistol Squat (10 lb)','legs',3,5,3,'R',2,10,{pistol:8},'vpistol','VF','Vest at 10 lb. It can feel easier to balance than unweighted.',
  ['Vest pistol squat | 4 × 4–6 per side','Paused pistol, 3 s at bottom | 2 × 4 per side','Bodyweight pistol | 2 × 6–8 per side']);
S('shrimp3','Two-Hand Shrimp Squat','legs',1,6,3,'R',1,8,{shrimp2:8},'shrimp3','F','Both hands hold the back foot, so there is no counterbalance.',
  ['Two-hand shrimp squat | 4 × 2–5 per side','Two-hand negative | 2 × 4 per side','Shrimp squat | 2 × 6 per side']);
S('jumppistol','Jumping Pistol Squat','legs',3,6,4,'R',1,6,{vpistol:8,splitjump:10},'jumppistol','F','Leave the floor from full depth and land under control on the same leg.',
  ['Jumping pistol | 5 × 1–3 per side','Vest pistol | 3 × 5 per side','Jump squat | 3 × 5']);
S('shrimp4','Elevated Two-Hand Shrimp Squat','legs',1,7,4,'R',1,5,{shrimp3:8},'shrimp4','F','Stand on a stable raised edge or stacked mats so the back knee passes below foot level.',
  ['Elevated shrimp squat | 4 × 1–3 per side','Two-hand shrimp squat | 3 × 5 per side','Vest shrimp squat | 2 × 5 per side'],1);

/* ───────────── PUSH ───────────── */
S('incline','Incline Push-Up','push',2,0,1,'r',5,20,{},'incline','D','Hands on a stable dip bar, body in one line.',
  ['Incline push-up | 3 × 8–12','Incline negative, 5 s | 2 × 6','Plank | 3 × 30 s']);
S('pushup','Push-Up','push',2,1,1,'r',5,25,{incline:15},'pushup','F','Chest to the mat, elbows about 45°, shoulder blades spread at the top.',
  ['Push-up | 3 × 5–10','Push-up negative, 5 s | 2 × 5','Plank | 2 × 45 s'],1);
S('vpushup','Vest Push-Up (10 lb)','push',0,2,1,'r',6,20,{pushup:20},'vpushup','VF','Vest at 5–10 lb. Log sets done at 10 lb.',
  ['Vest push-up | 4 × 8–12','Vest push-up, 2 s pause at bottom | 2 × 6','Push-up | 1 × max minus 1']);
S('diamond','Diamond Push-Up','push',1,2,1,'r',4,15,{pushup:15},'diamond','F','Hands together under the chest, elbows close.',
  ['Diamond push-up | 3 × 6–10','Diamond negative, 5 s | 2 × 5','Push-up | 2 × 12']);
S('deficit','Parallette Push-Up','push',2,2,1,'r',5,20,{pushup:15},'deficit','P','Chest travels below hand height. Go only as deep as the shoulders allow.',
  ['Parallette push-up | 3 × 8–12','Bottom hold | 3 × 10 s','Push-up | 2 × 12']);
S('plean','Planche Lean','push',3,2,1,'s',5,30,{pushup:15},'plean','FP','Arms locked, lean the shoulders past the wrists, back rounded, hips tucked.',
  ['Planche lean | 5 × 10–20 s','Scapular push-up | 3 × 10–12','Wrist rocks on mat | 2 × 10']);
S('frog','Frog Stand','push',5,2,1,'s',5,45,{pushup:10},'frog','F','Knees rest on bent elbows. Look ahead of the hands.',
  ['Frog stand | 5 × 10–20 s','Frog stand rock-ins | 3 × 8','Wrist rocks on mat | 2 × 10']);
S('archerpu','Archer Push-Up','push',1,3,2,'R',3,12,{diamond:15},'archerpu','F','One arm bends while the other stays straight out to the side.',
  ['Archer push-up | 4 × 4–6 per side','Archer negative, 5 s | 2 × 3 per side','Diamond push-up | 2 × 12']);
S('ppp','Pseudo Planche Push-Up','push',3,3,2,'r',3,12,{diamond:12,plean:20},'ppp','FP','Hands by the lower ribs. Keep the forward lean on the way up.',
  ['Pseudo planche push-up | 4 × 4–8','Planche lean | 3 × 20 s','Diamond push-up | 2 × 10']);
S('crane','Crane (Straight-Arm Frog)','push',4,3,2,'s',3,25,{frog:30,plean:20},'crane','FP','Arms locked, knees on the upper arms.',
  ['Crane hold | 5 × 6–12 s','Planche lean | 4 × 20 s','Frog stand | 2 × 30 s']);
S('strelbow','Straddle Elbow Lever','push',6,3,2,'s',3,20,{frog:30},'strelbow','FP','Elbows dig in beside the hip bones, legs wide.',
  ['Straddle elbow lever | 5 × 5–10 s','Tuck elbow lever | 3 × 15 s','Arch body hold | 3 × 30 s']);
S('oaincline','Incline One-Arm Push-Up','push',1,4,3,'R',2,8,{archerpu:10},'oaincline','D','Hand on a dip bar, feet wide, hips square.',
  ['Incline one-arm push-up | 4 × 3–6 per side','Incline one-arm negative, 5 s | 2 × 3 per side','Archer push-up | 3 × 6 per side']);
S('tuckpl','Tuck Planche','push',4,4,3,'s',3,20,{crane:20,ppp:10},'tuckpl','P','Knees off the arms, hips at shoulder height, arms locked.',
  ['Tuck planche | 6 × 5–10 s','Tuck planche raises from support | 3 × 5','Pseudo planche push-up | 3 × 8'],0);
S('elbowlever','Elbow Lever','push',6,4,2,'s',3,20,{strelbow:15},'elbowlever','FP','Legs together, body level.',
  ['Elbow lever | 5 × 5–10 s','Straddle elbow lever | 2 × 15 s','Arch body hold | 3 × 30–45 s']);
S('oastraddle','Straddle One-Arm Push-Up','push',1,5,3,'R',1,8,{oaincline:8},'oastraddle','F','Feet wide. Resist turning the torso.',
  ['Straddle one-arm push-up | 5 × 1–4 per side','Straddle negative, 5 s | 3 × 2 per side','Incline one-arm push-up | 2 × 6 per side']);
S('tuckplpu','Tuck Planche Push-Up','push',3,5,3,'r',1,10,{tuckpl:15,ppp:12},'tuckplpu','P','Elbows stay in. Hips stay at shoulder height.',
  ['Tuck planche push-up | 5 × 2–5','Tuck planche push-up negative | 2 × 4','Tuck planche hold | 3 × 10 s']);
S('advpl','Advanced Tuck Planche','push',4,5,3,'s',2,15,{tuckpl:18},'advpl','P','Flat back, hips opened to 90°.',
  ['Advanced tuck planche | 6 × 4–8 s','Tuck to advanced tuck extensions | 4 × 4','Planche lean, deep | 3 × 20 s']);
S('oaelbow','One-Arm Elbow Lever','push',6,5,3,'H',2,10,{elbowlever:20},'oaelbow','FP','Shift the hips over the supporting elbow, then reach the free arm away.',
  ['One-arm straddle elbow lever | 5 × 3–8 s per side','Elbow lever weight shifts | 3 × 5 per side','Elbow lever | 2 × 20 s']);
S('oapushup','One-Arm Push-Up','push',1,6,3,'R',1,8,{oastraddle:6},'oapushup','F','Feet shoulder width, hips square, chest near the floor.',
  ['One-arm push-up | 5 × 1–3 per side','One-arm negative, 5 s | 3 × 2 per side','Straddle one-arm push-up | 2 × 5 per side'],1);
S('advplpu','Advanced Tuck Planche Push-Up','push',3,6,4,'r',1,8,{tuckplpu:8,advpl:10},'advplpu','P','No hip rise on the press.',
  ['Advanced tuck planche push-up | 5 × 2–4','Tuck planche push-up | 3 × 6–8','Advanced tuck hold | 3 × 8 s']);
S('strpl','Straddle Planche','push',4,6,4,'s',1,8,{advpl:15},'strpl','P','Hips level with shoulders, legs wide and straight.',
  ['Straddle planche | 6 × 2–5 s','Straddle negative from handstand | 3 × 2','Advanced tuck planche | 3 × 10 s']);
S('strplpu','Straddle Planche Push-Up','push',3,7,4,'r',1,5,{advplpu:8,strpl:6},'strplpu','P','Full lockout at the top of each rep.',
  ['Straddle planche push-up | 5 × 1–2','Advanced tuck planche push-up | 3 × 5–8','Straddle hold | 3 × 5 s']);
S('planche','Full Planche','push',4,7,4,'s',1,5,{strpl:8},'planche','P','Legs together, arms locked, body level. Usually a multi-year goal.',
  ['Full planche attempts | 6 × 1–3 s','Full planche negative from handstand | 4 × 1','Straddle planche | 3 × 6–8 s'],1);
S('planchepu','Planche Push-Up','push',3,8,4,'r',1,3,{planche:5,strplpu:5},'planchepu','P','Full planche throughout.',
  ['Planche push-up | 5 × 1','Planche push-up negative | 3 × 1–2','Straddle planche push-up | 3 × 3–5'],1);

if (typeof module !== 'undefined') module.exports = { SKILLS, BRANCHES, TIERS, GEAR };
