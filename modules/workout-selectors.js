// Pure workout selectors. No DOM, localStorage or mutation of workout state.
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.MojaWorkoutSelectors=api;
})(globalThis,function(){
 'use strict';
 function selectLastSets(sessions,exerciseId){
  for(const session of Array.isArray(sessions)?sessions:[]){
   const rows=(Array.isArray(session?.sets)?session.sets:[]).filter(row=>row?.exerciseId===exerciseId);
   if(rows.length)return rows;
  }
  return [];
 }
 function normalizeExtraExerciseIds(raw,exercises){
  if(!Array.isArray(raw))return [];
  const valid=new Set((Array.isArray(exercises)?exercises:[]).filter(Boolean).map(exercise=>exercise.id));
  return [...new Set(raw.filter(id=>typeof id==='string'&&valid.has(id)))];
 }
 function selectEffectivePlanExerciseIds(plan,hiddenWorkoutSlots,workoutSwaps){
  return Array.isArray(plan?.exerciseIds)?plan.exerciseIds.map((id,i)=>(hiddenWorkoutSlots||[]).includes(i)?null:(workoutSwaps?.[i]||id)):[];
 }
 function selectPlanExtraStatus(id,plan,exercises,effectiveIds,extraIds){
  if(!plan)return 'no-plan';
  if(!(Array.isArray(exercises)?exercises:[]).some(exercise=>exercise?.id===id))return 'missing-exercise';
  if((Array.isArray(effectiveIds)?effectiveIds:[]).includes(id))return 'in-plan';
  if((Array.isArray(extraIds)?extraIds:[]).includes(id))return 'already-added';
  return 'ok';
 }
 // Keep holes, insertion order on collisions, and the original row objects.
 // Legacy index repairs are returned separately so this selector cannot write state.
 function indexSetRows(active,exerciseId,indexKey,context){
  const rows=[],repairs=new Map();
  for(const item of active){
   if(item.exerciseId!==exerciseId)continue;
   const pending=repairs.get(item);
   const savedIndex=pending?.[indexKey]??item[indexKey];
   const patch={};
   if(context){
    const savedSlot=pending?.planSlotIndex??item.planSlotIndex;
    const slot=Number.isInteger(savedSlot)?savedSlot:context.firstSlot;
    const planId=pending?.planId??item.planId;
    if(slot!==context.slotIndex||(planId!=null&&planId!==context.planId))continue;
    if(!Number.isInteger(savedSlot)){patch.planSlotIndex=slot;patch.planId=context.planId;}
   }
   let index=Number.isInteger(savedIndex)?savedIndex:0;
   while(rows[index])index++;
   if(!Number.isInteger(savedIndex))patch[indexKey]=index;
   if(Object.keys(patch).length)repairs.set(item,{...pending,...patch});
   rows[index]=item;
  }
  return {rows,repairs:[...repairs]};
 }
 function selectPlanSetRows(active,exerciseId,slotIndex,planId,slots){
  if(!Number.isInteger(slotIndex))return {rows:active.filter(item=>item.exerciseId===exerciseId),repairs:[]};
  const firstSlot=slots.indexOf(exerciseId);
  if(firstSlot<0||slots[slotIndex]!==exerciseId)return {rows:[],repairs:[]};
  return indexSetRows(active,exerciseId,'planSetIndex',{slotIndex,planId,firstSlot});
 }
 function selectManualSetRows(active,exerciseId){
  return indexSetRows(active,exerciseId,'manualSetIndex');
 }
 return Object.freeze({selectLastSets,normalizeExtraExerciseIds,selectEffectivePlanExerciseIds,selectPlanExtraStatus,selectPlanSetRows,selectManualSetRows});
});
