'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const drafts=require('../preview/assistant/trainer-drafts.js');
const safety=require('../preview/assistant/recommendation-safety.js');
const explanation=require('../preview/assistant/adaptive-explanation.js');
const exercise={id:'raise',equipment:'Maszyna',equipmentLabel:'Machine A'};
const target=sets=>({sets,reps:'12-20',rir:1});
const prior=(index,weight,reps,rir)=>({exerciseId:'raise',planId:'B',planSlotIndex:0,planSetIndex:index,setType:'W',weight,reps,rir,equipmentIdentity:safety.equipmentIdentity(exercise)});
const fixture=(count=3,history=[[73,12,2],[82,8,1]])=>{
 const t=target(count);
 const state={startedAt:new Date().toISOString(),activePlan:'A',activeSessionMode:'standard',exercises:[{...exercise}],plans:[{id:'A',exerciseIds:['raise'],targets:[t]}],sessions:[{date:new Date(Date.now()-86400000).toISOString(),sessionMode:'standard',sets:history.map((r,i)=>prior(i,...r))}],active:[]};
 const historyBefore=structuredClone(state.sessions);
 const ensure=(s=state,completed=[])=>drafts.ensure(s,'raise',0,t,completed).entry;
 drafts.initialize(state);
 return {state,ensure,historyBefore};
};
const values=e=>e.rows.map(r=>[r.weight,r.reps,r.rir]);
const card=e=>explanation.ipeView(e.advice,{applied:true,rows:e.rows});
const actual=(weight,reps,rir)=>({...prior(0,weight,reps,rir),planId:'A'});
function enabled(fn){const previous=globalThis.MojaExerciseWideProgression;globalThis.MojaExerciseWideProgression=true;try{return fn();}finally{globalThis.MojaExerciseWideProgression=previous;}}
test('2 to 3: editing or saving the actual result preserves untouched starting loads and the green card',()=>enabled(()=>{
 const {state,ensure,historyBefore}=fixture();
 assert.deepEqual(values(ensure()),[[73,12,null],[73,12,null],[73,12,null]]);
 for(const [field,value] of [['reps',12],['reps',15],['rir',1]]){
  assert.ok(drafts.change(state,'raise',0,0,field,value));
  const pending=ensure();
  assert.deepEqual(values(pending).slice(1),[[73,12,null],[73,12,null]]);
  assert.deepEqual(card(pending).items.map(i=>i.short),['73 kg × 12 · RIR 1','73 kg × 12 · RIR 1']);
 }
 const done=actual(73,15,1);
 drafts.capture(state,'raise',0,0,done);state.active=[done];
 const restored=JSON.parse(JSON.stringify(state));
 const after=ensure(restored,restored.active);
 assert.deepEqual(values(after),[[73,15,1],[73,12,null],[73,12,null]]);
 assert.equal(after.rows[0].edited,true);assert.equal(after.advice.suggestedWeight,null);
 assert.deepEqual(restored.sessions,historyBefore);assert.deepEqual(restored.active,[done]);
}));
test('3 to 2: manual weight edits remain local; no automatic higher load or change to history',()=>enabled(()=>{
 const {state,ensure,historyBefore}=fixture(2,[[73,8,5],[82,8,4],[73,12,1]]);
 assert.deepEqual(values(ensure()),[[73,12,null],[73,12,null]]);
 assert.ok(drafts.change(state,'raise',0,0,'weight',65));
 const after=ensure();
 assert.deepEqual(values(after),[[65,12,null],[73,12,null]]);
 assert.deepEqual(card(after).items.map(i=>i.short),['73 kg × 12 · RIR 1']);
 assert.deepEqual(state.sessions,historyBefore);
}));
test('a hard completed working set retains the safe starting reference and displays a caution',()=>enabled(()=>{
 const {state,ensure}=fixture();ensure();
 const done=actual(73,8,0);
 const after=ensure(state,[done]);
 assert.deepEqual(values(after),[[73,8,0],[73,12,null],[73,12,null]]);
 assert.equal(after.advice.equipmentBaselineStrained,true);
 assert.match(card(after).notice,/zmniejsz ciężar/);
 assert.equal(after.advice.suggestedWeight,null);
}));
test('flag, equipment, recovery, preferences and manual series count never resurrect the stable reference',()=>enabled(()=>{
 for(const apply of [
  s=>{s.activeExerciseNotes={raise:{flag:'pain'}};},
  s=>{s.exercises[0]={...exercise,equipmentLabel:'Machine B'};},
  s=>{s.activeSessionMode='recovery';},
  s=>{s.trainerSettings={weights:false};},
  s=>{drafts.append(s,'raise',0);}
 ]){
  const {state,ensure,historyBefore}=fixture();ensure();drafts.change(state,'raise',0,0,'reps',15);
  apply(state);
  const after=ensure();
  assert.equal(after.advice?.equipmentBaseline,undefined);
  assert.ok(after.rows.filter(r=>!r.edited).every(r=>r.weight===null));
  assert.deepEqual(state.sessions,historyBefore);
 }
}));
test('no in-range trustworthy baseline means no verified starting target after editing',()=>enabled(()=>{
 const {state,ensure}=fixture(3,[[73,8,1],[82,8,0]]);ensure();
 drafts.change(state,'raise',0,0,'reps',15);
 const after=ensure();
 assert.deepEqual(after.advice.equipmentBaseline,[]);
 assert.ok(card(after).items.every(i=>!i.verified));
 assert.equal(after.advice.suggestedWeight,null);
}));
