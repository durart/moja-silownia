/* Deterministic, read-only coordination of existing training engines. */
(function(root,factory){
 const contextSafety=typeof module==='object'&&module.exports?require('./coach-context-safety.js'):root.MojaCoachContextSafety;
 const api=factory(contextSafety);if(typeof module==='object'&&module.exports)module.exports=api;else root.MojaCoach=api;
})(globalThis,function(contextSafety){
 'use strict';
 const VERSION=3,DAY=86400000;
 const modes=['today','week','progress'],readinessValues=['unknown','clear','fatigued','pain'];
 const list=v=>Array.isArray(v)?v:[];
 const finite=v=>typeof v==='number'&&Number.isFinite(v);
 const clone=v=>JSON.parse(JSON.stringify(v));
 const freeze=v=>{if(v&&typeof v==='object'&&!Object.isFrozen(v)){Object.values(v).forEach(freeze);Object.freeze(v);}return v;};
 const call=(fn,arg)=>{try{return typeof fn==='function'?fn(arg):null;}catch{return null;}};
 const allowedAction=new Set(['consider_increase','consider_reduce','maintain','review','insufficient_data']);
 function garminStatus(snapshot,now){
  if(snapshot==null)return 'unavailable';
  if(snapshot.verified!==true||!finite(snapshot.syncedAt)||snapshot.syncedAt>now)return 'invalid';
  return now-snapshot.syncedAt>DAY?'stale':'fresh';
 }
 function readinessContext(value,snapshot,now,safety){
  if(value==='pain'||value==='fatigued')return value;
  if(garminStatus(snapshot,now)==='fresh'){
   const valid=(v,min,max)=>finite(v)&&v>=min&&v<=max?v:null;
   const pre={sleepHours:valid(snapshot.sleepHours,0,24),battery:valid(snapshot.bodyBattery,0,100),sleepScore:valid(snapshot.sleepScore,0,100)};
   if(call(safety?.readinessCaution,pre)===true)return 'fatigued';
  }
  return value;
 }
 function createCoach({ims,atv,ipo,prepare,safety,groups}={}){
  const analyze=input=>{
   try{
    if(!input||!finite(input.nowMs)||!modes.includes(input.mode)||!readinessValues.includes(input.readiness)||!Array.isArray(input.sessions)||!Array.isArray(input.plans)||!Array.isArray(input.exercises)||input.plans.length>200)
     return freeze({version:VERSION,status:'unavailable',actions:[],evidence:{}});
    // Detached data prevents an adapter from modifying the caller's state.
    const {sessions,plans,exercises}=clone({sessions:input.sessions,plans:input.plans,exercises:input.exercises});
    const now=input.nowMs, priority=Object.hasOwn(groups||{},input.priorityGroup)?input.priorityGroup:null;
    const flags=list(input.activeFlags).filter(f=>['pain','equipment','technique'].includes(f));
    const ready=input.readiness==='pain'||flags.includes('pain')?'pain':input.sessionMode==='recovery'?'fatigued':readinessContext(input.readiness,input.garmin,now,safety);
    const evidence={readiness:ready,garmin:garminStatus(input.garmin,now),ims:null,atv:null,ipo:null,ipe:null};
    const actions=[],diagnostics=[];const diagnosticCodes=new Set(['history_missing','history_partial','record_rir','volume_blocked','progression_review','plan_partial']);
    const add=(rank,code,source,detail=null)=>{const target=diagnosticCodes.has(code)?diagnostics:actions;if(!target.some(a=>a.code===code))target.push({rank,code,source,detail});};
    const im7=call(ims?.analyze,{sessions,exercises,nowMs:now,periodDays:7});
    const im28=call(ims?.analyze,{sessions,exercises,nowMs:now,periodDays:28});
    const summarize=r=>r?.current?{status:r.current.status,totals:r.current.totals,groups:list(r.current.rows).map(g=>({id:g.groupId,status:g.status,weekly:g.weeklyAverage,equivalents:g.equivalents,direct:g.direct,indirect:g.indirect})),reasons:r.current.reasonCounts,quality:r.current.quality}:null;
    evidence.ims={week:summarize(im7),previousWeek:summarize(im7?.previous?{current:im7.previous}:null),month:summarize(im28),excludedTestSessions:im28?.excludedTestSessions??0};
    if(ready==='pain')add(0,'pain','safety');
    else if(ready==='fatigued')add(1,'fatigue','safety');
    else if(ready==='unknown')add(2,'readiness_unknown','safety');
    if(flags.some(f=>f!=='pain'))add(0,'technical_review','safety');
    if(!im28?.current||im28.current.status==='empty'||im28.current.status==='no_mapped_data')add(2,'history_missing','IMS');
    else if(im28.current.status==='partial')add(2,'history_partial','IMS',im28.current.reasonCounts);
    if(im28?.current?.totals?.rirCoverage?.valid<im28?.current?.totals?.rirCoverage?.total)add(2,'record_rir','IMS');
    const schedule=list(input.schedule);
    const projection=schedule.length?call(ipo?.analyze,{plans,schedule:clone(schedule),cycleDays:input.cycleDays,goal:input.goal,priorityGroup:priority}):null;
    evidence.ipo=projection?{status:projection.status,scheduledDays:projection.scheduledDays,cycleDays:projection.cycleDays,groups:list(projection.groups).map(g=>({id:g.groupId,weekly:g.weeklyAverage})),findings:projection.findings}:null;
    if(!schedule.length&&input.mode==='week')add(3,'schedule_missing','IPO');
    else if(schedule.length&&projection?.status!=='available')add(2,'plan_partial','IPO');
    else if(projection?.findings?.some(f=>f.code==='priority_no_direct'||f.code==='priority_distribution_review'))add(4,'priority_review','IPO',priority);
    const advice=priority?call(atv?.evaluate,{sessions,exercises,nowMs:now,groupId:priority,priority:true,readiness:ready}):null;
    evidence.atv=advice&&allowedAction.has(advice.action)?{action:advice.action,reason:advice.reason,deltaSets:advice.deltaSets,groupId:priority,dose:advice.dose}:null;
    if(priority&&(!evidence.atv||['review','insufficient_data'].includes(evidence.atv.action)))add(2,'volume_blocked','ATV',advice?.reason||'unavailable');
    const plan=Number.isInteger(input.planIndex)&&input.planIndex>=0?plans[input.planIndex]:null;
    let progression=false,review=flags.length>0,unsafe=flags.length>0,globalRestriction=flags.length>0;
    const exerciseIds=new Map();for(const e of exercises){const k=String(e?.id);exerciseIds.set(k,exerciseIds.has(k)?null:e?.id);}
    const context=contextSafety.collect(sessions,now,id=>exerciseIds.has(id)?(exerciseIds.get(id)==null?null:ims?.getPolicy?.(exerciseIds.get(id))):ims?.getPolicy?.(id),input.acknowledgedWarnings);
    const recentAdverse=context.notes.length>0||context.ambiguous;
    evidence.warnings={ambiguous:context.ambiguous,notes:context.notes.map(({policy,...note})=>note)};
    if(recentAdverse){unsafe=true;add(0,'historical_review','safety');}
    if(context.ambiguous)globalRestriction=true;
    if(plan&&Array.isArray(plan.exerciseIds)&&plan.exerciseIds.length<=60&&plan.id!=null){
     const rows=[];
     for(let slot=0;slot<plan.exerciseIds.length;slot++){
      const ex=exercises.find(e=>e?.id===plan.exerciseIds[slot]);
      const target=plan.targets?.[slot];
      if(!ex||!target||!Number.isInteger(Number(target.sets))||Number(target.sets)<1||Number(target.sets)>30){rows.push({slot,exerciseId:plan.exerciseIds[slot],status:'review',reason:'invalid_target',context:'uncertain'});review=true;continue;}
      const policy=ims?.getPolicy?.(ex.id);
      if(policy?.lane!=='dynamic'){rows.push({slot,exerciseId:ex.id,status:'review',reason:'unsupported_exercise',context:'uncertain'});review=true;continue;}
      const scope=contextSafety.classify(context,ex.id,policy);
      const r=call(prepare,{sessions,exercise:ex,target,plan,planId:plan.id,slotIndex:slot,sessionMode:input.sessionMode==='recovery'?'recovery':'standard',suppressProgression:ready!=='clear'||flags.length>0||input.suppressProgression===true,activeFlag:ready==='pain'?'pain':undefined});
      if(!r){review=true;rows.push({slot,exerciseId:ex.id,status:'review',reason:'unavailable',context:scope});continue;}
      if(r.safetyReason||r.action==='review'||r.advice?.ipeBlock){review=true;}
      if(['flag','readiness','broad_decline','assisted'].includes(r.safetyReason)||r.action==='review')unsafe=true;
      if(['readiness','broad_decline','recovery','invalid_mode'].includes(r.safetyReason))globalRestriction=true;
      const strict=ready==='clear'&&!flags.length&&input.suppressProgression!==true&&r.advice?.ipeVersion==='ipe-1'&&!r.safetyReason&&!r.advice.ipeBlock&&list(r.advice.decisions).some(d=>['increase_weight','increase_reps'].includes(d.action));
      if(strict)progression=true;
      rows.push({slot,exerciseId:ex.id,status:strict?'progression':r.safetyReason||r.advice?.ipeBlock||r.action==='review'?'review':'observe',reason:r.safetyReason||r.advice?.ipeBlock||null,context:scope});
     }
     evidence.ipe={planIndex:input.planIndex,rows};
     if(review)add(2,'progression_review','IPE');
    }else if(input.mode==='today')add(3,'choose_plan','IPE');
    // No numeric plan/weight changes when readiness, history, projection or any engine is uncertain.
    const clear=ready==='clear'&&!unsafe&&im28?.current?.status==='available'&&(!schedule.length||projection?.status==='available')&&!review&&(!priority||evidence.atv?.action==='maintain'||evidence.atv?.action==='consider_increase'||evidence.atv?.action==='consider_reduce');
    if(clear&&evidence.atv?.action==='consider_reduce'&&advice.deltaSets===-1)add(1,'volume_reduce','ATV',priority);
    else if(clear&&evidence.atv?.action==='consider_increase'&&advice.deltaSets===1&&!progression)add(3,'volume_increase','ATV',priority);
    else if(clear&&progression&&(!priority||evidence.atv?.action==='maintain'))add(3,'progression_available','IPE');
    const safePlan=plan&&Array.isArray(plan.exerciseIds)&&plan.exerciseIds.length>0&&plan.exerciseIds.length<=60&&plan.exerciseIds.every(id=>exercises.some(e=>e?.id===id));
    const prescribed=actions.some(a=>['volume_increase','volume_reduce','progression_available'].includes(a.code));
    if(ready==='clear'&&unsafe&&!actions.some(a=>a.rank===0))add(1,'review_exercises','safety');
    if(ready==='clear'&&!unsafe&&!prescribed){
     if(safePlan&&input.mode==='today')add(3,'continue_plan','coach');
     else if(plan&&input.mode==='today')add(3,'complete_plan','coach');
     else if(input.mode==='progress')add(3,'compare_results','coach');
     else if(schedule.length&&projection?.status==='available')add(3,'follow_schedule','IPO');
     else if(schedule.length&&projection?.status!=='available')add(3,'complete_plan','IPO');
    }
    if(ready==='clear'&&!globalRestriction&&input.mode==='today'&&evidence.ipe?.rows.some(r=>r.context==='unrelated'&&r.status!=='review')&&unsafe)add(3,'other_exercises','coach');
    if(ready==='clear'&&priority&&evidence.atv?.dose?.current>evidence.atv?.dose?.previous&&!prescribed)add(4,'volume_observe','ATV');
    if(ready==='clear'&&!unsafe&&priority&&!prescribed&&evidence.ims.month?.groups.some(g=>g.id===priority&&g.status==='recorded'))add(4,'priority_history','IMS',priority);
    if(ready==='clear'&&!unsafe&&diagnostics.some(a=>a.code==='record_rir'))add(5,'log_rir','coach');
    if(!actions.length)add(5,'observe','coach');
    if(evidence.ipe)for(const row of evidence.ipe.rows){row.next=ready!=='clear'||globalRestriction?'hold':row.context==='historical'||row.context==='uncertain'?'review':row.context==='acknowledged'&&(!row.reason||row.reason==='flag')?'return_cautiously':row.status==='review'?'review':prescribed&&actions.some(a=>a.code==='progression_available')&&row.status==='progression'?'check_progression':'maintain';}
    return freeze({version:VERSION,status:im28?.current?'available':'partial',actions:actions.sort((a,b)=>a.rank-b.rank).slice(0,3),diagnostics,evidence});
   }catch{return freeze({version:VERSION,status:'unavailable',actions:[],evidence:{}});}
  };
  return Object.freeze({analyze});
 }
 // Future provider-neutral contract. Deliberately excludes raw sessions, names, credentials and Garmin.
 function toAiContext(result){
  const sources=new Set(['safety','IMS','ATV','IPO','IPE','coach']);
  const codes=new Set(['pain','fatigue','technical_review','readiness_unknown','history_missing','history_partial','record_rir','schedule_missing','plan_partial','priority_review','volume_blocked','progression_review','choose_plan','volume_reduce','volume_increase','progression_available','observe','continue_plan','compare_results','follow_schedule','complete_plan','priority_history','historical_review','review_exercises','log_rir','other_exercises','volume_observe']);
  return freeze({schemaVersion:1,actions:list(result?.actions).filter(a=>codes.has(a?.code)&&sources.has(a?.source)).slice(0,3).map(a=>({code:a.code,source:a.source})),status:result?.status==='available'?'available':'partial'});
 }
 return Object.freeze({VERSION,createCoach,toAiContext});
});
