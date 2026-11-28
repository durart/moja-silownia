'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {performance}=require('node:perf_hooks');
const root=path.join(__dirname,'..'),preview=process.env.IMS_SURFACE==='production'?root:path.join(root,'preview');
const knowledge=require(path.join(preview,'modules/exercise-knowledge-data.js'));
const knowledgeCore=require(path.join(preview,'modules/exercise-knowledge-core.js'));
const observation=require(path.join(preview,'modules/set-observation.js'));
const timed=require(path.join(preview,'modules/timed-exercise-core.js'));
const cardio=require(path.join(preview,'modules/cardio-catalog.js'));
const groups=require(path.join(preview,'modules/muscle-stimulus-groups.js'));
const core=require(path.join(preview,'modules/muscle-stimulus-core.js'));
const html=fs.readFileSync(path.join(preview,'index.html'),'utf8');
const start=html.indexOf('const seeds=['),end=html.indexOf('].map((v,i)=>',start);
assert.ok(start>=0&&end>start);
const seeds=[...html.slice(start,end+1).matchAll(/\[\s*(['"])(.*?)\1\s*,\s*(['"])(.*?)\3\s*,\s*(['"])(.*?)\5\s*\]/g)].map((m,i)=>({id:'seed-'+i,name:m[2],group:m[4],equipment:m[6]}));
const caliSource=fs.readFileSync(path.join(preview,'calisthenics-library.js'),'utf8');
const cali=JSON.parse(caliSource.slice(caliSource.indexOf('['),caliSource.lastIndexOf(']')+1));
const catalog=[...seeds,...cali,...cardio.exercises];
const doc=name=>fs.readFileSync(path.join(root,'docs/personal-training-coach/4.3.0',name),'utf8');
const rows=(content,prefix)=>content.split('\n').filter(l=>prefix.test(l)).map(l=>l.split('|').slice(1,-1).map(s=>s.trim()));
const audit=rows(doc('mapping-audit.md'),/^\| (seed-|cali-|cardio-)/);
const dayKey=ms=>new Date(ms).toISOString().slice(0,10);
const now=Date.parse('2026-11-28T12:00:00Z'),date=new Date(now).toISOString();
const deps=(async()=>{const {canonicalExerciseId}=await import(require('node:url').pathToFileURL(path.join(preview,'modules/exercise-identity.mjs')).href);
 const resolver=knowledgeCore.createResolver({bundle:knowledge,catalog,canonicalExerciseId,measurementType:timed.measurementType,isCardio:cardio.isCardio});
 return {catalog,taxonomy:knowledge.taxonomy,resolver,observation,timed,dayKey};
})();
const make=async(overrides={})=>core.createAnalyzer({...await deps,...overrides});
const set=(exerciseId,extra={})=>({exerciseId,weight:30,reps:10,rir:2,setType:'W',...extra});
const timeSet=(exerciseId,durationSeconds,extra={})=>({exerciseId,weight:0,measurementType:'duration',durationSeconds,setType:'W',...extra});
const session=(sets,extra={})=>({date,sets,...extra});
const analyze=(a,sessions,extra={})=>a.analyze({sessions,exercises:catalog,nowMs:now,periodDays:7,...extra});
const group=(report,id)=>report.current.rows.find(r=>r.groupId===id);
const numeric=(report,times=false)=>Object.fromEntries(report.current.rows.filter(r=>times?r.timedDirect+r.timedIndirect:r.direct+r.indirect).map(r=>[r.groupId,times?[r.directSeconds,r.indirectSeconds]:[r.direct,r.indirect,r.equivalents]]));
const parseExpected=s=>s==='no numeric result'?{}:Object.fromEntries(s.split('; ').map(x=>{const [key,value]=x.split(': ');return [key,value.split('/').map(Number)];}));
const splitGroups=s=>s==='-'?[]:s.split(', ').sort();
test('M01/V15 exact inventory and taxonomy crosswalk',async()=>{
 const a=await make();assert.equal(a.ready,true);assert.equal(catalog.length,173);assert.equal(audit.length,173);assert.equal(new Set(audit.map(r=>r[0])).size,173);
 assert.equal(knowledge.profiles.length,167);assert.equal(Object.keys(groups.GROUPS).length,15);
 assert.equal(Object.keys(groups.NODE_GROUPS).length,50);assert.equal(Object.values(groups.NODE_GROUPS).filter(v=>v===null).length,13);
 const crosswalk=rows(doc('mapping-audit.md'),/^\| [a-z_]+ \| (?:entity|region|aggregate) \|/);
 assert.equal(crosswalk.length,50);for(const r of crosswalk)assert.equal(groups.NODE_GROUPS[r[0]],r[3]==='qualitative_only'?null:r[3]);
 const unique=new Map(catalog.map(e=>{const p=a.getPolicy(e.id);return [p.canonicalId,p];}));
 const count=(arr,key)=>arr.reduce((o,p)=>(o[p[key]]=(o[p[key]]||0)+1,o),{});
 assert.deepEqual(count([...unique.values()],'lane'),{dynamic:120,timed:9,withheld:9,excluded:29});
 assert.deepEqual(count([...unique.values()],'reviewStatus'),{anatomy_inference:100,conditional:62,needs_review:5});
 assert.deepEqual(count([...unique.values()].filter(p=>p.reviewStatus==='conditional'),'lane'),{dynamic:45,timed:1,withheld:3,excluded:13});
});
for(const r of audit)test('Catalog projection '+r[0],async()=>{
 const a=await make(),p=a.getPolicy(r[0]);assert.ok(p);
 assert.equal(p.canonicalId,r[1]);assert.equal(p.unit,r[3].split(':')[0]);assert.equal(p.reviewStatus,r[4]);
 assert.equal(p.lane,r[6]);assert.deepEqual(p.direct,splitGroups(r[7]));assert.deepEqual(p.indirect,splitGroups(r[8]));
});
for(const r of rows(doc('reference-cases.md'),/^\| G\d{2} \|/))test(r[0]+' '+r[1],async()=>{
 const a=await make(),sets=r[2].split('; ').flatMap(v=>{const [id,n]=v.split(' × ');return Array.from({length:Number(n)},()=>set(id));});
 if(r[0]==='G01')sets.push(set('seed-0',{setType:'R'}));
 const report=analyze(a,[session(sets)]);assert.deepEqual(numeric(report),parseExpected(r[3]));
 const excluded={G01:1,G11:5,G12:4,G13:2,G14:4}[r[0]]||0;
 assert.equal(report.current.totals.excludedRows,excluded);
});
for(const r of rows(doc('reference-cases.md'),/^\| T\d{2} \|/))test(r[0]+' timed '+r[1],async()=>{
 const a=await make(),[n,seconds]=r[2].split(' × ').map(Number);
 const report=analyze(a,[session(Array.from({length:n},()=>timeSet(r[1],seconds)))]);
 assert.deepEqual(numeric(report,true),parseExpected(r[3]));assert.deepEqual(numeric(report),{});
 assert.equal(report.current.totals.timedRows,n);
});
test('V01 RIR explicit unknown and invalid; never change dose',async()=>{
 const a=await make(),r=analyze(a,[session([0,5,null,6].map(rir=>set('seed-0',{rir})))]);
 const g=group(r,'chest');assert.equal(g.equivalents,4);assert.deepEqual(g.effort,{near:1,far:1,missing:1,invalid:1});
 assert.deepEqual(g.rirCoverage,{valid:2,total:4});assert.equal(group(r,'triceps').equivalents,2);assert.equal(r.status,'partial');
});
test('V02 class and reliability reconciliation',async()=>{
 const a=await make(),r=analyze(a,[session([set('seed-0',{unreliable:true}),set('seed-0',{setType:'R'}),set('seed-0',{type:'R'}),set('seed-0',{setType:undefined})])]);
 assert.equal(group(r,'chest').direct,1);assert.equal(r.current.totals.legacyRows,1);
 assert.deepEqual(r.current.reasonCounts,{unreliable:1,warmup:1,invalid_set_class:1});
 assert.equal(r.current.totals.totalRows,4);
});
test('V03 weights and assistance are validated without conversions',async()=>{
 const a=await make(),r=analyze(a,[session([-1,NaN,'',0].map(weight=>set('seed-0',{weight})).concat(set('seed-13',{weight:0}),set('seed-28',{weight:40})))]);
 assert.equal(r.current.totals.dynamicRows,2);assert.deepEqual(r.current.reasonCounts,{invalid_weight:3,ambiguous_zero_load:1});
 assert.equal(group(r,'chest').direct,1);assert.equal(group(r,'back').direct,1);
});
test('V04 explicit duration, legacy, mismatch and nonresistance',async()=>{
 const a=await make(),r=analyze(a,[session([set('seed-14',{reps:45}),timeSet('seed-14',45),timeSet('seed-14',-1),timeSet('cali-60',30),timeSet('seed-0',30),set('seed-0',{measurementType:'bad'})])]);
 assert.equal(group(r,'core').directSeconds,45);assert.equal(r.current.totals.timedRows,1);
 assert.deepEqual(r.current.reasonCounts,{measurement_mismatch:3,invalid_duration:1,non_resistance:1});
});
test('V05 boundary, invalid dates and future; fixed duration windows',async()=>{
 const a=await make(),s=ms=>session([set('seed-0')],{date:new Date(ms).toISOString()}),d=86400000;
 const r=analyze(a,[s(now),s(now-7*d),s(now-7*d-1),s(now-14*d),s(now-14*d-1),s(now+1),session([set('seed-0')],{date:'bad'})]);
 assert.equal(group(r,'chest').direct,2);assert.equal(r.previous.rows.find(x=>x.groupId==='chest').direct,2);
 assert.deepEqual(r.diagnostics,{invalidDateSessions:1,futureSessions:1,outsideSessions:1});assert.equal(r.current.totals.dayCount,2);
});
test('A04 DST and distinct local training dates with explicit injected zone',async()=>{
 const f=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Warsaw',year:'numeric',month:'2-digit',day:'2-digit'});
 const a=await make({dayKey:ms=>f.format(new Date(ms))});
 const times=['2026-10-24T22:30:00Z','2026-10-25T01:30:00Z','2026-10-25T23:30:00Z'];
 const r=analyze(a,times.map(date=>session([set('seed-0')],{date})),{nowMs:Date.parse('2026-10-26T12:00:00Z')});
 assert.equal(group(r,'chest').sessionCount,3);assert.equal(group(r,'chest').dayCount,2);
});
test('V06 fixed 28-day average and missing previous comparison',async()=>{
 const a=await make(),r=analyze(a,[session([...Array.from({length:12},()=>set('seed-0')),...Array.from({length:8},()=>set('seed-45'))])],{periodDays:28});
 assert.equal(group(r,'chest').equivalents,16);assert.equal(group(r,'chest').weeklyAverage,4);
 assert.equal(r.comparison.find(x=>x.groupId==='chest').equivalentPercent,null);
});
test('V07 unknown identity, malicious keys, fallback and no leaked name',async()=>{
 const a=await make(),r=analyze(a,[session([set('custom-1',{name:'<script>bad</script>'}),set('__proto__'),set('seed-0')])],{exercises:[]});
 assert.equal(group(r,'chest').direct,1);assert.equal(r.current.totals.fallbackRows,1);
 assert.equal(r.current.reasonCounts.unknown_exercise,2);assert.ok(!JSON.stringify(r).includes('<script>'));assert.equal({}.polluted,undefined);
});
test('V08 identical values are diagnostic only and aliases remain separate',async()=>{
 const a=await make(),r=analyze(a,[session([set('seed-13'),set('seed-13'),set('cali-02')])]);
 const g=group(r,'chest');assert.equal(g.direct,3);assert.equal(r.current.totals.duplicateAmbiguities,1);
 assert.equal(g.exercises.length,2);assert.ok(g.exercises.every(e=>e.canonicalId==='seed-13'));
});
test('V09 recovery actual exposure separate',async()=>{
 const a=await make(),r=analyze(a,[session([set('seed-0'),set('seed-0')],{sessionMode:'recovery'}),session([set('seed-0')])]);
 assert.equal(group(r,'chest').direct,3);assert.equal(group(r,'chest').recoveryDirect,2);assert.equal(r.current.totals.recoveryRows,2);
});
test('V10 unavailable, empty, uncredited, and no logged exposure distinct',async()=>{
 const invalid=await make({resolver:null});assert.equal(invalid.ready,false);assert.equal(analyze(invalid,[]).current,null);
 const a=await make();assert.equal(analyze(a,[]).status,'empty');
 assert.equal(analyze(a,[session([set('custom')])]).status,'no_mapped_data');
 assert.equal(group(analyze(a,[session([set('seed-0')])]),'calves').status,'no_logged_exposure');
 assert.equal(analyze(a,[],{periodDays:14}).status,'invalid_input');
});
test('V11 separate units, recovery and cardio activities',async()=>{
 const a=await make(),r=analyze(a,[session([timeSet('seed-93',40),set('seed-1')],{sessionMode:'recovery',cardio:[{exerciseId:'cardio-bike'}]})]);
 assert.equal(group(r,'core').equivalents,0);assert.equal(group(r,'core').directSeconds,40);
 assert.equal(group(r,'core').recoveryDirectSeconds,40);assert.equal(group(r,'chest').direct,1);
 assert.equal(r.current.totals.cardioActivities,1);assert.equal(r.current.totals.totalRows,2);
});
test('A10/V12 pure deterministic read-only snapshots and no mutation',async()=>{
 const a=await make(),data=[session([set('seed-0'),timeSet('seed-14',40)])],before=JSON.stringify(data);
 const x=analyze(a,data),y=analyze(a,data);assert.deepEqual(x,y);assert.equal(JSON.stringify(data),before);
 assert.ok(Object.isFrozen(x.current.rows[0].exercises[0].dates));assert.throws(()=>x.current.rows[0].direct=500,TypeError);
});
test('Security: malformed catalog, invalid taxonomy, dependency failure and unknown policy',async()=>{
 for(const delta of [{catalog:catalog.slice(1)},{taxonomy:knowledge.taxonomy.slice(1)},{dayKey:null},{resolver:{ready:true,resolveKnowledge:()=>null}}]){
  const a=await make(delta);assert.equal(a.ready,false);assert.equal(analyze(a,[]).status,'unavailable');
 }
 const a=await make();assert.equal(a.getPolicy('constructor'),null);assert.equal(a.getPolicy('__proto__'),null);
 const r=analyze(a,[session([null,[],{},set('seed-0',{reps:Infinity}),set('seed-0',{reps:1.5}),set('seed-0',{reps:true})]),session([set('seed-0')],{sessionMode:'untrusted'})]);
 assert.equal(r.current.totals.excludedRows,7);assert.equal(Object.values(r.current.reasonCounts).reduce((a,b)=>a+b,0),7);
});
test('Security: UMD loads without DOM, storage or network',()=>{
 const context=vm.createContext({});
 for(const f of ['muscle-stimulus-groups.js','muscle-stimulus-core.js'])vm.runInContext(fs.readFileSync(path.join(preview,'modules',f),'utf8'),context);
 assert.equal(context.MojaMuscleStimulus.MODEL_VERSION,1);
 assert.equal(context.MojaMuscleStimulus.createAnalyzer().ready,false);
});
test('V13 10,000 rows full aggregation and benchmark',async()=>{
 const a=await make(),ids=['seed-0','seed-3','seed-4','seed-9','seed-43','seed-6','seed-8','seed-84','seed-13','seed-45'];
 const history=Array.from({length:200},(_,i)=>session(Array.from({length:50},(_,j)=>set(ids[j%ids.length],{reps:6+j,at:String(j)})),{date:new Date(now-(i%28)*86400000).toISOString()}));
 const run=()=>analyze(a,history,{periodDays:28});run();
 const t=performance.now(),r=run(),elapsed=performance.now()-t;
 console.log('IMS benchmark: '+elapsed.toFixed(2)+' ms; 10000 rows; Node '+process.version+'; '+process.platform+'/'+process.arch);
 assert.equal(r.current.totals.dynamicRows,10000);assert.equal(r.current.totals.excludedRows,0);
 assert.equal(group(r,'chest').direct,2000);assert.ok(Number.isFinite(group(r,'chest').equivalents));
 assert.ok(elapsed<250,'IMS core benchmark exceeded 250 ms');
});

test('Security: null input and throwing or malformed day key fail closed',async()=>{
 assert.equal(core.createAnalyzer(null).ready,false);
 const a=await make();assert.equal(a.analyze(null).status,'invalid_input');
 for(const dayKey of [()=>{throw Error('invalid timezone')},()=>'<script>',()=>null]){
  const bad=await make({dayKey});
  const r=analyze(bad,[session([set('seed-0')])]);assert.equal(r.status,'invalid_day_key');assert.equal(r.current,null);
 }
});
test('Unit mismatch precedes weight validation without crediting invalid records',async()=>{
 const a=await make(),r=analyze(a,[session([timeSet('seed-0',30),timeSet('seed-0',30,{weight:-1}),set('seed-14',{weight:-1})])]);
 assert.deepEqual(r.current.reasonCounts,{measurement_mismatch:3});
 assert.equal(r.current.totals.excludedRows,3);assert.equal(r.current.totals.dynamicRows,0);assert.equal(r.current.totals.timedRows,0);
});

test('M12 exact unresolved outcomes; conditional flags and exclusions',async()=>{
 const a=await make(),ids=['seed-12','seed-23','seed-36','seed-100','cali-21'];
 const r=analyze(a,[session(ids.map(id=>set(id)))]);
 assert.deepEqual(r.current.reasonCounts,{needs_review:4,non_resistance:1});
 assert.equal(r.current.totals.excludedRows,5);assert.equal(r.status,'no_mapped_data');
 for(const id of ids)assert.equal(a.getPolicy(id).reviewStatus,'needs_review');
 const c=analyze(a,[session([set('seed-1'),timeSet('seed-99',30)])]);
 assert.equal(c.current.totals.conditionalRows,2);assert.equal(group(c,'chest').conditional,1);assert.equal(group(c,'forearms').conditional,1);
});
test('M07/M08 precedence and stabilizers never produce extra numeric credit',async()=>{
 const a=await make(),r=analyze(a,[session([set('seed-32'),set('seed-6'),set('seed-84')])]);
 assert.equal(group(r,'back').direct,1);assert.equal(group(r,'back').indirect,0);
 assert.equal(group(r,'elbow_flexors').direct,1);assert.equal(group(r,'elbow_flexors').indirect,1);
 assert.equal(group(r,'calves').direct,1);assert.equal(group(r,'core').equivalents,0);assert.equal(group(r,'forearms').equivalents,0);
});
test('A02/A03 comparison uses distinct windows and handles zero prior group',async()=>{
 const a=await make(),r=analyze(a,[session([set('seed-0'),set('seed-0'),set('seed-43')]),session([set('seed-0')],{date:new Date(now-8*86400000).toISOString()})]);
 const c=id=>r.comparison.find(x=>x.groupId===id);
 assert.equal(c('chest').equivalentDelta,1);assert.equal(c('chest').equivalentPercent,100);
 assert.equal(c('deltoid_lateral').equivalentDelta,1);assert.equal(c('deltoid_lateral').equivalentPercent,null);
});

test('M06 chest region and parent use a single reporting bucket',async()=>{
 const a=await make(),r=analyze(a,[session([set('seed-45'),set('seed-0')])]);
 assert.equal(groups.NODE_GROUPS.pec_clavicular,'chest');assert.equal(groups.NODE_GROUPS.pec_major,'chest');
 assert.equal(group(r,'chest').direct,1);assert.equal(group(r,'chest').indirect,1);assert.equal(group(r,'chest').equivalents,1.5);
 const dto={exerciseId:'seed-0',canonicalId:'seed-0',knowledgeVersion:1,measurement:{type:'reps'},profile:{...knowledge.profiles.find(p=>p.exerciseId==='seed-0'),primaryMuscleIds:['pec_major','pec_clavicular']}};
 assert.deepEqual(groups.project(dto).direct,['chest']);
});
