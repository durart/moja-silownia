/* Strict context adapter for IPE. No history writes; no reference-only fallback. */
(function(root,factory){
 const common=typeof module==='object'&&module.exports;
 const api=factory(common?require('../modules/set-observation.js'):root.MojaSetObservation,
  common?require('./recommendation-safety.js'):root.MojaRecommendationSafety,
  common?require('./intelligent-progression.js'):root.MojaIntelligentProgression,
  common?require('./adaptive-trends.js'):root.MojaAdaptiveTrends);
 if(common)module.exports=api;else root.MojaIntelligentProgressionHistory=api;
})(globalThis,function(observation,safety,policy,trends){
 'use strict';
 const WINDOW=42*86400000;
 const matches=(r,id)=>r&&String(r.exerciseId)===String(id);
 const dateOf=s=>typeof s?.date==='string'?Date.parse(s.date):NaN;
 const validIndex=i=>Number.isSafeInteger(i)&&i>=0&&i<30;
 const validRow=r=>observation.isTrustedWorking(r)&&observation.validRepetitions(r)&&Number(r.weight)>0&&Number(r.reps)<=10000&&observation.rir(r.rir).status==='valid'&&!observation.isAssistedLoad(r);
 function sameEquipment(row,exercise){
  if(row.equipmentContext!=null&&row.equipmentContext!==safety.equipmentContext(exercise))return false;
  for(const field of ['equipmentType','equipment','equipmentStepKg','resistanceKind','weightConvention']){
   if(row[field]!=null&&(exercise[field]==null||String(row[field])!==String(exercise[field])))return false;
  }
  return true;
 }
 function collect({sessions,exercise,planId,slotIndex,target,targets,sessionMode='standard',preWorkout,activeFlag,broadDecline=false,safetyCleared=false,acrossPlans=false,now=Date.now()}={}){
  const blocked=reason=>({status:'blocked',reason,samples:[]});
  if(safetyCleared!==true)return blocked('safety_block');
  if(!exercise?.id||!Array.isArray(sessions)||!Number.isFinite(now))return blocked('invalid_context');
  const current=safety.currentBlock({exercise,sessionMode,preWorkout,activeFlag});
  if(current)return blocked(current);
  if(broadDecline!==false)return blocked('broad_decline');
  const scoped=planId!=null;
  if(scoped?!(Number.isSafeInteger(slotIndex)&&slotIndex>=0):slotIndex!=null)return blocked('invalid_context');
  if(!Array.isArray(targets)||!targets.length||targets.length>30||!targets.every((t,i)=>validIndex(t?.index)&&(i===0||t.index>targets[i-1].index)&&Number.isSafeInteger(t.min)&&t.min>=1&&Number.isSafeInteger(t.max)&&t.max>=t.min&&t.max<=10000&&Number.isInteger(t.rir)&&t.rir>=0&&t.rir<=5))return blocked('invalid_target');
  const indices=targets.map(t=>t.index);
  if(scoped){
   const count=observation.number(target?.sets);
   if(!Number.isSafeInteger(count)||count<1||count>30)return blocked('invalid_target');
   if(Array.from({length:count},(_,i)=>target?.setDetails?.[i]).some(d=>d&&['unknown','conflict'].includes(observation.setClass(d))))return blocked('invalid_target');
   const expected=Array.from({length:count},(_,i)=>i).filter(i=>!observation.isWarmup(target?.setDetails?.[i]));
   if(expected.length!==indices.length||expected.some((v,i)=>v!==indices[i]))return blocked('invalid_target');
  }
  const relevant=s=>Array.isArray(s?.sets)&&s.sets.some(r=>acrossPlans||!scoped?matches(r,exercise.id):r?.planId===planId);
  if(sessions.some(s=>relevant(s)&&s.sessionMode!=='recovery'&&!Number.isFinite(dateOf(s))))return blocked('invalid_date');
  const dated=sessions.filter(s=>Array.isArray(s?.sets)&&Number.isFinite(dateOf(s))&&dateOf(s)<=now).slice().sort((a,b)=>dateOf(b)-dateOf(a));
  const recent=dated.filter(s=>s.exerciseNotes?.[exercise.id]||s.sets.some(r=>matches(r,exercise.id))).slice(0,5);
  if(recent.some(s=>safety.flagNeedsReview(s.exerciseNotes?.[exercise.id]?.flag)))return blocked('flag');
  const restriction=acrossPlans?null:safety.historyBlock({sessions,exerciseId:exercise.id,planId,slotIndex,target,strictContext:true,now});
  if(restriction)return blocked(restriction);
  // Exact plan context is independent of other plans; manual context stops at a switch.
  const attempts=dated.filter(relevant).filter(s=>s.sessionMode!=='recovery');
  if(!attempts.length)return blocked('reference_only');
  if(now-dateOf(attempts[0])>WINDOW)return blocked('stale_history');
  const counts=new Map();
  for(const s of attempts)counts.set(dateOf(s),(counts.get(dateOf(s))||0)+1);
  const samples=[];
  let boundary=null;
  for(const s of attempts){
   if(samples.length>=6)break;
   if(now-dateOf(s)>WINDOW){boundary='stale_history';break;}
   if(counts.get(dateOf(s))!==1){boundary='duplicate_date';break;}
   if(s.sessionMode!=null&&s.sessionMode!=='standard'){boundary='invalid_mode';break;}
   const rows=s.sets.filter(r=>acrossPlans||!scoped?matches(r,exercise.id):r?.planId===planId&&r.planSlotIndex===slotIndex);
   const kind=acrossPlans?safety.rowContext(rows[0]):scoped?'plan':'manual';
   if(!rows.length||kind==='ambiguous'||rows.some(r=>!matches(r,exercise.id)||safety.rowContext(r)!==kind)||
      acrossPlans&&new Set(rows.map(safety.contextKey)).size!==1){boundary='different_context';break;}
   const key=kind==='plan'?'planSetIndex':'manualSetIndex';
   // Set order is local to the recorded attempt; warming up in another
   // slot layout does not change the order of its working sets.
   if(kind!=='legacy'&&(rows.some(r=>!validIndex(r[key]))||new Set(rows.map(r=>r[key])).size!==rows.length)){boundary='invalid_indices';break;}
   const working=rows.filter(r=>!observation.isWarmup(r));
   if(kind!=='legacy')working.sort((a,b)=>a[key]-b[key]);
   if(working.length!==indices.length||working.some((r,i)=>(!acrossPlans&&r[key]!==indices[i])||!validRow(r)||!sameEquipment(r,exercise))){boundary='invalid_observation';break;}
   if(samples.length&&working.some((r,i)=>Number(r.weight)!==Number(samples[0][i].weight))){boundary='changed_load';break;}
   samples.push(working.map(r=>({...r})));
  }
  if(!samples.length)return blocked(boundary||'reference_only');
  return {status:'comparable',samples,boundary};
 }
 function evaluate(input={}){
  const evidence=collect(input);
  if(evidence.status!=='comparable')return {version:policy.VERSION,status:'blocked',reason:evidence.reason,recommendations:[]};
  const exercise=input.exercise;
  const args={samples:evidence.samples,targets:input.targets,strategy:input.strategy,
   equipmentType:exercise.equipmentType??exercise.equipment,equipmentStepKg:exercise.equipmentStepKg,comparable:true,safetyCleared:true};
  let decision=policy.prescribeExercise(args);
  if(input.resolveUniform===true&&decision.status==='uniform_route')decision=policy.prescribeUniform(args);
  const trend=trends?.classify(evidence.samples.map(rows=>({reps:rows.reduce((n,r)=>n+Number(r.reps),0),reserve:rows.reduce((n,r)=>n+observation.rir(r.rir).value,0)})));
  if(decision.status==='ready'&&['declining','observe'].includes(trend?.status)){
   decision={...decision,recommendations:decision.recommendations.map((r,i)=>r.action.startsWith('increase_')?{...r,action:'hold',reason:'declining_trend',weight:Number(evidence.samples[0][i].weight),reps:Number(evidence.samples[0][i].reps),tentative:false}:r)};
  }
  // Explain only the exact validated observations used by the policy.
  const recommendations=decision.recommendations.map((r,i)=>{
   const previous=evidence.samples[0][i],target=input.targets[i];
   return {...r,previous:{weight:Number(previous.weight),reps:Number(previous.reps),rir:observation.rir(previous.rir).value},
     goal:{min:target.min,max:target.max,rir:target.rir}};
  });
  return {...decision,recommendations,trend:trend?.status,boundary:evidence.boundary};
 }
 return Object.freeze({collect,evaluate,sameEquipment});
});
