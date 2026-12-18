'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const test=require('node:test');
const start=require('../preview/modules/workout-start.js');

test('plan start reuses the active timestamp and prepares only plan fields',()=>{
 const stamp='2026-12-18T15:00:00.000Z';
 const result=start.planned('p',stamp,()=>assert.fail('existing start must not read the clock'));
 assert.deepEqual(result,{planRowCounts:{},planExtraExerciseIds:[],manualStarted:false,activePlan:'p',workoutSwaps:{},hiddenWorkoutSlots:[],startedAt:stamp});
 assert.equal(start.planned('p',null,()=>stamp).startedAt,stamp);
 result.planExtraExerciseIds.push('only-this-start');
 assert.deepEqual(start.planned('p',stamp,()=>stamp).planExtraExerciseIds,[]);
});
test('manual start gets a new timestamp and clears the old rest timer without clearing history',()=>{
 const stamp='2026-12-18T15:05:00.000Z';
 const state={active:[{exerciseId:'press'}],sessions:[{id:'prev'}],restUntil:3,manualExerciseIds:['old']};
 const patch=start.manual(()=>stamp);
 assert.deepEqual(patch,{manualStarted:true,manualExerciseIds:[],planExtraExerciseIds:[],startedAt:stamp,restUntil:null});
 const next={...state,...patch};
 assert.equal(next.active,state.active);
 assert.equal(next.sessions,state.sessions);
 assert.equal(state.restUntil,3);
});
test('readiness keeps explicit session mode and only updates weight when supplied',()=>{
 const noWeight=Object.freeze({battery:75,weight:null});
 assert.deepEqual(start.readiness(noWeight,'standard'),{preWorkout:noWeight,activeSessionMode:'standard',pendingWorkout:null});
 const data=Object.freeze({weight:97.5,sleepHours:7});
 assert.deepEqual(start.readiness(data,'recovery'),{preWorkout:data,activeSessionMode:'recovery',bodyWeight:97.5,pendingWorkout:null});
});
test('both surfaces load and cache the same start module',()=>{
 const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
 const url='./modules/workout-start.js?v=1';
 for(const prefix of ['', 'preview/']){
  assert.ok(read(prefix+'index.html').includes('<script src="'+url+'"></script>'));
  assert.ok(read(prefix+'sw.js').includes("'"+url+"'"));
 }
 assert.equal(read('modules/workout-start.js'),read('preview/modules/workout-start.js'));
});
