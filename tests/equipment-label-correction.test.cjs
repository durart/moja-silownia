'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const safety=require('../preview/assistant/recommendation-safety.js');
const trainer=require('../preview/assistant/trainer-preparation.js');
const id='pull',blank={id,equipment:'Wyciąg'},named={...blank,equipmentLabel:'Maszyna przy lustrach'};
const other={...blank,equipmentLabel:'Inna maszyna'};
const ago=n=>new Date(Date.now()-n*86400000).toISOString();
const rows=(equipment,weight=52)=>[0,1,2].map(planSetIndex=>({exerciseId:id,planId:'A',planSlotIndex:0,planSetIndex,setType:'W',weight,reps:12,rir:2,equipmentIdentity:safety.equipmentIdentity(equipment)}));
const session=(d,sets,notes={})=>({id:'s'+d,date:ago(d),sessionMode:'standard',sets,exerciseNotes:notes});
test('explicit first label and repeated rename keep canonical physical identity and context',()=>{
 const old=rows(blank);
 const next=safety.renameEquipment(blank,named,[session(1,old)]);
 assert.ok(next);assert.equal(safety.equipmentIdentity(next),safety.equipmentIdentity(blank));assert.equal(safety.equipmentContext(next),safety.equipmentContext(blank));
 assert.ok(old.every(r=>safety.sameEquipment(r,next)));
 const second=safety.renameEquipment(next,{...next,equipmentLabel:'Wyciąg przy oknie'},[]);
 assert.ok(second);assert.equal(safety.equipmentIdentity(second),safety.equipmentIdentity(blank));
 assert.equal(safety.equipmentIdentity({...second,equipmentLabel:'Maszyna przy lustrach'}),safety.equipmentIdentity(blank),'returning to known alias preserves identity');
 assert.notEqual(safety.equipmentIdentity({...second,equipmentLabel:'Inna maszyna'}),safety.equipmentIdentity(blank));
 assert.deepEqual(old,rows(blank));
});
test('do not merge two known machines or different equipment kinds by label',()=>{
 assert.equal(safety.renameEquipment(blank,named,[session(1,rows(named))]),null);
 assert.equal(safety.renameEquipment(blank,{...named,equipmentType:'cable_micro'},[]),null);
 const renamed=safety.renameEquipment(blank,named,[]);
 assert.equal(safety.renameEquipment({...renamed,equipmentLabel:'Inna maszyna'},{...renamed,equipmentLabel:'Maszyna przy lustrach'},[]),null);
});
test('explicit review of a mixed-label record only corrects that session, not data, other sessions or older legacy history',()=>{
 const flagged=session(1,[...rows(blank).slice(0,2),rows(named)[2]],{[id]:{text:'',flag:'equipment'}});
 const otherMixed=session(2,[...rows(blank).slice(0,2),rows(named)[2]],{});
 const older=session(3,rows(blank).map(({equipmentIdentity,...r})=>r));
 const exercise={...named,equipmentChangedAt:ago(1)};
 const history=[flagged,otherMixed,older],before=structuredClone(history);
 const candidate=safety.correctionCandidate(flagged,exercise);assert.ok(candidate);
 const corrected={...exercise,equipmentCorrections:[{...candidate,confirmedAt:new Date().toISOString()}]};
 assert.equal(safety.reviewNote(flagged,corrected).flag,'none');
 assert.equal(safety.reviewNote(flagged,corrected).equipmentCorrected,true);
 assert.equal(safety.resolveEquipmentNotes(history,[corrected])[0].exerciseNotes[id].flag,'none');
 const view=safety.equipmentHistory(history,corrected);
 assert.equal(view[0].sets.length,3);assert.ok(view[0].sets.every(r=>r.equipmentIdentity===candidate.canonical));
 assert.equal(view[1].sets.length,0);assert.equal(view[2].sets.length,0);
 assert.equal(safety.recentFlaggedSession(view,id),null);assert.deepEqual(history,before);
 const result=trainer.prepare({sessions:history,exercise:corrected,target:{sets:3,reps:'12-20',rir:1},planId:'A',slotIndex:0,acrossPlans:true});
 assert.notEqual(result.advice.ipeBlock,'flag');assert.ok(result.rows.every(r=>r.weight===52));
 const switched={...corrected,equipmentLabel:'Inna maszyna'};
 assert.equal(safety.reviewNote(flagged,switched).flag,'none','review stays recorded');
 assert.equal(safety.equipmentHistory(history,switched)[0].sets.length,0,'review does not match a different machine');
});
test('no historical correction without exact flagged same-kind mixed labels; pain and single equipment flags preserved',()=>{
 for(const bad of [
  session(1,rows(named),{[id]:{flag:'equipment'}}),
  session(1,[rows(blank)[0],rows({...named,equipmentType:'cable_micro'})[1]],{[id]:{flag:'equipment'}}),
  session(1,[rows(blank)[0],rows(named)[1]],{[id]:{flag:'pain'}})
 ])assert.equal(safety.correctionCandidate(bad,named),null);
 const s=session(1,[rows(blank)[0],rows(named)[1]],{[id]:{flag:'equipment'}}),c=safety.correctionCandidate(s,named);
 assert.equal(safety.reviewNote(s,{...named,equipmentCorrections:[{...c,date:ago(2)}]}).flag,'equipment');
 assert.equal(safety.reviewNote(s,{...named,equipmentCorrections:[c,c]}).flag,'equipment');
});
