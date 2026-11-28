/* Pure policy for a trusted working slot. Integration must supply verified context and safety clearance. */
(function(root,factory){
 const common=typeof module==='object'&&module.exports;
 const api=factory(common?require('../modules/set-observation.js'):root.MojaSetObservation,
   common?require('./assistant-progression.js'):root.MojaAdvisorProgression);
 if(common)module.exports=api;else root.MojaIntelligentProgression=api;
})(globalThis,function(observation,progression){
 'use strict';
 const VERSION='ipe-1';
 const validTarget=t=>Number.isSafeInteger(t?.min)&&t.min>=1&&Number.isSafeInteger(t.max)&&t.max>=t.min&&t.max<=10000&&Number.isInteger(t.rir)&&t.rir>=0&&t.rir<=5;
 const validRow=r=>observation.isTrustedWorking(r)&&observation.validRepetitions(r)&&Number(r.weight)>0&&Number(r.weight)<=10000&&Number(r.reps)<=10000&&observation.rir(r.rir).status==='valid'&&!observation.isAssistedLoad(r);
 function decide({samples, target, equipmentType, equipmentStepKg, comparable=false, safetyCleared=false}={}){
  const first=Array.isArray(samples)?samples[0]:null;
  const reference=observation.isTrustedWorking(first)&&observation.validRepetitions(first)?{weight:Number(first.weight),reps:Number(first.reps)}:{weight:null,reps:null};
  const base=(action,reason,extra={})=>({version:VERSION,action,reason,...reference,observations:0,...extra});
  // Clearance is intentionally explicit; this module cannot authenticate context itself.
  if(safetyCleared!==true)return base('review','safety_block');
  if(comparable!==true)return base('hold','reference_only');
  if(!validTarget(target))return base('review','invalid_target');
  if(!validRow(first))return base('review','invalid_observation');
  const current={weight:Number(first.weight),reps:Number(first.reps),rir:observation.rir(first.rir).value};
  const previous=samples[1];
  const repeated=validRow(previous)&&Number(previous.weight)===current.weight;
  const result=(action,reason,extra={})=>base(action,reason,{observations:repeated?2:1,...extra});
  if(current.reps>target.max)return result('review','above_target');
  if(current.reps<target.min)return result('review','below_target');
  if(current.rir<=1||current.rir<target.rir)return result('hold','reserve_too_low');
  if(current.reps<target.max){
   return current.rir>=target.rir+1
    ?result('increase_reps','reserve_for_repetition',{reps:current.reps+1})
    :result('hold','within_target');
  }
  const fast=current.rir>=Math.max(3,target.rir+1);
  const confirmed=repeated&&current.rir>=Math.max(2,target.rir)&&Number(previous.reps)===target.max&&observation.rir(previous.rir).value>=Math.max(2,target.rir);
  if(!fast&&!confirmed)return result('hold','confirm_target');
  const load=progression.calculateNextWeight(current.weight,equipmentType,equipmentStepKg);
  if(!Number.isFinite(load?.suggestedWeight)||load.suggestedWeight>10000)return result('hold',load?.blockedByStep?'step_too_large':'equipment_review');
  return result('increase_weight',fast?'high_reserve':'confirmed_target',{weight:load.suggestedWeight,reps:target.min, tentative:fast&&!confirmed});
 }
 // Preserve the sign of every adjacent difference, including equal-load groups.
 const sameShape=(before,after)=>before.slice(1).every((w,i)=>Math.sign(w-before[i])===Math.sign(after[i+1]-after[i]));
 function classify(weights,strategy){
  if(!Array.isArray(weights)||!weights.length||weights.some(w=>!Number.isFinite(w)||w<=0))return 'unknown';
  if(strategy==='top_backoff')return weights.length>1&&weights.slice(1).every(w=>w<weights[0])?'top_backoff':'unknown';
  if(weights.length===1)return 'single';
  if(weights.every(w=>w===weights[0]))return 'flat';
  if(weights.slice(1).every((w,i)=>w>=weights[i]))return 'ascending';
  if(weights.slice(1).every((w,i)=>w<=weights[i]))return 'descending';
  return 'mixed';
 }
 function prescribeExercise({samples,targets,equipmentType,equipmentStepKg,strategy,comparable=false,safetyCleared=false}={}){
  const blocked=reason=>({version:VERSION,status:'blocked',reason,recommendations:[]});
  if(safetyCleared!==true)return blocked('safety_block');
  if(comparable!==true)return blocked('reference_only');
  if(!Array.isArray(targets)||targets.length<1||targets.length>30||!targets.every((t,i)=>validTarget(t)&&Number.isSafeInteger(t.index)&&t.index>=0&&t.index<30&&(i===0||t.index>targets[i-1].index)))return blocked('invalid_target');
  const validSample=s=>Array.isArray(s)&&s.length===targets.length&&s.every(validRow);
  if(!Array.isArray(samples)||!validSample(samples[0]))return blocked('invalid_observation');
  const latest=samples[0],weights=latest.map(r=>Number(r.weight));
  const structure=classify(weights,strategy);
  if(structure==='unknown')return blocked('invalid_structure');
  const uniform=targets.every(t=>t.min===targets[0].min&&t.max===targets[0].max&&t.rir===targets[0].rir);
  // Keep the existing uniform double-progression path separate until its integration review.
  if(structure==='flat'&&uniform)return {version:VERSION,status:'uniform_route',structure,recommendations:[]};
  const contiguous=[];
  for(const sample of samples.slice(0,6)){
   if(!validSample(sample)||sample.some((r,i)=>Number(r.weight)!==weights[i]))break;
   contiguous.push(sample);
  }
  const decisions=targets.map((target,i)=>({...decide({samples:contiguous.map(s=>s[i]),target,equipmentType,equipmentStepKg,comparable:true,safetyCleared:true}),index:target.index}));
  const hold=(d,i,reason)=>({...d,action:'hold',reason,weight:weights[i],reps:Number(latest[i].reps),tentative:false});
  // A missed/overshot goal in any working slot calls for exercise-level review, not escalation.
  if(decisions.some(d=>d.action==='review'))return {version:VERSION,status:'ready',structure,observations:contiguous.length,recommendations:decisions.map((d,i)=>d.action.startsWith('increase_')?hold(d,i,'exercise_review'):d)};
  let selected=-1;
  for(let i=decisions.length-1;i>=0;i--){
   if(decisions[i].action!=='increase_weight')continue;
   const candidate=weights.map((w,j)=>j===i?decisions[i].weight:w);
   if(sameShape(weights,candidate)&&classify(candidate,strategy)===structure){selected=i;break;}
  }
  const recommendations=decisions.map((d,i)=>{
   if(d.action==='increase_weight'&&i!==selected)return hold(d,i,selected<0?'structure_guard':'one_load_change');
   if(d.action==='increase_reps'&&selected>=0&&i!==selected)return hold(d,i,i>selected?'downstream_fatigue':'one_progression_change');
   // If earlier repetitions increase, later increases also lose their comparable fatigue context.
   if(d.action==='increase_reps'&&decisions.slice(0,i).some(p=>p.action==='increase_reps'))return hold(d,i,'downstream_fatigue');
   return d;
  });
  return {version:VERSION,status:'ready',structure,observations:contiguous.length,recommendations};
 }
 // Uniform double progression remains a group decision: never split a flat load.
 function prescribeUniform({samples,targets,equipmentType,equipmentStepKg,comparable=false,safetyCleared=false}={}){
  if(safetyCleared!==true||comparable!==true)return {version:VERSION,status:'blocked',reason:'safety_block',recommendations:[]};
  const first=samples?.[0],goal=targets?.[0];
  if(!Array.isArray(first)||!Array.isArray(targets)||!targets.length||first.length!==targets.length||!targets.every(validTarget)||!first.every(validRow))return {version:VERSION,status:'blocked',reason:'invalid_observation',recommendations:[]};
  const weight=Number(first[0].weight);
  if(!first.every(r=>Number(r.weight)===weight)||!targets.every(t=>t.min===goal.min&&t.max===goal.max&&t.rir===goal.rir))return {version:VERSION,status:'blocked',reason:'invalid_structure',recommendations:[]};
  const allReady=first.every(r=>Number(r.reps)===goal.max&&observation.rir(r.rir).value>=Math.max(2,goal.rir));
  const load=allReady?progression.calculateNextWeight(weight,equipmentType,equipmentStepKg):null;
  const increase=Number.isFinite(load?.suggestedWeight)&&load.suggestedWeight<=10000;
  const recommendations=targets.map((target,i)=>{
   const row=first[i],decision=decide({samples:samples.map(s=>s[i]),target,equipmentType,equipmentStepKg,comparable:true,safetyCleared:true});
   const base={...decision,index:target.index,weight:Number(row.weight),reps:Number(row.reps),tentative:false};
   if(increase)return {...base,action:'increase_weight',reason:'uniform_double_progression',weight:load.suggestedWeight,reps:target.min};
   if(allReady||decision.action==='increase_weight')return {...base,action:'hold',reason:load?.blockedByStep?'step_too_large':allReady?'equipment_review':'uniform_wait'};
   return base.action==='increase_reps'?{...base,reps:decision.reps}:base;
  });
  const review=recommendations.some(r=>r.action==='review');
  return {version:VERSION,status:'ready',structure:'flat',uniform:true,observations:samples.length,recommendations:recommendations.map((r,i)=>review&&r.action.startsWith('increase_')?{...r,action:'hold',reason:'exercise_review',weight:Number(first[i].weight),reps:Number(first[i].reps)}:r)};
 }
 return Object.freeze({decide,prescribeExercise,prescribeUniform,classify,VERSION});
});
