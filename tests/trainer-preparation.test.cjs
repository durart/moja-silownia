const test = require('node:test');
const assert = require('node:assert/strict');
const {prepare,repRange} = require('../assistant/trainer-preparation.js');
const exercise = {id:'bench',equipment:'Sztanga'};
const row = (weight,reps=12,rir=4,setType='W') => ({exerciseId:'bench',weight,reps,rir,setType});
const session = (sets,extra={}) => ({date:'2026-11-23T12:00:00Z',sets,...extra});
const target = {sets:4,reps:'8–12'};
const make = (sets, extra={}) => prepare({exercise,target,sessions:[session(sets)],...extra});
test('only repeatable top working sets progress; pyramid and warmup remain intact',()=>{
  const result=make([row(20,10,5,'R'),row(60),row(70),row(70)]);
  assert.deepEqual(result.rows.map(r=>r.weight),[20,60,72.5,72.5]);
  assert.deepEqual(result.rows.map(r=>r.reps),[10,12,8,8]);
  assert.equal(result.rows[0].setType,'R');
  assert.equal(result.rows[3].targetRir,2);
  assert.ok(result.rows.every(r=>!('rir' in r)));
});
test('single top set is not increased',()=>{
  assert.deepEqual(make([row(60),row(60),row(70)]).rows.map(r=>r.weight),[60,60,70,null]);
});
test('manual workout uses historical count',()=>{
  assert.equal(make([row(60),row(60)],{target:null}).rows.length,2);
});
test('missing history never invents weight',()=>{
  assert.deepEqual(prepare({exercise,target}).rows.map(r=>r.weight),[null,null,null,null]);
  assert.equal(prepare({exercise,target}).rows[0].reps,8);
});
test('explicit planned weight and repetitions are valid without history',()=>{
  assert.equal(prepare({exercise,target:{sets:2,reps:'10',weight:25}}).rows[0].weight,25);
});
test('pain or changed machine blocks automatic loading',()=>{
  for(const flag of ['pain','equipment','technique']){
    const result=make([row(70),row(70)],{activeFlag:flag});
    assert.ok(result.rows.every(r=>r.weight===null));
  }
});
test('recent pain also blocks prefill',()=>{
  const result=prepare({exercise,target,sessions:[session([row(70),row(70)],{exerciseNotes:{bench:{flag:'pain'}}})]});
  assert.equal(result.reason,'review');assert.equal(result.rows[0].weight,null);
});
test('poor readiness blocks increase',()=>{
  assert.equal(make([row(70),row(70)],{preWorkout:{battery:20}}).rows[0].weight,70);
});
test('missing actual RIR blocks progression',()=>{
  assert.equal(make([row(70,12,null),row(70,12,null)]).rows[0].weight,70);
});
test('recovery is not used as a normal reference',()=>{
  const sessions=[session([row(60),row(60)],{sessionMode:'recovery'}),session([row(70),row(70)],{date:'2026-11-21T12:00:00Z'})];
  assert.equal(prepare({exercise,target,sessions}).rows[0].weight,72.5);
  assert.equal(prepare({exercise,target,sessions,sessionMode:'recovery'}).rows[0].weight,60);
});
test('first recovery workout does not propose heavy standard weight',()=>{
  assert.equal(make([row(70),row(70)],{sessionMode:'recovery'}).rows[0].weight,null);
});
test('unknown equipment never increases',()=>{
  assert.equal(make([row(70),row(70)],{exercise:{id:'bench',equipment:'?'}}).rows[0].weight,70);
});
test('bodyweight history retains zero',()=>{
  assert.equal(make([row(0)],{exercise:{id:'bench',equipment:'Masa ciała'}}).rows[0].weight,0);
});
test('timed and unsupported rep prescriptions are not misread as repetitions',()=>{
  assert.equal(prepare({exercise,target:{sets:3,reps:'45–60 s'}}).rows[0].reps,null);
  assert.deepEqual(repRange('8–10/strona'),{min:8,max:10});
});
test('history, plan and exercise are not mutated',()=>{
  const input={exercise,target,sessions:[session([row(70),row(70)])]};
  const before=JSON.stringify(input);prepare(input);assert.equal(JSON.stringify(input),before);
});
test('set count bounded for malformed import',()=>{
  assert.equal(prepare({exercise,target:{sets:1000000,reps:'10'}}).rows.length,30);
});

test('plan with no explicit targets defaults to three rows when there is no history',()=>{assert.equal(prepare({exercise,slotIndex:0}).rows.length,3);});
test('pain note without a completed set still blocks automatic loading',()=>{const sessions=[session([],{exerciseNotes:{bench:{flag:'pain'}}}),session([row(70),row(70)],{date:'2026-11-20T12:00:00Z'})];assert.equal(prepare({exercise,target,sessions}).rows[0].weight,null);});
test('completed out-of-order plan rows retain their intended pyramid order',()=>{const rows=[{...row(70),planSetIndex:2,planSlotIndex:0,planId:17},{...row(20,15,5,'R'),planSetIndex:0,planSlotIndex:0,planId:17},{...row(60),planSetIndex:1,planSlotIndex:0,planId:17}];const result=prepare({exercise,target,sessions:[session(rows)],planId:17,slotIndex:0});assert.deepEqual(result.rows.slice(0,3).map(r=>r.weight),[20,60,70]);assert.equal(result.rows[0].reps,15);});

test('a missed repetition goal does not force a heavier or unachieved prescription',()=>{const result=make([row(70,6,0),row(70,7,1)],{target:{sets:2,reps:'8–12'}});assert.deepEqual(result.rows.map(r=>r.weight),[70,70]);assert.deepEqual(result.rows.map(r=>r.reps),[6,7]);});
test('free workouts can progress repetitions with reserve, even without an explicit goal',()=>{const result=make([row(70,10,2)],{target:null});assert.equal(result.rows[0].weight,70);assert.equal(result.rows[0].reps,11);});
test('free bodyweight sets progress repetitions without inventing load',()=>{const result=make([row(0,12,3)],{target:null,exercise:{id:'bench',equipment:'Masa ciała'}});assert.equal(result.rows[0].weight,0);assert.equal(result.rows[0].reps,13);});

test('explicit double progression requires every planned working set and target RIR',()=>{
  const target={sets:3,reps:'5–8',rir:'2'};
  for(const [reps,rirs,expected] of [
    [[7,6,5],[2,2,2],75],[[8,7,6],[2,2,2],75],
    [[8,8,7],[2,2,2],75],[[8,8,8],[2,2,2],77.5],
    [[8,8,8],[2,1,0],75],[[8,8,8],[2,null,2],75],
    [[8,8],[2,2],75]
  ]){
    const result=make(reps.map((n,i)=>row(75,n,rirs[i])),{target});
    assert.equal(result.rows[0].weight,expected);
    assert.equal(result.rows[0].targetRir,2);
  }
});
test('individual RIR targets zero, one and three govern explicit progression',()=>{
  for(const rir of [0,1,3]){
    const result=make([row(75,8,rir),row(75,8,rir),row(75,8,rir)],{target:{sets:3,reps:'5–8',rir:String(rir)}});
    assert.equal(result.rows[0].weight,77.5);
    assert.equal(result.rows[0].targetRir,rir);
  }
});

test('explicit plan detects stagnation and repeated decline without reducing after one miss',()=>{
 const target={sets:3,reps:'5–8',rir:'2'};
 const history=groups=>groups.map((g,i)=>session(g.map(n=>row(75,n,2)),{date:'2026-11-'+(20+i)+'T12:00:00Z'}));
 const suggest=groups=>require('../assistant/assistant-progression.js').suggest(history(groups),'bench',{minReps:5,maxReps:8,targetRir:2,expectedWorkingSets:3,equipmentType:'barbell'});
 assert.equal(suggest([[7,7,7],[7,7,7],[7,7,7]]).trend,'stagnation');
 assert.equal(suggest([[8,8,7],[7,7,7],[6,6,6]]).trend,'declining');
 assert.equal(suggest([[8,8,7],[7,7,7],[4,4,4]]).action,'review');
 assert.equal(suggest([[8,8,7],[5,4,4],[4,3,3]]).suggestedWeight,72.5);
 assert.equal(prepare({exercise,target,sessions:history([[8,8,7],[5,4,4],[4,3,3]])}).rows[0].weight,72.5);
});
test('cross-plan history respects the surface policy and rejects ambiguous slots',()=>{
 const target={sets:3,reps:'5–8',rir:'2'};
 const rows=[0,1,2].map(i=>({...row(75,8,2),planId:2,planSlotIndex:0,planSetIndex:i}));
 const result=make(rows,{target,planId:1,slotIndex:0});
 const candidate=require('node:fs').existsSync(require('node:path').join(__dirname,'../assistant/recommendation-safety.js'));
 assert.equal(result.rows[0].weight,candidate?75:77.5);
 if(candidate){assert.equal(result.advice.action,'maintain');assert.equal(result.safetyReason,'different_context');}
 rows[2].planSlotIndex=1;
 assert.equal(make(rows,{target,planId:1,slotIndex:0}).rows[0].weight,null);
});
test('fractional RIR cannot confirm weight progression',()=>{
 assert.equal(make([row(75,8,2.5),row(75,8,2),row(75,8,2)],{target:{sets:3,reps:'5–8',rir:'2'}}).rows[0].weight,75);
});

test('explicit unreliable rows cannot confirm progression',()=>{
 const target={sets:3,reps:'5–8',rir:'2'};
 for(const flag of [{reliable:false},{unreliable:true}]){
  const result=make([row(75,8,2),row(75,8,2),{...row(75,8,2),...flag}],{target});
  assert.equal(result.rows[0].weight,75);
 }
});
test('higher repetition history does not authorize a heavier prescription',()=>{
 const target={sets:3,reps:'5–8',rir:'2'};
 assert.equal(make([row(75,12,2),row(75,12,2),row(75,12,2)],{target}).rows[0].weight,75);
});
test('boolean and fractional RIR do not authorize progression',()=>{
 const target={sets:3,reps:'5–8',rir:'0'};
 for(const rir of [true,false,2.5,' ']){
  assert.equal(make([row(75,8,rir),row(75,8,rir),row(75,8,rir)],{target}).rows[0].weight,75);
 }
});


const preparePreview = require('../preview/assistant/trainer-preparation.js').prepare;
test('recovery-only exact slot does not hide a standard reference or authorize cross-plan escalation',()=>{
 const target={sets:2,reps:'8–12',rir:2};
 const indexed=(planId,weight)=>[0,1].map(i=>({...row(weight),planId,planSlotIndex:0,planSetIndex:i}));
 const dated=(days,sets,sessionMode)=>({date:new Date(Date.now()-days*86400000).toISOString(),sets,sessionMode});
 const sessions=[dated(1,indexed(17,40),'recovery'),dated(3,indexed(18,70),'standard')];
 const before=JSON.stringify(sessions);
 const result=preparePreview({exercise,target,sessions,planId:17,slotIndex:0});
 assert.deepEqual(result.rows.map(r=>r.weight),[70,70]);
 assert.equal(result.advice.ipeBlock,'different_context');
 assert.equal(result.advice.action,'maintain');
 assert.equal(JSON.stringify(sessions),before);
});

test('same-slot standard IPE decision is unchanged by a lighter recovery workout',()=>{
 const target={sets:2,reps:'8–12',rir:2};
 const indexed=(weight)=>[0,1].map(i=>({...row(weight),planId:17,planSlotIndex:0,planSetIndex:i}));
 const dated=(days,sets,sessionMode)=>({date:new Date(Date.now()-days*86400000).toISOString(),sets,sessionMode});
 const sessions=[dated(3,indexed(70),'standard'),dated(6,indexed(70),'standard')];
 const args={exercise,target,planId:17,slotIndex:0};
 const baseline=preparePreview({...args,sessions});
 assert.equal(baseline.advice.ipeBlock,null);
 const recovery=dated(1,indexed(40).slice(0,1),'recovery');
 const actual=preparePreview({...args,sessions:[recovery,...sessions]});
 assert.deepEqual(actual.rows,baseline.rows);
 assert.deepEqual(actual.advice.decisions,baseline.advice.decisions);
 const flagged=preparePreview({...args,sessions:[{...recovery,exerciseNotes:{bench:{flag:'pain'}}},...sessions]});
 assert.equal(flagged.advice.ipeBlock,'flag');
 assert.ok(flagged.rows.every(r=>r.weight===null));
});

test('blocked IPE advice renders the notice once and clears stale detailed recommendations',()=>{
 const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
 const explanation=require('../preview/assistant/adaptive-explanation.js');
 const title={},primary={}; let removed=0;
 const old={remove(){removed++;}};
 const box={querySelector(selector){return ({strong:title,p:primary,'.ipe-direct-summary':old,'.ipe-details':old})[selector];},classList:{toggle(){}}};
 const window={MojaAdaptiveExplanation:explanation};
 const document={readyState:'loading',addEventListener(){},createElement(){throw Error('Blocked notice must not create duplicate elements');}};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../preview/assistant/assistant-progression-ui.js'),'utf8'),{window,document});
 const advice={ipeVersion:'ipe-1',ipeBlock:'different_context',reason:'context',decisions:[]};
 window.MojaAdvisorProgressionUI.refreshAdvice({querySelector:()=>box},advice,[]);
 assert.equal(title.textContent,'Nie zwiększaj obciążenia');
 assert.equal(primary.textContent,explanation.ipeView(advice).notice);
 assert.equal(removed,2);
});

test('plan goal display distinguishes explicit per-set goals, shared targets and absent targets',()=>{
 const {repetitionGoal,effectivePlanTarget}=require('../preview/assistant/trainer-preparation.js');
 assert.equal(repetitionGoal({sets:2,reps:'8–12'}),'8–12 powt.');
 assert.equal(repetitionGoal({sets:2,setDetails:[{reps:'8-10'},{reps:'10-12'}]}),'8-10 / 10-12 powt. (wg serii)');
 assert.equal(repetitionGoal({sets:2,setDetails:[{reps:'8-10'},{reps:'8-10'}]}),'8-10 powt.');
 assert.equal(repetitionGoal({sets:2,setDetails:[{reps:'8-10'},{}]}),'8-10 / brak celu powt. (wg serii)');
 assert.equal(repetitionGoal({sets:2,reps:'10/strona'}),'10/strona powt.');
 assert.equal(repetitionGoal({sets:2,reps:'10/12'}),'10 / 12 powt. (wg serii)');
 for(const target of [{sets:2},{sets:2,reps:'—'},{sets:2,reps:'0'},{sets:2,reps:'45 s'}])assert.equal(repetitionGoal(target),null);
 const plan={exerciseIds:['bench'],targets:[{sets:2,reps:'8–12',weight:70,rir:2,setDetails:[{reps:'10',rir:2}]}]};
 const before=JSON.stringify(plan);
 assert.equal(effectivePlanTarget(plan,0,'bench'),plan.targets[0]);
 assert.deepEqual(effectivePlanTarget(plan,0,'replacement'),{sets:2});
 assert.equal(repetitionGoal(effectivePlanTarget(plan,0,'replacement')),null);
 assert.equal(JSON.stringify(plan),before);
});

test('indexed history without a stated plan goal stays a reference, not an automatic prescription',()=>{
 const target={sets:2};
 const indexed=[0,1].map(i=>({...row(70,12,4),planId:17,planSlotIndex:0,planSetIndex:i}));
 const sessions=[{date:new Date(Date.now()-86400000).toISOString(),sessionMode:'standard',sets:indexed}];
 const result=preparePreview({exercise,target,sessions,planId:17,slotIndex:0});
 assert.deepEqual(result.rows.map(r=>r.weight),[70,70]);
 assert.deepEqual(result.rows.map(r=>r.reps),[12,12]);
 assert.equal(result.advice.ipeBlock,'invalid_target');
 assert.equal(result.advice.action,'maintain');
});

test('swap reuses only a unique explicit goal of the identical exercise, without weights or notes',()=>{
 const {effectivePlanTarget,repetitionGoal}=require('../preview/assistant/trainer-preparation.js');
 const destination={id:'B',exerciseIds:['other'],targets:[{sets:2,reps:'15-20',rir:1,weight:100}]};
 const source={id:'A',exerciseIds:['bench'],targets:[{sets:2,reps:'8-12',rir:'2',weight:55,notes:'source'}]};
 const before=JSON.stringify([destination,source]);
 const goal=effectivePlanTarget(destination,0,'bench',[destination,source]);
 assert.deepEqual(goal,{sets:2,setDetails:[{reps:'8-12',rir:2},{reps:'8-12',rir:2}],goalSource:'other_plan'});
 assert.equal(repetitionGoal(goal),'8-12 powt.');
 assert.deepEqual(effectivePlanTarget(destination,0,'bench',[destination,source,{...source,id:'C',targets:[{sets:2,reps:'10-15',rir:2}]}]),{sets:2});
 assert.deepEqual(effectivePlanTarget({...destination,targets:[{sets:3}]},0,'bench',[source]),{sets:3});
 assert.equal(JSON.stringify([destination,source]),before);
});
test('cross-plan IPE uses the standard donor, ignores recovery and retains safety gates',()=>{
 const api=require('../preview/assistant/trainer-preparation.js');
 const dest={id:'B',exerciseIds:['other'],targets:[{sets:2,reps:'15-20',rir:1}]};
 const source={id:'A',exerciseIds:['bench'],targets:[{sets:2,reps:'8-12',rir:2}]};
 const plans=[dest,source],target=api.effectivePlanTarget(dest,0,'bench',plans);
 const sample=(days,mode,weights,reps=[10,10],rir=4,planId='A')=>({date:new Date(Date.now()-days*86400000).toISOString(),sessionMode:mode,sets:weights.map((w,i)=>({...row(w,reps[i],rir),planId,planSlotIndex:0,planSetIndex:i}))});
 const normal=sample(3,'standard',[60,70]), recovery=sample(1,'recovery',[30,30], [12,12],5,'B');
 const args={exercise:{...exercise,equipmentStepKg:2.5},target,plans,planId:'B',slotIndex:0,sessions:[recovery,normal]};
 const before=JSON.stringify(args);
 const result=api.prepare(args);
 assert.equal(result.advice.ipeBlock,null);
 assert.equal(result.advice.historySource,'plan');
 assert.equal(result.advice.action,'increase_reps');
 assert.deepEqual(result.rows.map(r=>r.weight),[60,70]);
 assert.equal(JSON.stringify(args),before);
 for(const extra of [{activeFlag:'pain'},{preWorkout:{battery:10}},{sessionMode:'recovery'},{sessions:[recovery,{...normal,exerciseNotes:{bench:{flag:'equipment'}}}]},{sessions:[recovery,{...normal,sets:normal.sets.map(r=>({...r,rir:null}))}]},{sessions:[recovery,{...normal,sets:normal.sets.slice(0,1)}]},{sessions:[recovery,{...normal,sets:normal.sets.map(r=>({...r,equipment:'Hantle'}))}]},{sessions:[recovery,sample(50,'standard',[60,70])]},{sessions:[recovery,{...normal,date:'invalid'}]},{sessions:[recovery,normal,sample(2,'standard',[60],[10],4,'B')]},{sessions:[recovery,normal,{...normal}]},{target:{sets:2,reps:'10-15',rir:2}},{suppressProgression:true},{manualSetCount:true},{protectedRows:[{edited:true}]}]){
   const blocked=api.prepare({...args,...extra});
   assert.ok(!['increase_reps','consider_increase'].includes(blocked.advice.action),JSON.stringify(extra));
 }
 const below=api.prepare({...args,sessions:[recovery,sample(3,'standard',[60,70],[10,6])]});
 assert.equal(below.advice.historySource,'plan');
 assert.equal(below.advice.action,'review');
 assert.deepEqual(below.rows.map(r=>r.weight),[60,70]);
 const top=sample(3,'standard',[60,70],[12,12]);
 assert.notEqual(api.prepare({...args,sessions:[recovery,top]}).advice.action,'consider_increase');
 const repeated=api.prepare({...args,sessions:[recovery,top,sample(6,'standard',[60,70],[12,12])]});
 assert.equal(repeated.advice.action,'consider_increase');
 assert.notEqual(api.prepare({...args,exercise,sessions:[recovery,top,sample(6,'standard',[60,70],[12,12])]}).advice.action,'consider_increase');
 const manual={...normal,sets:normal.sets.map(({planId,planSlotIndex,planSetIndex,...r})=>({...r,manualSetIndex:planSetIndex}))};
 const fromManual=api.prepare({...args,sessions:[recovery,manual]});
 assert.equal(fromManual.advice.historySource,'manual');
 assert.equal(fromManual.advice.action,'increase_reps');
 const manualTop={...manual,sets:manual.sets.map(r=>({...r,reps:12}))};
 assert.notEqual(api.prepare({...args,sessions:[manualTop,{...manualTop,date:new Date(Date.now()-6*86400000).toISOString()}]}).advice.action,'consider_increase');
 const free=api.prepare({...args,planId:null,slotIndex:null,target:null,sessions:[normal]});
 assert.equal(free.advice.historySource,'plan');
 assert.equal(free.advice.action,'increase_reps');
 const exact=sample(4,'standard',[50,55],[10,10],4,'B');
 const same=api.prepare({...args,sessions:[recovery,normal,exact]});
 assert.equal(same.advice.historySource,undefined);
 assert.deepEqual(same.rows.map(r=>r.weight),[50,55]);
});

test('cross-plan uniform load increases require both complete performances at the upper goal',()=>{
 const api=require('../preview/assistant/trainer-preparation.js');
 const target={sets:2,reps:'8-12',rir:2};
 const plans=[{id:'A',exerciseIds:['bench'],targets:[target]},{id:'B',exerciseIds:['bench'],targets:[target]}];
 const sample=(days,reps)=>({date:new Date(Date.now()-days*86400000).toISOString(),sessionMode:'standard',
 sets:reps.map((n,i)=>({...row(60,n,4),planId:'A',planSlotIndex:0,planSetIndex:i}))});
 const args={exercise:{...exercise,equipmentStepKg:2.5},target,plans,planId:'B',slotIndex:0};
 const first=sample(2,[12,12]);
 const mixed=api.prepare({...args,sessions:[first,sample(4,[12,10])]});
 assert.deepEqual(mixed.rows.map(r=>r.weight),[60,60]);
 assert.equal(mixed.advice.action,'maintain');
 const confirmed=api.prepare({...args,sessions:[first,sample(4,[12,12])]});
 assert.deepEqual(confirmed.rows.map(r=>r.weight),[62.5,62.5]);
 assert.equal(confirmed.advice.action,'consider_increase');
});

test('free standard modlitewnik uses actual indexed history from a swapped plan slot',()=>{
 const api=require('../preview/assistant/trainer-preparation.js');
 const target={sets:2,reps:'8-12',rir:1};
 const plans=[{id:'A',exerciseIds:['bench'],targets:[target]},
  {id:'B',exerciseIds:['curl'],targets:[{sets:2,reps:'15-20',rir:3}]}];
 const saved=days=>({date:new Date(Date.now()-days*86400000).toISOString(),sessionMode:'standard',
  sets:[row(36,12,4),row(45,10,4)].map((r,i)=>({...r,planId:'B',planSlotIndex:0,planSetIndex:i}))});
 const recovery={...saved(1),sessionMode:'recovery',sets:saved(1).sets.map(r=>({...r,weight:15}))};
 const olderManual={...saved(6),sets:saved(6).sets.map(({planId,planSlotIndex,planSetIndex,...r})=>({...r,manualSetIndex:planSetIndex}))};
 const args={exercise:{...exercise,equipmentStepKg:2.5},plans,sessions:[recovery,saved(2),olderManual]};
 const snapshot=JSON.stringify(args);
 const result=api.prepare(args);
 assert.equal(result.advice.ipeBlock,null);
 assert.equal(result.advice.historySource,'plan');
 assert.equal(result.advice.action,'maintain');
 assert.deepEqual(result.rows.map(r=>[r.weight,r.reps]),[[36,12],[45,10]]);
 const under=saved(2);under.sets[0].reps=11;
 assert.equal(api.prepare({...args,sessions:[recovery,under]}).advice.action,'increase_reps');
 assert.equal(JSON.stringify(args),snapshot);
 const destination={id:'C',exerciseIds:['curl'],targets:[{sets:2,reps:'15-20',rir:3}]};
 const allPlans=[...plans,destination];
 const swappedTarget=api.effectivePlanTarget(destination,0,'bench',allPlans);
 const asSubstitute=api.prepare({...args,plans:allPlans,sessions:[recovery,under],
  plan:destination,planId:'C',slotIndex:0,target:swappedTarget});
 assert.equal(asSubstitute.advice.ipeBlock,null);
 assert.equal(asSubstitute.advice.action,'increase_reps');
 assert.deepEqual(asSubstitute.rows.map(r=>[r.weight,r.reps,r.targetRir]),[[36,12,1],[45,10,1]]);
 for(const bad of [
  {...saved(2),sets:saved(2).sets.map(r=>({...r,equipment:'Hantle'}))},
  {...saved(2),sets:saved(2).sets.map(r=>({...r,rir:null}))},
  {...saved(2),sets:saved(2).sets.slice(0,1)}
 ]) assert.ok(!['increase_reps','consider_increase'].includes(api.prepare({...args,sessions:[recovery,bad]}).advice.action));
 const topped=saved(2);topped.sets.forEach(r=>r.reps=12);
 const repeat={...topped,date:saved(3).date};
 assert.notEqual(api.prepare({...args,sessions:[recovery,topped,repeat]}).advice.action,'consider_increase');
});

test('returning to a plan recognizes a newer standard free workout, not a newer recovery',()=>{
 const api=require('../preview/assistant/trainer-preparation.js');
 const target={sets:2,reps:'8-12',rir:2};
 const plan={id:'A',exerciseIds:['bench'],targets:[target]};
 const d=days=>new Date(Date.now()-days*86400000).toISOString();
 const scope=[0,1].map(i=>({...row(50,9),planId:'A',planSlotIndex:0,planSetIndex:i}));
 const indexed=(weight)=>[0,1].map(i=>({...row(weight,10),manualSetIndex:i}));
 const sessions=[{date:d(1),sessionMode:'recovery',sets:indexed(20)},
  {date:d(2),sessionMode:'standard',sets:indexed(60)},{date:d(3),sessionMode:'standard',sets:scope}];
 const args={exercise,plan,plans:[plan],target,planId:'A',slotIndex:0,sessions};
 const result=api.prepare(args);
 assert.equal(result.advice.historySource,'manual');
 assert.deepEqual(result.rows.map(r=>[r.weight,r.reps]),[[60,11],[60,11]]);
 const protectedResult=api.prepare({...args,protectedRows:[{edited:true}]});
 assert.notEqual(protectedResult.advice.action,'increase_reps');
 assert.notEqual(api.prepare({...args,sessionMode:'recovery'}).advice.action,'increase_reps');
 assert.equal(api.prepare({...args,activeFlag:'equipment'}).advice.ipeBlock,'flag');
});

test('different plan goals still show verified working sets of the same exercise',()=>{
 const target={sets:3,reps:'6–10',rir:2};
 const priorTarget={sets:3,reps:'8–12',rir:2};
 const recent=(days,sets,sessionMode='standard')=>({date:new Date(Date.now()-days*86400000).toISOString(),sets,sessionMode});
 const indexed=(planId,weight)=>[0,1,2].map(i=>({...row(weight,10,3),planId,planSlotIndex:0,planSetIndex:i}));
 const args={exercise,target,planId:1,slotIndex:0,plans:[
   {id:1,exerciseIds:['bench'],targets:[target]},
   {id:2,exerciseIds:['bench'],targets:[priorTarget]}
 ]};
 const other=recent(3,indexed(2,70));
 const recovery=recent(1,indexed(1,40),'recovery');
 const result=preparePreview({...args,sessions:[recovery,other]});
 assert.equal(result.advice.action,'maintain');
 assert.equal(result.advice.ipeBlock,'different_context');
 assert.deepEqual(result.rows.map(r=>r.weight),[70,70,70]);
 assert.deepEqual(result.advice.crossPlanReference,[0,1,2].map(index=>({index,weight:70,reps:10,rir:3})));
 const explanation=require('../preview/assistant/adaptive-explanation.js');
 assert.match(explanation.ipeView(result.advice).notice,/Ostatnio, seria 1: 70 kg × 10/);
 assert.equal(preparePreview({...args,sessions:[recent(43,indexed(2,70))]}).advice.crossPlanReference,undefined);
 assert.equal(preparePreview({...args,sessions:[{...other,exerciseNotes:{bench:{flag:'equipment'}}}]}).advice.crossPlanReference,undefined);
 assert.equal(preparePreview({...args,sessions:[recovery]}).advice.crossPlanReference,undefined);
 assert.equal(preparePreview({...args,sessions:[recent(2,indexed(2,70).map(r=>({...r,exerciseId:'another-exercise'})))]}).advice.crossPlanReference,undefined);
});

test('exercise-wide progression chooses weight, repetitions or hold after a free workout',()=>{
 const exercise={id:'bench',equipment:'Sztanga',equipmentStepKg:2.5};
 const target={sets:2,reps:'8-12',rir:2};
 const makeSession=(days,{planId=null,weight,reps,rir,sessionMode='standard',equipment})=>({
  date:new Date(Date.now()-days*86400000).toISOString(),sessionMode,sets:[0,1].map(i=>({
   exerciseId:'bench',weight,reps,rir,setType:'W',...(equipment?{equipment}:{}),
   ...(planId==null?{manualSetIndex:i}:{planId,planSlotIndex:3,planSetIndex:i})
  }))
 });
 const previous=makeSession(4,{planId:1,weight:55,reps:9,rir:2});
 const alt=makeSession(3,{planId:2,weight:60,reps:10,rir:4});
 const recovery=makeSession(1,{planId:1,weight:80,reps:12,rir:5,sessionMode:'recovery'});
 const run=(reps,rir,extra={})=>{
  const sessions=[previous,alt,recovery,makeSession(2,{weight:65,reps,rir,...extra})], before=JSON.stringify(sessions);
  const x=preparePreview({exercise,target,planId:1,slotIndex:3,acrossPlans:true,sessions});
  assert.equal(JSON.stringify(sessions),before);
  return x;
 };
 const weight=run(12,4), reps=run(10,4), hold=run(10,2);
 assert.equal(weight.advice.action,'consider_increase');
 assert.equal(weight.advice.historySource,'manual');
 assert.deepEqual(weight.rows.map(r=>[r.weight,r.reps]),[[67.5,8],[67.5,8]]);
 assert.equal(reps.advice.action,'increase_reps');
 assert.deepEqual(reps.rows.map(r=>r.weight),[65,65]);
 assert.ok(reps.rows.some(r=>r.reps===11));
 assert.equal(hold.advice.action,'maintain');
 assert.deepEqual(hold.rows.map(r=>[r.weight,r.reps]),[[65,10],[65,10]]);
 const changed=run(12,4,{equipment:'Maszyna'});
 assert.equal(changed.safetyReason,'equipment_review');
 assert.ok(changed.rows.every(r=>r.weight===null));
 const marked={...previous,exerciseNotes:{bench:{flag:'pain'}}};
 assert.equal(preparePreview({exercise,target,planId:1,slotIndex:3,acrossPlans:true,sessions:[marked,alt,recovery]}).safetyReason,'flag');
});

test('same load repetitions from regular sessions are pooled across plans and free workouts',()=>{
 const adapter=require('../preview/assistant/intelligent-progression-history.js');
 const rows=(days,kind)=>({date:new Date(Date.now()-days*86400000).toISOString(),sessionMode:kind==='recovery'?'recovery':'standard',
  sets:[0,1].map(i=>({...row(75,12,2),...(kind==='manual'?{manualSetIndex:i}:{planId:kind,planSlotIndex:0,planSetIndex:i})}))});
 const input={sessions:[rows(4,'old'),rows(3,'different'),rows(2,'manual'),rows(1,'recovery')],
  exercise,planId:'destination',slotIndex:0,target:{sets:2},targets:[0,1].map(index=>({index,min:8,max:12,rir:2})),safetyCleared:true,acrossPlans:true};
 const all=adapter.collect(input);
 assert.equal(all.status,'comparable');
 assert.equal(all.samples.length,3);
 assert.deepEqual(all.samples.map(rs=>rs[0].planId??'manual'),['manual','different','old']);
 const incompatible={...input,sessions:[...input.sessions,{...rows(0.5,'recent'),sets:[{...row(100,12,4),planId:'recent',planSlotIndex:1,planSetIndex:0}]}]};
 assert.equal(adapter.collect(incompatible).reason,'invalid_observation');
});
