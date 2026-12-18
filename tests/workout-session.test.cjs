'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const fs=require('node:fs');
const path=require('node:path');
const session=require('../preview/modules/workout-session.js');
test('completed record preserves ordered sets, planned details, cardio and rounded duration',()=>{
 const sets=Object.freeze([{exerciseId:'b',planSlotIndex:1},{exerciseId:'m'}]);
 const cardio=Object.freeze([{exerciseId:'bike',durationSeconds:30}]);
 const notes=Object.freeze({b:'uchwyt 1'}),preWorkout=Object.freeze({weight:97.8});
 const date='2026-12-18T16:02:36.950Z',id=Date.parse(date);
 const r=session.completed({id,date,startedAt:'2026-12-18T16:00:00.000Z',elapsedAt:id,planName:'B',sets,cardio,notes,mode:'recovery',preWorkout,bodyWeightKg:97.8});
 assert.deepEqual(r,{id,date,planName:'B',sets,cardio,exerciseNotes:notes,durationSeconds:156,sessionMode:'recovery',preWorkout,bodyWeightKg:97.8});
 for(const [a,b] of [[r.sets,sets],[r.cardio,cardio],[r.preWorkout,preWorkout],[r.exerciseNotes,notes]])assert.notEqual(a,b);
});
test('manual records without readiness or a start use the legacy nulls and no cardio key',()=>{
 const r=session.completed({id:7,date:'date',planName:'',sets:[{reps:12}],mode:'standard',bodyWeightKg:100});
 assert.equal(r.planName,null);assert.equal(r.durationSeconds,null);assert.equal(r.preWorkout,null);
 assert.equal(Object.hasOwn(r,'cardio'),false);assert.deepEqual(r.exerciseNotes,{});
});
test('each surface using workout session loads the module before starting and caches it',()=>{
 const base=path.join(__dirname,'..'),url='./modules/workout-session.js?v=1';
 for(const prefix of ['', 'preview/']){
  const html=fs.readFileSync(path.join(base,prefix,'index.html'),'utf8');
  if(!prefix&&!html.includes(url))continue;
  const sw=fs.readFileSync(path.join(base,prefix,'sw.js'),'utf8');
  assert.ok(html.indexOf('<script src="'+url+'"></script>')>=0);
  assert.ok(html.indexOf(url)<html.indexOf('function finishWorkout()'));
  assert.ok(sw.includes("'"+url+"'"));
 }
});
