'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const safety=require('../preview/assistant/recommendation-safety.js');
const trainer=require('../preview/assistant/trainer-preparation.js');
const drafts=require('../preview/assistant/trainer-drafts.js');
const id='pull',blank={id,equipment:'Wyciąg'},named={...blank,equipmentLabel:'Maszyna przy lustrach'};
const other={...blank,equipmentLabel:'Inny opis'};
const ago=n=>new Date(Date.now()-n*86400000).toISOString();
const tagged=label=>JSON.stringify(['machine_stack',label,null,null]);
const rows=(identity,weight=52)=>[0,1,2].map(planSetIndex=>({exerciseId:id,planId:'A',planSlotIndex:0,planSetIndex,setType:'W',weight,reps:12,rir:2,equipmentIdentity:identity}));
const session=(d,sets,notes={},mode='standard')=>({id:'s'+d,date:ago(d),sessionMode:mode,sets,exerciseNotes:notes});
const target={sets:3,reps:'12-20',rir:1};
const prepare=(sessions,exercise=blank,extra={})=>trainer.prepare({sessions,exercise,target,planId:'A',slotIndex:0,acrossPlans:true,...extra});
test('add, rename, delete description: tagged and legacy history, draft and advice are invariant',()=>{
 const history=[session(1,[...rows(tagged('')).slice(0,2),rows(tagged('maszyna przy lustrach'))[2]])];
 const initial=prepare(history);
 const before=structuredClone(history);
 for(const ex of [named,other,{...blank,equipmentLabel:'',equipmentChangedAt:ago(1)}]){
  assert.equal(safety.equipmentIdentity(ex),safety.equipmentIdentity(blank));
  assert.equal(safety.equipmentContext(ex),safety.equipmentContext(blank));
  assert.deepEqual(prepare(history,ex),initial);
 }
 assert.deepEqual(history,before);
 const legacyCtx=JSON.stringify(JSON.parse(safety.equipmentContext(blank)).concat(['Maszyna przy lustrach']));
 assert.equal(safety.sameEquipmentContext(legacyCtx,safety.equipmentContext(blank)),true);
 assert.equal(safety.sameEquipmentContext(legacyCtx,safety.equipmentContext({...blank,equipmentStepKg:5})),false);
});
test('manual flag is a boundary: no carry-over from old or flagged session; next clean session establishes new reference',()=>{
 const original=session(3,rows(tagged('stara'),90));
 const marked=session(2,rows(tagged('inna'),55),{[id]:{flag:'equipment'}});
 const latest=session(1,rows(tagged('nowa'),40));
 const a=prepare([marked,original],other);
 assert.equal(a.advice.ipeBlock,'flag');assert.ok(a.rows.every(r=>r.weight===null));
 const b=prepare([latest,marked,original],named);
 assert.notEqual(b.advice.ipeBlock,'flag');assert.ok(b.rows.every(r=>r.weight===40));
 const view=safety.equipmentHistory([latest,marked,original],named);
 assert.deepEqual(view.map(s=>s.sets.length),[3,0,0]);
});
test('a change marked during recovery still separates old records',()=>{
 const marked=session(1,rows(tagged('nowa'),30),{[id]:{flag:'equipment'}},'recovery');
 const a=safety.equipmentHistory([marked,session(2,rows(tagged('stara'),90))],named);
 assert.deepEqual(a.map(s=>s.sets.length),[0,0]);
});
test('confirmed historical review from 4.7.16 remains honored without mutating original data',()=>{
 const flagged=session(1,[...rows(tagged('')).slice(0,2),rows(tagged('maszyna przy lustrach'))[2]],{[id]:{text:'',flag:'equipment'}});
 const candidate={sessionId:flagged.id,date:flagged.date,identities:[tagged(''),tagged('maszyna przy lustrach')].sort(),canonical:tagged('maszyna przy lustrach')};
 const ex={...named,equipmentCorrections:[candidate]};const before=structuredClone(flagged);
 assert.equal(safety.reviewNote(flagged,ex).flag,'none');
 assert.equal(safety.equipmentHistory([flagged],ex)[0].sets.length,3);
 assert.deepEqual(flagged,before);
 assert.equal(safety.reviewNote(flagged,{...ex,equipmentCorrections:[{...candidate,date:ago(2)}]}).flag,'equipment');
});
test('changing actual type or resistance still invalidates incompatible rows; pain and technique remain safety guards',()=>{
 const s=session(1,rows(tagged('opis')));
 assert.equal(safety.sameEquipment(s.sets[0],{...named,equipment:'Hantle'}),false);
 for(const flag of ['pain','technique','equipment'])assert.equal(prepare([s],named,{activeFlag:flag}).advice.ipeBlock,'flag');
});
