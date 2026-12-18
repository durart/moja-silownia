// Build the completed workout record; callers still own metrics and persistence.
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.MojaWorkoutSession=api;
})(globalThis,function(){
 'use strict';
 function completed({id,date,startedAt,elapsedAt,planName,sets,cardio,notes,mode,preWorkout,bodyWeightKg}){
  return {
   id,date,planName:planName||null,sets:[...sets],
   ...(cardio?{cardio:[...cardio]}:{}),
   exerciseNotes:{...(notes||{})},
   durationSeconds:startedAt?Math.floor((elapsedAt-Date.parse(startedAt))/1000):null,
   sessionMode:mode,
   preWorkout:preWorkout?{...preWorkout}:null,
   bodyWeightKg
  };
 }
 return Object.freeze({completed});
});
