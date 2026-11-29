// Read-only comparison of existing IMS observations and IPO projections.
// No physiological thresholds, prescription, persistence or exercise remapping.
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.MojaMuscleBalance=api;
})(globalThis,function(){
 'use strict';
 const VERSION=1;
 const count=v=>Number.isSafeInteger(v)&&v>=0;
 const number=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0;
 const freeze=v=>{if(v&&typeof v==='object'&&!Object.isFrozen(v)){Object.values(v).forEach(freeze);Object.freeze(v);}return v;};
 const unavailable=reason=>freeze({version:VERSION,status:'unavailable',reason,groups:[]});
 function index(rows,ids,validate){
  if(!Array.isArray(rows)||rows.length!==ids.size)return null;
  const result=new Map();
  for(const row of rows){
   if(!row||!ids.has(row.groupId)||result.has(row.groupId)||!validate(row))return null;
   result.set(row.groupId,row);
  }
  return result;
 }
 const observation=r=>['direct','indirect','timedDirect','timedIndirect','dynamicDayCount','timedDayCount','recoveryDirect','recoveryIndirect'].every(k=>count(r[k]))&&
  ['directSeconds','indirectSeconds'].every(k=>number(r[k]))&&number(r.equivalents)&&r.equivalents===r.direct+r.indirect/2&&
  r.recoveryDirect<=r.direct&&r.recoveryIndirect<=r.indirect;
 const projection=(r,weeks)=>['direct','indirect','timedDirect','timedIndirect','explicitDirect','explicitIndirect','unknownSlots','conditionalSlots'].every(k=>count(r[k]))&&
  r.explicitDirect<=r.direct&&r.explicitIndirect<=r.indirect&&number(r.weeklyAverage)&&
  r.weeklyAverage===(r.direct+r.indirect/2)/weeks&&number(r.explicitWeeklyAverage)&&
  r.explicitWeeklyAverage===(r.explicitDirect+r.explicitIndirect/2)/weeks;
 function dose(r,weeks){
  return {direct:r.direct/weeks,indirect:r.indirect/weeks,equivalents:r.equivalents/weeks,
   directSeconds:r.directSeconds/weeks,indirectSeconds:r.indirectSeconds/weeks,
   timedDirect:r.timedDirect/weeks,timedIndirect:r.timedIndirect/weeks,
   recoveryEquivalents:(r.recoveryDirect+r.recoveryIndirect/2)/weeks,
   dynamicDays:r.dynamicDayCount/weeks,timedDays:r.timedDayCount/weeks};
 }
 function compare({seven,month,plan=null,groupIds}={}){
  try{
   if(!Array.isArray(groupIds)||groupIds.length!==15||new Set(groupIds).size!==15||!groupIds.every(id=>typeof id==='string'&&/^[a-z_]+$/.test(id)))return unavailable('invalid_groups');
   const ids=new Set(groupIds);
   const reportValid=(r,days)=>r?.modelVersion===1&&r.periodDays===days&&r.current&&
    ['available','partial','empty','no_mapped_data'].includes(r.current.status)&&number(r.current.totals?.dynamicRows)&&
    number(r.current.totals?.timedRows)&&Number.isFinite(r.current.startMs)&&Number.isFinite(r.current.endMs)&&
    r.current.endMs-r.current.startMs===days*86400000;
   if(!reportValid(seven,7)||!reportValid(month,28)||seven.current.endMs!==month.current.endMs)return unavailable('invalid_ims');
   const a=index(seven.current.rows,ids,observation),b=index(month.current.rows,ids,observation);
   if(!a||!b)return unavailable('invalid_ims_rows');
   let p=null,weeks=1;
   if(plan!==null){
    if(plan?.version!==1||!['available','partial'].includes(plan.status)||![7,14].includes(plan.cycleDays)||!count(plan.totals?.unknownSlots)||!count(plan.totals?.withheldSlots))return unavailable('invalid_ipo');
    weeks=plan.cycleDays/7;p=index(plan.groups,ids,r=>projection(r,weeks));
    if(!p)return unavailable('invalid_ipo_rows');
   }
   const rows=groupIds.map(id=>{
    const current=a.get(id),longer=b.get(id),planned=p?.get(id);
    if(['direct','indirect','timedDirect','timedIndirect','directSeconds','indirectSeconds','recoveryDirect','recoveryIndirect','dynamicDayCount','timedDayCount'].some(k=>current[k]>longer[k]))throw Error('Inconsistent nested windows');
    const actual7=dose(current,1),actual28=dose(longer,4);
    const scheduled=planned?{nominal:planned.weeklyAverage,explicit:planned.explicitWeeklyAverage,
     direct:planned.direct/weeks,indirect:planned.indirect/weeks,timedDirect:planned.timedDirect/weeks,timedIndirect:planned.timedIndirect/weeks}:null;
    const historyQuality=seven.current.status==='available'&&month.current.status==='available'&&
     seven.diagnostics?.invalidDateSessions===0&&seven.diagnostics?.futureSessions===0&&
     month.diagnostics?.invalidDateSessions===0&&month.diagnostics?.futureSessions===0;
    const planQuality=plan?.status==='available'&&plan.totals.unknownSlots===0&&plan.totals.withheldSlots===0&&planned?.conditionalSlots===0&&planned?.unknownSlots===0&&scheduled?.nominal===scheduled?.explicit;
    const hasDynamic=actual7.equivalents>0;
    const comparable=Boolean(historyQuality&&planQuality&&hasDynamic&&actual7.recoveryEquivalents===0&&actual28.recoveryEquivalents===0&&scheduled.nominal>0);
    const status=!hasDynamic?(actual7.timedDirect+actual7.timedIndirect>0?'timed_only':'no_logged_dynamic'):
      !historyQuality?'partial_history':!planned?'history_only':!planQuality?'partial_plan':!comparable?'not_comparable':'comparable';
    return {groupId:id,status,actual7,actual28,scheduled,delta:comparable?actual7.equivalents-scheduled.nominal:null,
     ratio:comparable?actual7.equivalents/scheduled.nominal:null};
   });
   return freeze({version:VERSION,status:'available',reason:null,groups:rows});
  }catch{return unavailable('calculation_unavailable');}
 }
 return Object.freeze({VERSION,compare});
});
