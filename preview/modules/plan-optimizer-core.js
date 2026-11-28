// Planned weekly exposure and structural review; never a prescription or a plan mutation.
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.MojaPlanOptimizer=api;
})(globalThis,function(){
 'use strict';
 const VERSION=1,MAX_PLANS=200,MAX_SLOTS=60,MAX_SETS=30;
 const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 const own=(v,k)=>object(v)&&Object.hasOwn(v,k);
 const get=(v,k)=>own(v,k)?v[k]:undefined;
 const integer=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
 const array=v=>Array.isArray(v)&&Object.keys(v).length===v.length&&Array.from({length:v.length},(_,i)=>Object.hasOwn(v,i)).every(Boolean);
 const freeze=v=>{if(v!==null&&typeof v==='object'){for(const child of Object.values(v))freeze(child);Object.freeze(v);}return v;};
 const fail=reason=>freeze({version:VERSION,status:'unavailable',reason,groups:[],days:[],findings:[],totals:null});
 const knownId=id=>typeof id==='string'&&id.length<=40&&/^(?:seed-\d{1,3}|cali-\d{2}|cardio-[a-z0-9-]+)$/.test(id);
 const groupsExpected=['chest','back','deltoid_anterior','deltoid_lateral','deltoid_posterior','elbow_flexors','triceps','forearms','core','quadriceps','hamstrings','glutes','calves','hip_adductors','hip_flexors'];
 const missing=v=>v==null||v==='';
 const countValue=v=>typeof v==='number'?(integer(v,1,MAX_SETS)?v:null):typeof v==='string'&&/^\d{1,2}$/.test(v.trim())&&integer(Number(v),1,MAX_SETS)?Number(v):null;
 // A set count is a planning field, not evidence of actual exercise completion.
 function targetCount(target,policy,id,observation){
  if(target==null)return {reason:'missing_target'};
  if(!object(target))return {reason:'invalid_target'};
  if(own(target,'exerciseId')&&get(target,'exerciseId')!==id)return {reason:'target_identity'};
  const unit=get(target,'measurementType');
  if(!missing(unit)&&unit!==policy.unit)return {reason:'measurement_mismatch'};
  const sets=get(target,'sets'),details=get(target,'setDetails');
  if(details!=null&&(!Array.isArray(details)||details.length>MAX_SETS||!array(details)))return {reason:'invalid_target'};
  const n=missing(sets)?(details?.length||null):countValue(sets);
  if(n===null)return {reason:missing(sets)?'missing_set_count':'invalid_set_count'};
  if(details?.length&&details.length!==n)return {reason:'set_count_conflict'};
  // A dynamic exercise with an explicitly timed target is ambiguous. Do not convert seconds.
  const timedReps=v=>typeof v==='string'&&/\d\s*(?:s|sek\.?|sekund(?:y|a)?|min\.?|minut(?:y|a)?)(?=$|[\s/;,])/iu.test(v.trim());
  if(policy.lane==='dynamic'&&(timedReps(get(target,'reps'))||details?.some(d=>timedReps(get(d,'reps')))))return {reason:'measurement_mismatch'};
  let working=n,warmup=0,implicit=n;
  if(details?.length){
   working=0;implicit=0;
   for(const detail of details){
    if(!object(detail))return {reason:'invalid_set_detail'};
    const type=get(detail,'setType'),legacy=get(detail,'type');
    const row={setType:type,type:legacy};
    const c=observation.setClass(row);
    if(c==='warmup')warmup++;
    else if(c==='working'){working++;if(missing(type)&&missing(legacy))implicit++;}
    else return {reason:'invalid_set_class'};
    if(!missing(get(detail,'measurementType'))&&get(detail,'measurementType')!==policy.unit)return {reason:'measurement_mismatch'};
   }
  }
  return {working,warmup,implicit};
 }
 function createOptimizer({imsAnalyzer,observation,groupIds}={}){
  const ids=new Set(Array.isArray(groupIds)?groupIds:[]);
  const ready=ids.size===15&&groupIds.length===15&&groupsExpected.every(g=>ids.has(g))&&imsAnalyzer?.ready===true&&typeof imsAnalyzer.getPolicy==='function'&&typeof observation?.setClass==='function';
  function analyze(input){
   if(!ready)return fail('unavailable');
   if(!object(input))return fail('invalid_input');
   const plans=get(input,'plans'),schedule=get(input,'schedule'),goal=get(input,'goal'),priorityGroup=get(input,'priorityGroup')??null,priorityExerciseId=get(input,'priorityExerciseId')??null,cycleDays=get(input,'cycleDays')??7;
   if(!Array.isArray(plans)||plans.length>MAX_PLANS||!Array.isArray(schedule)||![7,14].includes(cycleDays)||schedule.length>cycleDays||!array(schedule)||!['strength','hypertrophy','mixed'].includes(goal)||
     (priorityGroup!==null&&!ids.has(priorityGroup))||(priorityExerciseId!==null&&!knownId(priorityExerciseId)))return fail('invalid_input');
   if(!schedule.length)return fail('no_schedule');
   let priorityPolicy=null;
   try{if(priorityExerciseId!==null){priorityPolicy=imsAnalyzer.getPolicy(priorityExerciseId);if(!priorityPolicy||priorityPolicy.lane!=='dynamic')return fail('invalid_priority_exercise');}}catch{return fail('calculation_unavailable');}
   const usedDays=new Set(),entries=[];
   for(const entry of schedule){
    const day=get(entry,'day'),planIndex=get(entry,'planIndex');
    if(!integer(day,0,cycleDays-1)||usedDays.has(day)||!integer(planIndex,0,plans.length-1)||!Object.hasOwn(plans,planIndex))return fail('invalid_schedule');
    usedDays.add(day);
    const plan=plans[planIndex],exerciseIds=get(plan,'exerciseIds'),targets=get(plan,'targets');
    if(!Array.isArray(exerciseIds)||!exerciseIds.length||exerciseIds.length>MAX_SLOTS||!array(exerciseIds)||
      (targets!=null&&(!Array.isArray(targets)||targets.length!==exerciseIds.length||!array(targets))))return fail('invalid_plan');
    entries.push({day,planIndex,exerciseIds,targets});
   }
   entries.sort((a,b)=>a.day-b.day);
   const groupMap=new Map(groupsExpected.map(groupId=>[groupId,{groupId,direct:0,indirect:0,timedDirect:0,timedIndirect:0,explicitDirect:0,explicitIndirect:0,explicitTimedDirect:0,explicitTimedIndirect:0,unknownSlots:0,conditionalSlots:0,dynamicDays:new Set(),timedDays:new Set(),unknownDays:new Set()}]));
   const totals={slots:0,dynamicSets:0,timedSets:0,warmupSets:0,implicitWorkingSets:0,unknownSlots:0,withheldSlots:0,excludedSlots:0,conditionalSlots:0,duplicateSlots:0};
   const findings=[],days=[];let priorityOccurrences=0;
   try{
    for(const entry of entries){
     const {day,planIndex,exerciseIds,targets}=entry,seen=new Set(),slots=[];
     const note=(code,slotIndex)=>findings.push({code,day,planIndex,slotIndex});
     for(let slotIndex=0;slotIndex<exerciseIds.length;slotIndex++){
      totals.slots++;
      const id=exerciseIds[slotIndex],policy=knownId(id)?imsAnalyzer.getPolicy(id):null;
      const slot={slotIndex,exerciseId:policy?id:null,lane:policy?.lane??'unknown',workingSets:null,explicitWorkingSets:null,implicitWorkingSets:null,warmupSets:null,reason:null};
      slots.push(slot);
      if(!policy){totals.unknownSlots++;slot.reason='unknown_exercise';note(slot.reason,slotIndex);continue;}
      if(seen.has(policy.canonicalId)){totals.duplicateSlots++;note('repeated_canonical_exercise',slotIndex);}
      seen.add(policy.canonicalId);
      if(policy.lane==='excluded'){totals.excludedSlots++;slot.reason='non_resistance';continue;}
      if(policy.lane==='withheld'){totals.withheldSlots++;slot.reason=policy.reason;note('withheld_mapping',slotIndex);continue;}
      if(!['dynamic','timed'].includes(policy.lane)||!Array.isArray(policy.direct)||!Array.isArray(policy.indirect)||!policy.direct.length||
        new Set([...policy.direct,...policy.indirect]).size!==policy.direct.length+policy.indirect.length||
        [...policy.direct,...policy.indirect].some(g=>!ids.has(g)))return fail('invalid_policy');
      const count=targetCount(targets?.[slotIndex],policy,id,observation);
      const conditional=policy.reviewStatus==='conditional';
      if(conditional)totals.conditionalSlots++;
      if(count.reason){totals.unknownSlots++;slot.reason=count.reason;note(count.reason,slotIndex);}
      else{slot.workingSets=count.working;slot.explicitWorkingSets=count.working-count.implicit;slot.implicitWorkingSets=count.implicit;slot.warmupSets=count.warmup;totals.warmupSets+=count.warmup;totals.implicitWorkingSets+=count.implicit;totals[policy.lane==='dynamic'?'dynamicSets':'timedSets']+=count.working;}
      for(const [role,roles] of [['direct',policy.direct],['indirect',policy.indirect]])for(const g of roles){
       const row=groupMap.get(g);
       if(conditional)row.conditionalSlots++;
       if(count.reason){row.unknownSlots++;row.unknownDays.add(day);continue;}
       if(!count.working)continue;
       const explicit=count.working-count.implicit,cap=role==='direct'?'Direct':'Indirect';
       if(policy.lane==='dynamic'){row[role]+=count.working;row['explicit'+cap]+=explicit;row.dynamicDays.add(day);}
       else{row['timed'+cap]+=count.working;row['explicitTimed'+cap]+=explicit;row.timedDays.add(day);}
      }
     }
     if(priorityExerciseId!==null&&(goal==='strength'||goal==='mixed')){
      const matches=slots.filter(s=>s.exerciseId===priorityExerciseId);
      priorityOccurrences+=matches.length;
      const canonicalMatches=slots.filter(s=>s.exerciseId&&imsAnalyzer.getPolicy(s.exerciseId)?.canonicalId===priorityPolicy.canonicalId);
      if(matches.length&&canonicalMatches.length!==1)note('priority_order_ambiguous',matches[0].slotIndex);
      else if(matches.length===1){
       const chosen=matches[0];
       if(chosen.workingSets===null||chosen.workingSets===0)note('priority_target_unconfirmed',chosen.slotIndex);
       else if(slots.slice(0,chosen.slotIndex).some(s=>s.lane==='dynamic'&&s.workingSets>0))note('priority_order_review',chosen.slotIndex);
      }
     }
     days.push({day,planIndex,slots});
    }
    const partial=totals.unknownSlots>0||totals.withheldSlots>0;
    const weeks=cycleDays/7;
    const groups=[...groupMap.values()].map(({dynamicDays,timedDays,unknownDays,...r})=>{
     const equivalents=r.direct+r.indirect/2,explicitEquivalents=r.explicitDirect+r.explicitIndirect/2;
     return {...r,equivalents,explicitEquivalents,weeklyAverage:equivalents/weeks,explicitWeeklyAverage:explicitEquivalents/weeks,dynamicDays:dynamicDays.size,timedDays:timedDays.size,unknownDays:unknownDays.size,status:partial?'partial':r.direct+r.indirect+r.timedDirect+r.timedIndirect>0?'mapped_exposure':'no_mapped_exposure'};
    });
    if(priorityGroup!==null){
     const r=groups.find(g=>g.groupId===priorityGroup);
     const code=partial?'priority_incomplete':r.direct===0&&r.timedDirect===0?'priority_no_direct':r.direct>0&&r.dynamicDays<=weeks&&entries.length>weeks?'priority_distribution_review':'priority_mapped';
     findings.push({code,groupId:priorityGroup});
    }
    if(priorityExerciseId!==null&&(goal==='strength'||goal==='mixed')&&priorityOccurrences===0)findings.push({code:'priority_not_scheduled'});
    if(totals.conditionalSlots)findings.push({code:'conditional_mapping'});
    if(totals.implicitWorkingSets)findings.push({code:'implicit_working_sets'});
    if(partial)findings.push({code:'partial_projection'});
    return freeze({version:VERSION,status:partial?'partial':'available',reason:null,goal,priorityGroup,cycleDays,scheduledDays:days.length,groups,days,findings,totals});
   }catch{return fail('calculation_unavailable');}
  }
  return Object.freeze({ready,analyze});
 }
 return Object.freeze({VERSION,createOptimizer});
});
