'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),preview=process.env.IPO_SURFACE==='production'?root:path.join(root,'preview');
const knowledge=require(path.join(preview,'modules/exercise-knowledge-data.js')),knowledgeCore=require(path.join(preview,'modules/exercise-knowledge-core.js'));
const groups=require(path.join(preview,'modules/muscle-stimulus-groups.js')),ims=require(path.join(preview,'modules/muscle-stimulus-core.js'));
const observation=require(path.join(preview,'modules/set-observation.js')),timed=require(path.join(preview,'modules/timed-exercise-core.js')),cardio=require(path.join(preview,'modules/cardio-catalog.js'));
const ipo=require(path.join(preview,'modules/plan-optimizer-core.js'));
const dayKey=ms=>new Date(ms).toISOString().slice(0,10);
const html=fs.readFileSync(path.join(preview,'index.html'),'utf8'),start=html.indexOf('const seeds=['),end=html.indexOf('].map((v,i)=>',start);
const seeds=[...html.slice(start,end+1).matchAll(/\[\s*(['"])(.*?)\1\s*,\s*(['"])(.*?)\3\s*,\s*(['"])(.*?)\5\s*\]/g)].map((m,i)=>({id:'seed-'+i,name:m[2],group:m[4],equipment:m[6]}));
const cal=fs.readFileSync(path.join(preview,'calisthenics-library.js'),'utf8'),catalog=[...seeds,...JSON.parse(cal.slice(cal.indexOf('['),cal.lastIndexOf(']')+1)),...cardio.exercises];
const init=(async()=>{
 const {canonicalExerciseId}=await import(require('node:url').pathToFileURL(path.join(preview,'modules/exercise-identity.mjs')).href);
 const resolver=knowledgeCore.createResolver({bundle:knowledge,catalog,canonicalExerciseId,measurementType:timed.measurementType,isCardio:cardio.isCardio});
 const imsAnalyzer=ims.createAnalyzer({catalog,taxonomy:knowledge.taxonomy,resolver,observation,timed,dayKey});
 assert.equal(imsAnalyzer.ready,true);
 return {imsAnalyzer,observation,groupIds:Object.keys(groups.GROUPS)};
})();
const make=async(overrides={})=>ipo.createOptimizer({...await init,...overrides});
const target=(sets=3,extra={})=>({sets,reps:'8-12',...extra});
const plan=(exerciseIds=['seed-0'],targets=[target()])=>({id:1,name:'A',exerciseIds,targets});
const input=(plans=[plan()],schedule=[{day:0,planIndex:0},{day:2,planIndex:0}],extra={})=>({plans,schedule,goal:'mixed',priorityGroup:'chest',...extra});
const result=async(...args)=>(await make()).analyze(input(...args));
const group=(r,id)=>r.groups.find(g=>g.groupId===id);
const has=(r,code)=>r.findings.some(f=>f.code===code);
test('P01 real IMS 15 groups; two bench sessions; direct/indirect and actual set reconciliation',async()=>{
 const r=await result();assert.equal(r.status,'available');assert.equal(r.groups.length,15);assert.equal(r.totals.dynamicSets,6);
 assert.equal(group(r,'chest').direct,6);assert.equal(group(r,'chest').equivalents,6);
 assert.equal(group(r,'triceps').indirect,6);assert.equal(group(r,'triceps').equivalents,3);
 assert.equal(group(r,'deltoid_anterior').indirect,6);assert.equal(group(r,'chest').dynamicDays,2);assert.ok(has(r,'priority_mapped'));
});
test('P02 A/B/A weekly schedule; B/A/B changes weekly projection',async()=>{
 const plans=[plan(),plan(['seed-3'],[target(4)])];
 const a=await result(plans,[{day:0,planIndex:0},{day:2,planIndex:1},{day:4,planIndex:0}]);
 const b=await result(plans,[{day:0,planIndex:1},{day:2,planIndex:0},{day:4,planIndex:1}]);
 assert.equal(group(a,'chest').direct,6);assert.equal(group(a,'back').direct,4);
 assert.equal(group(b,'chest').direct,3);assert.equal(group(b,'back').direct,8);assert.ok(has(b,'priority_distribution_review'));
});
test('P03 absent schedule fails closed',async()=>assert.equal((await result([plan()],[])).reason,'no_schedule'));
for(const [name,schedule] of [['duplicate day',[{day:0,planIndex:0},{day:0,planIndex:0}]],['invalid day',[{day:7,planIndex:0}]],['invalid index',[{day:0,planIndex:1}]],['string index',[{day:0,planIndex:'0'}]],['inherited index',[Object.create({day:0,planIndex:0})]]])test('P04 '+name,async()=>assert.equal((await result([plan()],schedule)).reason,'invalid_schedule'));
test('P05 missing targets do not invent sets or infer absence',async()=>{
 const r=await result([{exerciseIds:['seed-0']}]);assert.equal(r.status,'partial');assert.equal(group(r,'chest').direct,0);assert.equal(group(r,'chest').unknownSlots,2);assert.equal(group(r,'back').status,'partial');assert.ok(has(r,'priority_incomplete'));
});
test('P06 count string and set details only',async()=>{
 const r=await result([plan(['seed-0','seed-1'],[target('3'),{setDetails:[{},{}]}])]);assert.equal(r.status,'available');assert.equal(group(r,'chest').direct,10);
});
test('P07 warmups excluded, implicit type tracked; RIR zero target does not alter count',async()=>{
 const r=await result([plan(['seed-0'],[target(3,{rir:0,setDetails:[{setType:'R'},{setType:'W'},{}]})])]);
 assert.equal(group(r,'chest').direct,4);assert.equal(r.totals.warmupSets,2);assert.equal(r.totals.implicitWorkingSets,2);
});
for(const [name,t,reason] of [['zero',target(0),'invalid_set_count'],['negative',target(-2),'invalid_set_count'],['fraction',target(1.5),'invalid_set_count'],['infinite',target(Infinity),'invalid_set_count'],['too large',target(31),'invalid_set_count'],['hex',target('0x3'),'invalid_set_count'],['bool',target(true),'invalid_set_count'],['missing',{},'missing_set_count'],['mismatch',target(3,{setDetails:[{}]}),'set_count_conflict'],['wrong ID',target(3,{exerciseId:'seed-3'}),'target_identity'],['conflict',target(1,{setDetails:[{setType:'R',type:'W'}]}),'invalid_set_class'],['unknown type',target(1,{setDetails:[{setType:'X'}]}),'invalid_set_class'],['malformed detail',target(1,{setDetails:[null]}),'invalid_set_detail'],['timed reps',target(3,{reps:'30–40 s'}),'measurement_mismatch'],['wrong measurement',target(3,{measurementType:'duration'}),'measurement_mismatch']])test('P08 invalid count/target '+name,async()=>{const r=await result([plan(['seed-0'],[t])]);assert.equal(r.status,'partial');assert.equal(r.totals.dynamicSets,0);assert.ok(has(r,reason));});
test('P09 time separate, no conversion of seconds to dynamic sets',async()=>{
 const r=await result([plan(['seed-14','seed-0'],[target(2,{reps:'45–60 s'}),target(3)])]);assert.equal(r.status,'available');assert.equal(group(r,'core').timedDirect,4);assert.equal(group(r,'core').equivalents,0);assert.equal(r.totals.timedSets,4);assert.equal(r.totals.dynamicSets,6);
});
test('P10 non-resistance excluded; withheld and unknown marked partial',async()=>{
 const r=await result([plan(['cardio-bike','seed-12','custom-1'],[target(),target(),target()])]);assert.equal(r.totals.excludedSlots,2);assert.equal(r.totals.withheldSlots,2);assert.equal(r.totals.unknownSlots,2);assert.equal(r.status,'partial');
});
test('P11 aliases and repeated slots are real planned occurrences, never silently deduplicated',async()=>{
 const r=await result([plan(['seed-13','cali-02','seed-13'],[target(1),target(2),target(3)])]);assert.equal(group(r,'chest').direct,12);assert.equal(r.totals.duplicateSlots,4);assert.ok(has(r,'repeated_canonical_exercise'));
});
test('P12 priority ordering for strength/mixed only; review not reorder',async()=>{
 const p=[plan(['seed-1','seed-0'],[target(),target()])],s=[{day:0,planIndex:0}];
 const a=await result(p,s,{goal:'strength',priorityExerciseId:'seed-0'}),b=await result(p,s,{goal:'hypertrophy',priorityExerciseId:'seed-0'});
 assert.ok(has(a,'priority_order_review'));assert.ok(!has(b,'priority_order_review'));assert.deepEqual(a.days[0].slots.map(s=>s.exerciseId),p[0].exerciseIds);
});
test('P13 priority absent is informational, no automatic add; indirect alone does not count as direct',async()=>{
 const r=await result([plan()],undefined,{priorityGroup:'triceps'});assert.ok(has(r,'priority_no_direct'));assert.equal(group(r,'triceps').direct,0);
 assert.ok(!JSON.stringify(r).includes('deltaSets'));
});
test('P14 no hard-coded weekly normative target, no changes for dense schedule',async()=>{
 const r=await result([plan(['seed-0'],[target(30)])],Array.from({length:7},(_,day)=>({day,planIndex:0})));assert.equal(group(r,'chest').direct,210);assert.equal(r.status,'available');
});
test('P15 invalid plans, malformed schedule and dependencies',async()=>{
 const a=await make();for(const p of [{exerciseIds:[]},{exerciseIds:['seed-0'],targets:[]},{exerciseIds:Array(61).fill('seed-0')},{exerciseIds:new Array(1)},{exerciseIds:['seed-0'],targets:[,]}])assert.equal(a.analyze(input([p])).reason,'invalid_plan');
 for(const e of [{goal:'other'},{priorityGroup:'__proto__'},{priorityExerciseId:'constructor'},{plans:null},{schedule:null}])assert.equal(a.analyze({...input(),...e}).reason,'invalid_input');
 assert.equal(ipo.createOptimizer().analyze(input()).reason,'unavailable');
});
test('P16 deterministic, immutable DTO, no mutation or raw user strings',async()=>{
 const a=await make(),i=input([plan(['<img onerror=alert(1)>','seed-0'],[target(),target()])]),before=JSON.stringify(i);
 const r=a.analyze(i);assert.deepEqual(a.analyze(i),r);assert.equal(JSON.stringify(i),before);assert.ok(Object.isFrozen(r)&&Object.isFrozen(r.groups[0])&&Object.isFrozen(r.days[0].slots[0]));assert.ok(!JSON.stringify(r).includes('<img'));assert.equal(r.days[0].slots[0].exerciseId,null);
});
test('P17 all warmups: zero work, not missing',async()=>{
 const r=await result([plan(['seed-0'],[target(2,{setDetails:[{type:'R'},{type:'R'}]})])]);assert.equal(r.status,'available');assert.equal(r.totals.warmupSets,4);assert.equal(group(r,'chest').status,'no_mapped_exposure');
});
test('P18 explicit plan target missing ID allowed, conflicting row units rejected',async()=>{
 const r=await result([plan(['seed-0'],[target(1,{setDetails:[{measurementType:'duration'}]})])]);assert.equal(r.status,'partial');assert.ok(has(r,'measurement_mismatch'));
});
test('P19 source no writes, network, DOM, automatic clock or historical inference',()=>{
 const s=fs.readFileSync(path.join(preview,'modules/plan-optimizer-core.js'),'utf8');assert.doesNotMatch(s,/localStorage|sessionStorage|fetch\(|XMLHttpRequest|document\.|Date\.now\(|innerHTML|eval\(/);
});
test('P20 bounded maximum 420 slots/12600 sets; no mutation and performance',async()=>{
 const a=await make(),p=plan(Array(60).fill('seed-0'),Array.from({length:60},()=>target(30))),i=input([p],Array.from({length:7},(_,day)=>({day,planIndex:0}))),raw=JSON.stringify(i);
 const start=performance.now(),r=a.analyze(i),elapsed=performance.now()-start;
 console.log('IPO benchmark: '+elapsed.toFixed(2)+' ms; 420 slots, 12600 planned sets; Node '+process.version+'; '+process.platform+'/'+process.arch);
 assert.equal(r.totals.dynamicSets,12600);assert.ok(elapsed<250);assert.equal(JSON.stringify(i),raw);
});

test('P22 compact time targets and per-side time are never counted as dynamic repetitions',async()=>{
 for(const reps of ['40s','30sek.','45 sekund/strona','2min','1 minuta']){const r=await result([plan(['seed-0'],[target(3,{reps})])]);assert.equal(r.status,'partial');assert.ok(has(r,'measurement_mismatch'),reps);}
 const valid=await result([plan(['seed-0'],[target(3,{reps:'10/strona'})])]);assert.equal(valid.status,'available');
});
test('P23 repeated canonical priority blocks ordering advice; absent and unconfirmed priority explicit',async()=>{
 const p=[plan(['seed-0','seed-13','cali-02'],[target(),target(),target()])],s=[{day:0,planIndex:0}];
 const a=await result(p,s,{priorityExerciseId:'seed-13'});assert.ok(has(a,'priority_order_ambiguous'));assert.ok(!has(a,'priority_order_review'));
 assert.ok(has(await result([plan()],s,{priorityExerciseId:'seed-3'}),'priority_not_scheduled'));
 assert.ok(has(await result([{exerciseIds:['seed-0']}],s,{priorityExerciseId:'seed-0'}),'priority_target_unconfirmed'));
 assert.equal((await result([plan()],s,{priorityExerciseId:'seed-14'})).reason,'invalid_priority_exercise');
});
test('P24 failing dependency on priority lookup cannot throw or emit advice',async()=>{
 const a=await make({imsAnalyzer:{ready:true,getPolicy(){throw Error('failure');}}});
 assert.equal(a.analyze(input(undefined,undefined,{priorityExerciseId:'seed-0'})).reason,'calculation_unavailable');
 assert.equal(a.analyze(input()).reason,'calculation_unavailable');
});

test('P25 two-week A/B cycle averages and explicit working set distinction',async()=>{
 const plans=[plan(),plan(['seed-3'],[target(4)])],schedule=[0,2,4,7,9,11].map((day,i)=>({day,planIndex:i%2}));
 const r=await result(plans,schedule,{cycleDays:14});
 assert.equal(r.cycleDays,14);assert.equal(r.scheduledDays,6);assert.equal(group(r,'chest').equivalents,9);assert.equal(group(r,'chest').weeklyAverage,4.5);assert.equal(group(r,'back').weeklyAverage,6);assert.equal(group(r,'chest').dynamicDays,3);
 assert.equal(group(r,'chest').explicitWeeklyAverage,0);assert.ok(has(r,'implicit_working_sets'));
});
test('P26 explicit W vs implicit count, including warmup exclusion',async()=>{
 const r=await result([plan(['seed-0'],[target(3,{setDetails:[{setType:'R'},{setType:'W'},{}]})])]);
 const g=group(r,'chest');assert.equal(g.direct,4);assert.equal(g.explicitDirect,2);assert.equal(g.explicitEquivalents,2);assert.equal(g.explicitWeeklyAverage,2);assert.equal(group(r,'triceps').explicitIndirect,2);
 assert.equal(r.days[0].slots[0].explicitWorkingSets,1);assert.equal(r.days[0].slots[0].implicitWorkingSets,1);
});
test('P27 cycle validation',async()=>{
 const o=await make();assert.equal(o.analyze(input([plan()],[{day:7,planIndex:0}])).reason,'invalid_schedule');
 assert.equal(o.analyze(input([plan()],[{day:14,planIndex:0}],{cycleDays:14})).reason,'invalid_schedule');
 assert.equal(o.analyze(input([plan()],undefined,{cycleDays:10})).reason,'invalid_input');
});
test('P28 bounded 14 day maximum 840 slots/25200 sets',async()=>{
 const a=await make(),p=plan(Array(60).fill('seed-0'),Array.from({length:60},()=>target(30))),i=input([p],Array.from({length:14},(_,day)=>({day,planIndex:0})),{cycleDays:14}),raw=JSON.stringify(i);
 const start=performance.now(),r=a.analyze(i),elapsed=performance.now()-start;
 console.log('IPO 14d benchmark: '+elapsed.toFixed(2)+' ms; 840 slots, 25200 planned sets; Node '+process.version+'; '+process.platform+'/'+process.arch);
 assert.equal(r.totals.dynamicSets,25200);assert.equal(group(r,'chest').weeklyAverage,12600);assert.ok(elapsed<250);assert.equal(JSON.stringify(i),raw);
});
