'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),preview=process.env.ATV_SURFACE==='production'?root:path.join(root,'preview');
const knowledge=require(path.join(preview,'modules/exercise-knowledge-data.js')),knowledgeCore=require(path.join(preview,'modules/exercise-knowledge-core.js'));
const groups=require(path.join(preview,'modules/muscle-stimulus-groups.js')),ims=require(path.join(preview,'modules/muscle-stimulus-core.js'));
const observation=require(path.join(preview,'modules/set-observation.js')),timed=require(path.join(preview,'modules/timed-exercise-core.js')),cardio=require(path.join(preview,'modules/cardio-catalog.js'));
const evidence=require(path.join(preview,'assistant/adaptive-evidence.js')),trends=require(path.join(preview,'assistant/adaptive-trends.js'));
const atv=require(path.join(preview,'modules/adaptive-volume-core.js')),DAY=86400000,now=Date.parse('2026-11-28T12:00:00Z');
const dayKey=ms=>new Date(ms).toISOString().slice(0,10);
const html=fs.readFileSync(path.join(preview,'index.html'),'utf8'),start=html.indexOf('const seeds=['),end=html.indexOf('].map((v,i)=>',start);
const seeds=[...html.slice(start,end+1).matchAll(/\[\s*(['"])(.*?)\1\s*,\s*(['"])(.*?)\3\s*,\s*(['"])(.*?)\5\s*\]/g)].map((m,i)=>({id:'seed-'+i,name:m[2],group:m[4],equipment:m[6]}));
const cal=fs.readFileSync(path.join(preview,'calisthenics-library.js'),'utf8'),catalog=[...seeds,...JSON.parse(cal.slice(cal.indexOf('['),cal.lastIndexOf(']')+1)),...cardio.exercises];
const init=(async()=>{
 const {canonicalExerciseId}=await import(require('node:url').pathToFileURL(path.join(preview,'modules/exercise-identity.mjs')).href);
 const resolver=knowledgeCore.createResolver({bundle:knowledge,catalog,canonicalExerciseId,measurementType:timed.measurementType,isCardio:cardio.isCardio});
 const imsAnalyzer=ims.createAnalyzer({catalog,taxonomy:knowledge.taxonomy,resolver,observation,timed,dayKey});
 assert.equal(imsAnalyzer.ready,true);
 return {imsAnalyzer,evidence,trends,observation,groupIds:Object.keys(groups.GROUPS),dayKey};
})();
const make=async(overrides={})=>atv.createAdvisor({...await init,...overrides});
const row=(exerciseId='seed-0',n=0,extra={})=>({exerciseId,weight:50,reps:10,rir:2,setType:'W',manualSetIndex:n,...extra});
const session=(ago,sets=Array.from({length:3},(_,n)=>row('seed-0',n)),extra={})=>({date:new Date(now-ago*DAY).toISOString(),sets,...extra});
const history=()=>[1,4,8,11,15,18,22,25].map(d=>session(d));
const input=(sessions=history(),extra={})=>({sessions,exercises:catalog,nowMs:now,groupId:'chest',priority:true,readiness:'clear',...extra});
const change=(f)=>{const h=history();f(h);return h;};
const check=async(sessions,extra,action,reason,delta=null)=>{const a=await make();const r=a.evaluate(input(sessions,extra));assert.equal(r.action,action,JSON.stringify(r));assert.equal(r.reason,reason);assert.equal(r.deltaSets,delta);return r;};
test('A08/A34/A36/A37 actual IMS, plateau, immutable deterministic +1',async()=>{
 const a=await make(),i=input(),raw=JSON.stringify(i);
 const r=a.evaluate(i);assert.equal(r.action,'consider_increase',JSON.stringify(r));assert.equal(r.deltaSets,1);
 assert.deepEqual(r.dose,{current:6,previous:6,weeklyAverage:6,baseline:6,direct:6,indirect:0,days:2});
 assert.equal(r.signals[0].observations,6);assert.equal(r.signals[0].trend,'stagnation');
 assert.deepEqual(a.evaluate(i),r);assert.equal(JSON.stringify(i),raw);assert.ok(Object.isFrozen(r)&&Object.isFrozen(r.dose)&&Object.isFrozen(r.signals[0]));
});
const cases=[
 ['A01 empty',()=>[],{},'insufficient_data','no_direct_exposure'],
 ['A02 only timed',()=>[session(1,[row('seed-14',0,{weight:0,measurementType:'duration',durationSeconds:40})])],{groupId:'core'},'insufficient_data','no_direct_exposure'],
 ['A04 readiness unknown',history,{readiness:'unknown'},'review','readiness_unknown'],
 ['A05 pain',history,{readiness:'pain'},'review','pain'],
 ['A06 fatigue only',history,{readiness:'fatigued'},'review','fatigue'],
 ['A09 not priority',history,{priority:false},'maintain','not_priority',0],
 ['A10 missing RIR',()=>change(h=>h[0].sets[0].rir=null),{},'review','rir_incomplete'],
 ['A11 invalid RIR',()=>change(h=>h[0].sets[0].rir=8),{},'review','rir_incomplete'],
 ['A12 far effort',()=>change(h=>h.slice(0,2).forEach(s=>s.sets.forEach(r=>r.rir=5))),{},'review','effort_context'],
 ['A13 frequency',()=>history().slice(1),{},'insufficient_data','history_coverage'],
 ['A14 short history',()=>history().slice(0,6),{},'insufficient_data','history_coverage'],
 ['A15 volume change',()=>change(h=>h[0].sets.push(row('seed-0',3))),{},'review','volume_changed'],
 ['A16 composition change',()=>change(h=>h[0].sets[0]=row('seed-1',0)),{},'review','composition_changed'],
 ['A17 cap',()=>history().map(s=>({...s,sets:Array.from({length:10},(_,i)=>row('seed-0',i))})),{},'review','dose_guard'],
 ['A18 low volume',()=>history().map(s=>({...s,sets:[row()]})),{},'review','dose_guard'],
 ['A19 recovery',()=>change(h=>h[6].sessionMode='recovery'),{},'review','recovery_history'],
 ['A20 unknown',()=>change(h=>h[0].sets.push(row('custom-1'))),{},'review','data_quality'],
 ['A20 unreliable',()=>change(h=>h[0].sets[0].unreliable=true),{},'review','data_quality'],
 ['A21 future',()=>[...history(),session(-1)],{},'review','data_quality'],
 ['A21 invalid date',()=>[...history(),session(2,undefined,{date:'bad'})],{},'review','data_quality'],
 ['A22 duplicate',()=>change(h=>h[0].sets.push({...h[0].sets[0]})),{},'review','data_quality'],
 ['A23 fallback',history,{exercises:catalog.filter(e=>e.id!=='seed-0')},'review','data_quality'],
 ['A24 alias',()=>history().map(s=>({...s,sets:[...s.sets,row('seed-13',3,{weight:0}),row('cali-02',4,{weight:0})]})),{},'review','alias_context'],
 ['A25 changed weight',()=>change(h=>h[2].sets.forEach(r=>r.weight=55)),{},'insufficient_data','anchor_history'],
 ['A26 changed slot',()=>change(h=>h[2].sets.forEach(r=>{r.planId='new';r.planSlotIndex=0;})),{},'review','anchor_context'],
 ['A27 few comparable',()=>change(h=>h[3].sets.forEach(r=>r.weight=55)),{},'insufficient_data','anchor_history'],
 ['A28 same local date',()=>change(h=>h[1].date=new Date(now-DAY-3600000).toISOString()),{},'insufficient_data','history_coverage'],
 ['A29 pain flag',()=>change(h=>h[1].exerciseNotes={'seed-0':{flag:'pain'}}),{},'review','adverse_notes'],
 ['A07 improving',()=>change(h=>h[0].sets.forEach(r=>r.reps=12)),{},'maintain','progress_or_stable',0],
 ['A07 stable',()=>change(h=>h[2].sets.forEach(r=>r.reps=9)),{},'maintain','progress_or_stable',0],
 ['A30 decline',()=>change(h=>{h[0].sets.forEach(r=>r.reps=7);h[1].sets.forEach(r=>r.reps=8);}),{},'review','performance_caution'],
 ['A31 fatigued decline',()=>change(h=>{h[0].sets.forEach(r=>r.reps=7);h[1].sets.forEach(r=>r.reps=8);}),{readiness:'fatigued'},'consider_reduce','fatigue_and_decline',-1],
 ['A32 lower bound',()=>history().map((s,i)=>({...s,sets:[row('seed-0',0,{reps:i===0?7:i===1?8:10})]})),{readiness:'fatigued'},'review','fatigue'],
 ['A33 bodyweight',()=>history().map(s=>({...s,sets:[row('seed-13',0,{weight:0}),row('seed-13',1,{weight:0}),row('seed-13',2,{weight:0})]})),{},'insufficient_data','no_comparable_anchor'],
 ['A38 legacy class cannot increase',()=>change(h=>delete h[0].sets[0].setType),{},'review','anchor_quality']
];
for(const [name,fixture,extra,action,reason,delta] of cases)test(name,()=>check(fixture(),extra,action,reason,delta??null));
test('A03/A35/A38 invalid inputs and dependencies fail closed',async()=>{
 const a=await make();for(const extra of [{groupId:'__proto__'},{groupId:'constructor'},{nowMs:Infinity},{readiness:'yes'},{priority:'true'},{sessions:null}])assert.equal(a.evaluate(input(history(),extra)).reason,'invalid_input');
 assert.equal(atv.createAdvisor().evaluate(input()).reason,'unavailable');
 const bad=await make({imsAnalyzer:{ready:true,analyze:()=>{throw Error('bad');},getPolicy:()=>null}});assert.equal(bad.evaluate(input()).reason,'calculation_unavailable');
});
test('A39 source does not write storage, network, DOM or clock',()=>{
 const source=fs.readFileSync(path.join(preview,'modules/adaptive-volume-core.js'),'utf8');
 assert.doesNotMatch(source,/localStorage|sessionStorage|fetch\(|XMLHttpRequest|document\.|Date\.now\(|innerHTML|eval\(/);
});
test('10k rows, bounded performance, deterministic no mutation',async()=>{
 const a=await make(),sets=Array.from({length:1250},(_,i)=>row('seed-0',i));
 const i=input(history().map(s=>({...s,sets})));const before=JSON.stringify(i);
 const start=performance.now(),r=a.evaluate(i),elapsed=performance.now()-start;
 console.log('ATV benchmark: '+elapsed.toFixed(2)+' ms; 10000 rows; Node '+process.version+'; '+process.platform+'/'+process.arch);
 assert.ok(elapsed<500,'500ms budget');assert.equal(r.deltaSets,null);assert.equal(JSON.stringify(i),before);
});

test('A33 assisted load is not an anchor',()=>check(history().map(s=>({...s,sets:[row('seed-28',0),row('seed-28',1),row('seed-28',2)]})),{groupId:'back'},'insufficient_data','no_comparable_anchor'));
test('A25 equal weekly dose but changed working-set count is not comparable',()=>check(change(h=>{h[0].sets.pop();h[1].sets.push(row('seed-0',3));}),{},'review','anchor_context'));
test('A41 frequent RIR zero never increases dose despite stable performance',()=>check(change(h=>h.forEach(s=>s.sets.forEach(r=>{r.rir=0;r.reps=12;}))),{},'review','frequent_zero_rir'));
test('A41 one RIR zero is valid, not missing, and does not by itself block advice',()=>check(change(h=>{h[0].sets[0].rir=0;h[0].sets[0].reps=12;}),{},'consider_increase','stable_plateau',1));
test('A28 same-day samples blocked even with adequate monthly and weekly volume',()=>{
 const h=[1,2,4,8,9,11,15,16,18,22,23,25].map(d=>session(d,[row('seed-0',0),row('seed-0',1)]));
 h[4].date=new Date(now-8*DAY-3600000).toISOString();
 return check(h,{},'insufficient_data','anchor_history');
});

if(process.env.ATV_SURFACE!=='production'||require('./release-expectations.json').surfaces.production.version==='4.6.0'){
 test('A42 known disjoint invalid row does not block chest volume analysis',async()=>{const deps=await init;const id=catalog.find(e=>{const p=deps.imsAnalyzer.getPolicy(e.id);return p?.lane==='dynamic'&&p.reviewStatus==='anatomy_inference'&&p.direct.includes('quadriceps')&&!p.direct.includes('chest')&&!p.indirect.includes('chest')&&!p.suppressed.includes('chest')&&!p.qualitative.some(n=>groups.NODE_GROUPS[n]==='chest');})?.id;assert.ok(id);const h=change(h=>h[0].sets.push(row(id,9,{weight:-1})));const r=await check(h,{},'consider_increase','stable_plateau',1);assert.equal(r.dose.current,6);assert.equal(r.qualityScope,'known_disjoint_rows');});
 test('A43 marked test excluded from dose without deleting history',async()=>{const h=history();h.push(session(2,[row('custom-1')],{id:'test',analysisExcluded:true}));const raw=JSON.stringify(h);await check(h,{},'consider_increase','stable_plateau',1);assert.equal(JSON.stringify(h),raw);});
 test('A44 excluded adverse note remains a safety blocker',()=>check([...history(),session(2,[row()],{id:'test',analysisExcluded:true,exerciseNotes:{'seed-0':{flag:'pain'}}})],{},'review','adverse_notes'));
 test('A45 excluded recovery remains a safety blocker',()=>check([...history(),session(2,[row()],{id:'test',analysisExcluded:true,sessionMode:'recovery'})],{},'review','recovery_history'));
 test('A46 marked future date remains a safety blocker',()=>check([...history(),session(-1,[row()],{id:'test',analysisExcluded:true})],{},'review','data_quality'));
 test('A47 duplicate marked identity not silently excluded',()=>{const s=session(2,[row('custom-1')],{id:'test',analysisExcluded:true});return check([...history(),s,{...s}],{},'review','data_quality');});
}

if(process.env.ATV_SURFACE!=='production'||require('./release-expectations.json').surfaces.production.version==='4.6.0')test('A48 marked malformed session mode remains a safety blocker',()=>check([...history(),session(2,[row()],{id:'test',analysisExcluded:true,sessionMode:'invalid'})],{},'review','data_quality'));
