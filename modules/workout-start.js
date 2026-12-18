// Initial workout state only. The caller owns validation, persistence and the UI.
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.MojaWorkoutStart=api;
})(globalThis,function(){
 'use strict';
 function planned(planId,startedAt,now){
  return {
   planRowCounts:{},planExtraExerciseIds:[],manualStarted:false,activePlan:planId,
   workoutSwaps:{},hiddenWorkoutSlots:[],startedAt:startedAt??now()
  };
 }
 function manual(now){
  return {
   manualStarted:true,manualExerciseIds:[],planExtraExerciseIds:[],
   startedAt:now(),restUntil:null
  };
 }
 function readiness(preWorkout,activeSessionMode){
  const patch={preWorkout,activeSessionMode};
  if(preWorkout.weight)patch.bodyWeight=preWorkout.weight;
  patch.pendingWorkout=null;
  return patch;
 }
 return Object.freeze({planned,manual,readiness});
});
