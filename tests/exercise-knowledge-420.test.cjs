'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'..');
const preview=path.join(root,'preview');
const data=require('../preview/modules/exercise-knowledge-data.js');
const core=require('../preview/modules/exercise-knowledge-core.js');
const timed=require('../preview/modules/timed-exercise-core.js');
const cardio=require('../preview/modules/cardio-catalog.js');
const html=fs.readFileSync(path.join(preview,'index.html'),'utf8');
const start=html.indexOf('const seeds=[');
const end=html.indexOf('].map((v,i)=>',start);
assert.ok(start>=0&&end>start,'seed definition bounds');
const seeds=[...html.slice(start,end+1).matchAll(/\[\s*(['"])(.*?)\1\s*,\s*(['"])(.*?)\3\s*,\s*(['"])(.*?)\5\s*\]/g)].map((m,i)=>({id:'seed-'+i,name:m[2],group:m[4],equipment:m[6]}));
const caliSource=fs.readFileSync(path.join(preview,'calisthenics-library.js'),'utf8');
const cali=JSON.parse(caliSource.slice(caliSource.indexOf('['),caliSource.lastIndexOf(']')+1));
const catalog=[...seeds,...cali,...cardio.exercises];
const byId=new Map(catalog.map(e=>[e.id,e]));
const rows=fs.readFileSync(path.join(root,'docs/personal-training-coach/4.2.0/catalog-audit.md'),'utf8').split('\n').filter(l=>/^\| (seed-|cali-|cardio-)/.test(l)).map(l=>l.split('|').slice(1,-1).map(x=>x.trim()));
const identity=import('../preview/modules/exercise-identity.mjs');
const deps=async()=>({bundle:data,catalog,canonicalExerciseId:(await identity).canonicalExerciseId,measurementType:timed.measurementType,isCardio:cardio.isCardio});
const make=async()=>core.createResolver(await deps());
const clone=()=>JSON.parse(JSON.stringify(data));
const list=value=>value==='-'?[]:value.split(',');
test('CA-01/03 all 173 inventory records, 167 canonical profiles, six actual aliases',async()=>{
 const d=await deps();assert.deepEqual([seeds.length,cali.length,cardio.exercises.length],[103,64,6]);
 assert.equal(rows.length,173);assert.equal(new Set(rows.map(r=>r[0])).size,173);
 assert.equal(data.profiles.length,167);assert.equal(data.taxonomy.length,50);
 assert.equal(Object.keys((await identity).EXERCISE_ALIASES).length,6);
 assert.deepEqual(core.validateKnowledge(data,d),{ok:true,errors:[]});
});
for(const r of rows)test('matrix '+r[0]+' exact roles and original measurement',async()=>{
 const resolver=await make(),exercise=byId.get(r[0]);assert.ok(exercise);
 assert.deepEqual([exercise.name,exercise.group,exercise.equipment],r.slice(2,5));
 const before=JSON.stringify(exercise),dto=resolver.resolveKnowledge(exercise);
 assert.equal(dto.exerciseId,r[0]);assert.equal(dto.canonicalId,r[1]);assert.equal(dto.reviewStatus,r[16]);
 assert.deepEqual([dto.profile.movementPattern,dto.profile.jointClass,dto.profile.contractionKind],r.slice(9,12));
 assert.deepEqual([dto.profile.primaryMuscleIds,dto.profile.secondaryMuscleIds,dto.profile.stabilizerMuscleIds,dto.profile.sourceRefs],r.slice(12,16).map(list));
 const expectedLimitation=rows.find(x=>x[0]===r[1])[17];assert.deepEqual(dto.profile.limitations,[expectedLimitation]);
 const [type,mode]=r[8].split(':');assert.deepEqual(dto.measurement,{type,mode:mode||null});
 assert.equal(JSON.stringify(exercise),before);assert.ok(Object.isFrozen(dto)&&Object.isFrozen(dto.profile.primaryMuscleIds));
});
test('CA-04/05 alias-only observation retained, distinct sets and local measurement',async()=>{
 const resolver=await make(),state={sets:[{exerciseId:'cali-02',reps:12},{exerciseId:'seed-13',reps:10}]};const before=JSON.stringify(state);
 const a=resolver.resolveKnowledge({id:'cali-02',measurementType:'duration',durationMode:'perSide'});
 const b=resolver.resolveKnowledge({id:'seed-13'});assert.equal(a.canonicalId,b.canonicalId);assert.deepEqual(a.profile,b.profile);
 assert.deepEqual(a.measurement,{type:'duration',mode:'perSide'});assert.equal(b.measurement.type,'reps');assert.equal(JSON.stringify(state),before);
});
test('CA-06/07 similar calf variants remain distinct',async()=>{const r=await make();for(const [a,b] of [['seed-84','seed-102'],['cali-50','seed-101']])assert.notEqual(r.resolveKnowledge(byId.get(a)).canonicalId,r.resolveKnowledge(byId.get(b)).canonicalId);});
test('CA-08/09/10 custom name, deleted, blank, prototype keys are unknown',async()=>{const r=await make();for(const id of ['custom-1','deleted','', '__proto__','constructor','prototype',null]){const x=r.resolveKnowledge({id,name:byId.get('seed-0').name});assert.equal(x.reviewStatus,'unknown_custom');assert.equal(x.profile,null);assert.deepEqual(x.sourceRefs,[]);}});
test('CA-10/DV-06 missing or invalid dependency fails gracefully',async()=>{for(const delta of [{bundle:null},{canonicalExerciseId:null},{measurementType:null},{isCardio:null}]){const r=core.createResolver({...await deps(),...delta});assert.equal(r.ready,false);assert.equal(r.resolveKnowledge({id:'seed-0'}).reviewStatus,'unavailable');}});
const invalid=[
 ['duplicate profile',d=>d.profiles.push(d.profiles[0])],
 ['unknown activity',d=>d.profiles[0].activityKind='invalid'],
 ['unknown resistance',d=>d.profiles[0].resistanceKind='invalid'],
 ['unknown movement',d=>d.profiles[0].movementPattern='invalid'],
 ['unknown joint',d=>d.profiles[0].jointClass='isometric'],
 ['unknown contraction',d=>d.profiles[0].contractionKind='single'],
 ['unknown review status',d=>d.profiles[0].reviewStatus='verified'],
 ['dangling muscle',d=>d.profiles[0].primaryMuscleIds=['nonexistent']],
 ['duplicate role',d=>d.profiles[0].secondaryMuscleIds.push(d.profiles[0].primaryMuscleIds[0])],
 ['duplicate within role',d=>d.profiles[0].primaryMuscleIds.push(d.profiles[0].primaryMuscleIds[0])],
 ['unknown source',d=>d.profiles[0].sourceRefs=['X']],
 ['missing source',d=>d.profiles[0].sourceRefs=[]],
 ['invalid URL',d=>d.sources[0].url='javascript:alert(1)'],
 ['untrusted URL',d=>d.sources[0].url='https://example.com/'],
 ['missing limitation',d=>d.profiles[0].limitations=[]],
 ['unsupported version',d=>d.knowledgeVersion=2],
 ['unexpected numerical field',d=>d.profiles[0].activation=1],
 ['duplicate taxonomy',d=>d.taxonomy.push(d.taxonomy[0])],
 ['dangling overlap',d=>d.taxonomy[0].overlaps=['missing']],
 ['duplicate source',d=>d.sources.push(d.sources[0])],
 ['prototype node',d=>d.taxonomy[0].id='constructor']
];
for(const [name,mutate] of invalid)test('validator rejects '+name,async()=>{const d=clone();mutate(d);assert.equal(core.validateKnowledge(d,await deps()).ok,false);});
test('CA-11 rejects duplicate catalog, cycle and dangling canonical',async()=>{const d=await deps();assert.equal(core.validateKnowledge(data,{...d,catalog:[...catalog,catalog[0]]}).ok,false);assert.equal(core.validateKnowledge(data,{...d,canonicalExerciseId:id=>id==='seed-0'?'seed-1':id==='seed-1'?'seed-0':d.canonicalExerciseId(id)}).ok,false);assert.equal(core.validateKnowledge(data,{...d,canonicalExerciseId:id=>id==='cali-02'?'seed-999':d.canonicalExerciseId(id)}).ok,false);});
test('DV-04 named member and aggregate not independent contributions',async()=>{const r=await make();const view=core.buildKnowledgeView(r.resolveKnowledge(byId.get('seed-32')),data);assert.ok(view.roles.some(x=>x.id==='erector_spinae'));assert.ok(view.functionalNotes.some(x=>x.id==='core'));assert.ok(!view.roles.some(x=>x.id==='core'));assert.ok(Object.isFrozen(view.roles));});
test('DV-07 assistance remains explicit, no load conversion',async()=>{const r=await make();for(const [id,kind] of [['seed-28','assisted_load'],['cali-07','elastic_assistance']])assert.equal(r.resolveKnowledge(byId.get(id)).profile.resistanceKind,kind);});
test('DV-08/09/10 unit axes independent of contractions',async()=>{const r=await make();assert.equal(r.resolveKnowledge(byId.get('cali-21')).measurement.type,'reps');assert.equal(r.resolveKnowledge(byId.get('cali-21')).profile.contractionKind,'isometric');assert.equal(r.resolveKnowledge(byId.get('seed-94')).profile.contractionKind,'mixed');assert.deepEqual(r.resolveKnowledge(byId.get('cali-51')).measurement,{type:'duration',mode:'switchHalfway'});assert.deepEqual(r.resolveKnowledge(byId.get('cali-64')).measurement,{type:'reps',mode:'breaths'});});
test('review statuses and five safe generic profiles',async()=>{const r=await make(),counts={};for(const e of catalog){const status=r.resolveKnowledge(e).reviewStatus;counts[status]=(counts[status]||0)+1;}assert.deepEqual(counts,{anatomy_inference:103,conditional:65,needs_review:5});for(const id of ['seed-12','seed-23','seed-36','seed-100','cali-21'])assert.equal(r.resolveKnowledge(byId.get(id)).reviewStatus,'needs_review');});
test('browser UMD loads with no DOM, network or storage access',()=>{const context=vm.createContext({URL});for(const name of ['exercise-knowledge-data.js','exercise-knowledge-core.js'])vm.runInContext(fs.readFileSync(path.join(preview,'modules',name),'utf8'),context);assert.equal(context.MojaExerciseKnowledgeData.profiles.length,167);assert.equal(typeof context.MojaExerciseKnowledge.createResolver,'function');});
test('unknown or unavailable view does not invent roles',()=>{assert.deepEqual(core.buildKnowledgeView(null,data).roles,[]);assert.deepEqual(core.buildKnowledgeView({reviewStatus:'unknown_custom'},data).sources,[]);});
test('resolver snapshots caller-supplied bundle and does not mutate exercise',async()=>{const d=clone(),r=core.createResolver({...await deps(),bundle:d}),e={id:'seed-0',name:'custom display',weight:60};d.profiles[0].primaryMuscleIds[0]='invalid';const before=JSON.stringify(e),dto=r.resolveKnowledge(e);assert.equal(dto.profile.primaryMuscleIds[0],'pec_major');assert.equal(JSON.stringify(e),before);assert.throws(()=>dto.profile.primaryMuscleIds.push('triceps'),TypeError);});

test('CA-02 actual baseline explicit and fallback profile counts',()=>{
 const baseline=require('../muscle-fatigue-core.js'),candidate=require('../preview/muscle-fatigue-core.js');
 const own=(mod,e)=>Object.hasOwn(mod.SPECIFIC,e.id);
 for(const mod of [baseline,candidate])assert.deepEqual([seeds.filter(e=>own(mod,e)).length,cali.filter(e=>own(mod,e)).length,seeds.filter(e=>!own(mod,e)).length,cardio.exercises.length],[40,64,63,6]);
 assert.deepEqual(candidate.SPECIFIC,baseline.SPECIFIC);
});
test('CA-04 alias-only catalog and history projection preserves source identity',async()=>{
 const api=await identity,r=await make(),alias=byId.get('cali-02'),catalog=[structuredClone(alias)],sets=[{exerciseId:alias.id,weight:0,reps:12}];
 const before=structuredClone({catalog,sets});
 const projected=api.projectCatalog(catalog);
 assert.equal(projected.length,1);assert.equal(projected[0].id,alias.id);
 const historical=api.projectHistorySets(sets,'seed-13');assert.equal(historical[0].originalExerciseId,alias.id);
 assert.equal(r.resolveKnowledge(projected[0]).canonicalId,'seed-13');
 assert.equal(r.resolveKnowledge(projected[0]).profile.exerciseId,'seed-13');
 assert.deepEqual({catalog,sets},before);
});
test('IP-03 exact baseline flat uniform progression, decisions and reasons',()=>{
 const baseline=require('../assistant/trainer-preparation.js'),candidate=require('../preview/assistant/trainer-preparation.js');
 const input={exercise:{id:'bench',equipment:'Wyciąg',equipmentStepKg:2.5},target:{sets:3,reps:'12–15',rir:2},planId:'A',slotIndex:0,sessions:[{date:new Date(Date.now()-86400000).toISOString(),sets:[0,1,2].map(planSetIndex=>({exerciseId:'bench',planId:'A',planSlotIndex:0,planSetIndex,setType:'W',weight:50,reps:15,rir:2}))}]};
 const before=structuredClone(input),expected=baseline.prepare(structuredClone(input)),actual=candidate.prepare(input);
 assert.deepEqual(actual,expected);assert.deepEqual(actual.rows.map(r=>r.weight),[52.5,52.5,52.5]);assert.ok(actual.advice.decisions.every(d=>d.reason==='uniform_double_progression'));assert.deepEqual(input,before);
});
test('IP-07 exact baseline assisted and unknown equipment safety decisions',()=>{
 const baseline=require('../assistant/intelligent-progression.js'),candidate=require('../preview/assistant/intelligent-progression.js');
 for(const [exerciseId,equipmentType] of [['seed-28','machine_stack'],['seed-0','unknown']]){
  const input={samples:[{exerciseId,setType:'W',weight:50,reps:15,rir:3}],target:{min:12,max:15,rir:2},equipmentType,equipmentStepKg:2.5,comparable:true,safetyCleared:true};
  const before=structuredClone(input),actual=candidate.decide(input);assert.deepEqual(actual,baseline.decide(structuredClone(input)));assert.ok(['review','hold'].includes(actual.action));assert.ok(actual.weight==null||actual.weight<=50);assert.deepEqual(input,before);
 }
});
