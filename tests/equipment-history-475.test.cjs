const {test}=require('node:test');
const assert=require('node:assert/strict');
const safety=require('../preview/assistant/recommendation-safety.js');
const trainer=require('../preview/assistant/trainer-preparation.js');
const ipe=require('../preview/assistant/intelligent-progression-history.js');
const explanation=require('../preview/assistant/adaptive-explanation.js');
const current={id:'raise',equipment:'Maszyna',equipmentLabel:'Maszyna A'};
const second={...current,equipmentLabel:'Maszyna B'};
const dumbbells={id:'raise',equipment:'Hantle'};
const ago=d=>new Date(Date.now()-86400000*d).toISOString();
const attempts=(d,exercise,tuples,notes={},planId='A',sessionMode='standard')=>({date:ago(d),sessionMode,exerciseNotes:notes,sets:tuples.map(([weight,reps,rir],planSetIndex)=>({exerciseId:'raise',planId,planSlotIndex:3,planSetIndex,weight,reps,rir,setType:'W',...(exercise?{equipmentIdentity:safety.equipmentIdentity(exercise)}:{})}))});
const two=[[73,12,1],[73,12,1]];
const legacy=attempts(2,null,[[73,8,5],[82,8,4],[73,12,1]]);
const prepare=(sessions,exercise=current,options={})=>trainer.prepare({sessions,exercise,target:{sets:2,reps:'12-20',rir:1},planId:'B',slotIndex:3,acrossPlans:true,...options});
test('3 to 2: complete same-equipment history becomes a reference, not a missing or heavier result',()=>{
 const old=attempts(20,null,two,{raise:{flag:'equipment'}},'B');
 const recovery=attempts(1,null,[[99,20,5],[99,20,5]],{},'B','recovery');
 const a=prepare([recovery,legacy,old],{id:'raise',equipment:'Maszyna'});
 assert.equal(a.advice.ipeBlock,'different_set_count');
 assert.deepEqual(a.advice.equipmentReference.at(-1),{weight:73,reps:12,rir:1});
 assert.deepEqual(a.rows.map(r=>[r.weight,r.reps]),[[73,12],[73,12]]);
 assert.match(explanation.ipeView(a.advice).notice,/73 kg × 12 \(RIR 1\)/);
 const view=explanation.ipeView(a.advice,{applied:true,rows:a.rows});
 assert.equal(view.heading,'Zacznij od sprawdzonego ciężaru');
 assert.deepEqual(view.items.map(item=>item.short),['73 kg × 12 · RIR 1','73 kg × 12 · RIR 1']);
 assert.deepEqual(explanation.ipeView(a.advice,{applied:true,rows:a.rows.map((r,i)=>i===0?{...r,edited:true}:r)}).items.map(x=>x.index),[1]);
 assert.equal(explanation.ipeView(a.advice,{applied:true,rows:a.rows.map(r=>({...r,weight:null}))}).items.every(x=>!x.verified),true);
 assert.equal(explanation.ipeView(a.advice,{applied:true,rows:a.rows,block:'flag'}).items.length,0);
 assert.equal(a.advice.suggestedWeight,null);
 assert.equal(safety.recentFlaggedSession([legacy,old],'raise'),null);
});
test('returns to exact equipment from another plan; skips newer dumbbells, other same-type machine and recovery',()=>{
 const a=prepare([attempts(1,dumbbells,[[20,12,1],[20,12,1]]),attempts(2,second,[[95,12,1],[95,12,1]]),attempts(3,current,two,{},'A','recovery'),attempts(4,current,two)]);
 assert.deepEqual(a.rows.map(r=>r.weight),[73,73]);assert.equal(a.advice.lastTopWeight,73);
});
test('no prior session on a new labelled machine: no carry-over from untagged records or another machine',()=>{
 const a=prepare([legacy,attempts(4,current,two)],{...second,equipmentChangedAt:ago(1)});
 assert.deepEqual(a.rows.map(r=>r.weight),[null,null]);assert.equal(a.advice.ipeBlock,'equipment_review');
});
test('mixed equipment attempt is never passed off as valid shorter evidence',()=>{
 const mix=attempts(1,current,two);mix.sets[1].equipmentIdentity=safety.equipmentIdentity(second);
 assert.equal(safety.equipmentHistory([mix],current)[0].sets.length,0);
});
test('same machine identity survives changing the increment; active and recent pain gates stay in place',()=>{
 assert.equal(safety.equipmentIdentity(current),safety.equipmentIdentity({...current,equipmentStepKg:5}));
 const good=attempts(1,current,two);
 for(const a of [prepare([good],current,{activeFlag:'equipment'}),prepare([good,attempts(2,current,two,{raise:{flag:'pain'}})])]){
  assert.equal(a.advice.ipeBlock,'flag');assert.deepEqual(a.rows.map(r=>r.weight),[null,null]);
 }
});

test('different counts without an in-range sample give a concrete target but no invented load',()=>{
 const a=prepare([attempts(2,current,[[73,8,1],[82,8,0],[73,11,0]])]);
 const view=explanation.ipeView(a.advice,{applied:true,rows:a.rows});
 assert.equal(a.advice.ipeBlock,'different_set_count');
 assert.equal(view.items.length,2);
 assert.ok(view.items.every(x=>!x.verified&&x.short.includes('Dobierz ciężar · 12–20 powt.')&&!x.short.includes('kg')));
});
