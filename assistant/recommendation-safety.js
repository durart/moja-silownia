/* Shared, read-only gate for current conditions and comparable training history. */
(function(root,factory){
 const observation=typeof module==='object'&&module.exports?require('../modules/set-observation.js'):root.MojaSetObservation;
 const api=factory(observation);
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.MojaRecommendationSafety=api;
})(globalThis,function(observation){
 'use strict';
 const flagNeedsReview=flag=>['pain','equipment','technique'].includes(flag);
 function readinessCaution(pre){
  const sleep=observation.number(pre?.sleepHours),battery=observation.number(pre?.battery),score=observation.number(pre?.sleepScore);
  return (sleep!==null&&sleep<6)||(battery!==null&&battery<30)||(score!==null&&score<50)||
   /^(bad|poor|low|slabo|słabo|zle|źle|tired|1|2)$/i.test(String(pre?.feeling??''));
 }
 const typeAliases={Sztanga:'barbell',Hantle:'dumbbell',Maszyna:'machine_stack',Wyciąg:'machine_stack'};
 const normalizeLabel=value=>String(value??'').trim().normalize('NFC').toLowerCase();
 const rawEquipmentIdentity=exercise=>{
  const type=exercise?.equipmentType||exercise?.equipment||'';
  return JSON.stringify([typeAliases[type]??type,normalizeLabel(exercise?.equipmentLabel),exercise?.resistanceKind??null,exercise?.weightConvention??null]);
 };
 const identityParts=value=>{
  try{const p=JSON.parse(value);return Array.isArray(p)&&p.length===4&&typeof p[0]==='string'&&typeof p[1]==='string'&&p[1].length<=60&&
   typeof value==='string'&&JSON.stringify(p)===value?p:null;}catch{return null;}
 };
 const sameKind=(a,b)=>{const x=identityParts(a),y=identityParts(b);return !!x&&!!y&&x[0]===y[0]&&x[2]===y[2]&&x[3]===y[3];};
 function aliasFor(exercise,identity){
  const aliases=Array.isArray(exercise?.equipmentAliases)?exercise.equipmentAliases:[];
  const matches=aliases.filter(a=>a?.identity===identity&&sameKind(a.identity,a.canonical)&&
   typeof a.contextLabel==='string'&&normalizeLabel(a.contextLabel)===identityParts(a.canonical)[1]);
  return matches.length===1?matches[0]:null;
 }
 const canonicalIdentity=(exercise,identity)=>aliasFor(exercise,identity)?.canonical??identity;
 const equipmentIdentity=exercise=>canonicalIdentity(exercise,rawEquipmentIdentity(exercise));
 const equipmentContext=exercise=>{
  const label=aliasFor(exercise,rawEquipmentIdentity(exercise))?.contextLabel??exercise?.equipmentLabel;
  return JSON.stringify([exercise?.id??null,exercise?.equipmentType??null,exercise?.equipment??null,exercise?.equipmentStepKg??null,exercise?.resistanceKind??null,exercise?.weightConvention??null,...(label?[label]:[])]);
 };
 // Explicit renaming leaves the physical identity unchanged. Reject collisions
 // with known different machines rather than merge their history automatically.
 function renameEquipment(previous,next,sessions=[]){
  const before=equipmentIdentity(previous),raw=rawEquipmentIdentity(next);
  if(!sameKind(before,raw))return null;
  if(equipmentIdentity(next)===before)return next;
  const previousAlias=aliasFor(previous,rawEquipmentIdentity(previous));
  if(aliasFor(previous,raw))return null;
  if((Array.isArray(sessions)?sessions:[]).some(s=>Array.isArray(s?.sets)&&s.sets.some(r=>String(r.exerciseId)===String(previous.id)&&r.equipmentIdentity===raw)))return null;
  const aliases=(Array.isArray(previous.equipmentAliases)?previous.equipmentAliases:[]).filter(a=>a?.identity!==raw);
  if(aliases.length>=100)return null;
  return {...next,equipmentAliases:[...aliases,{identity:raw,canonical:before,contextLabel:previousAlias?.contextLabel??String(previous.equipmentLabel??'')}]};
 }
 // An earlier false equipment flag can be resolved only for an identified
 // session with two recorded, same-kind identities, after explicit user review.
 function correctionCandidate(session,exercise){
  if(session?.id==null||typeof session.date!=='string'||!Number.isFinite(Date.parse(session.date))||
   session.exerciseNotes?.[exercise.id]?.flag!=='equipment'||!Array.isArray(session.sets))return null;
  const rows=session.sets.filter(r=>String(r?.exerciseId)===String(exercise.id));
  const identities=[...new Set(rows.map(r=>r.equipmentIdentity))].sort();
  const canonical=equipmentIdentity(exercise);
  if(identities.length!==2||identities.some(i=>!sameKind(i,canonical))||
   !identities.some(i=>canonicalIdentity(exercise,i)===canonical))return null;
  return {sessionId:session.id,date:session.date,identities,canonical};
 }
 function confirmedCorrection(session,exercise){
  const records=Array.isArray(exercise?.equipmentCorrections)?exercise.equipmentCorrections:[];
  const matching=records.filter(c=>c?.sessionId===session?.id&&c?.date===session?.date);
  if(matching.length!==1||session?.exerciseNotes?.[exercise?.id]?.flag!=='equipment'||!Array.isArray(session.sets))return null;
  const record=matching[0],identities=[...new Set(session.sets.filter(r=>String(r?.exerciseId)===String(exercise.id)).map(r=>r.equipmentIdentity))].sort();
  if(identities.length!==2||JSON.stringify(record.identities)!==JSON.stringify(identities)||
   identities.some(i=>!sameKind(i,record.canonical))||!identities.some(i=>canonicalIdentity(exercise,i)===record.canonical))return null;
  return record;
 }
 function reviewNote(session,exercise){
  const original=session?.exerciseNotes?.[exercise?.id];
  return confirmedCorrection(session,exercise)?{...original,flag:'none',equipmentCorrected:true}:original;
 }
 function correctedSession(session,exercise){
  const correction=confirmedCorrection(session,exercise);
  if(!correction)return session;
  const id=exercise.id;
  return {...session,exerciseNotes:{...session.exerciseNotes,[id]:reviewNote(session,exercise)},
   sets:session.sets.map(r=>String(r?.exerciseId)===String(id)?{...r,equipmentIdentity:correction.canonical}:r)};
 }
 function resolveEquipmentNotes(sessions,exercises){
  const byId=new Map((Array.isArray(exercises)?exercises:[]).map(e=>[String(e.id),e]));
  return (Array.isArray(sessions)?sessions:[]).map(s=>{
   let changed=false,notes=s?.exerciseNotes;
   for(const [id,n] of Object.entries(notes||{})){
    const ex=byId.get(id);
    if(n?.flag==='equipment'&&ex&&confirmedCorrection(s,ex)){if(!changed){notes={...notes};changed=true;}notes[id]=reviewNote(s,ex);}
   }
   return changed?{...s,exerciseNotes:notes}:s;
  });
 }
 const equipmentChangedAt=e=>Date.parse(e?.equipmentChangedAt??'');
 function sameEquipment(row,exercise){
  if(row.equipmentIdentity!=null)return canonicalIdentity(exercise,row.equipmentIdentity)===equipmentIdentity(exercise);
  // A legacy row is usable only if no known equipment switch came after it.
  if(Number.isFinite(equipmentChangedAt(exercise)))return false;
  if(row.equipmentContext!=null&&row.equipmentContext!==equipmentContext(exercise))return false;
  return ['equipmentType','equipment','equipmentStepKg','resistanceKind','weightConvention'].every(f=>row[f]==null||String(row[f])===String(exercise[f]));
 }
 function equipmentHistory(sessions,exercise,now=Date.now()){
  const id=exercise?.id;
  const source=(Array.isArray(sessions)?sessions:[]).map(s=>correctedSession(s,exercise));
  let boundary=-Infinity;
  // Old unlabelled observations cannot cross a recorded switch; positively
  // identified observations can be matched even when returning to old equipment.
  for(const s of standardHistory(source,now)){
   const rows=s.sets.filter(r=>matches(r,id));
   if(s.exerciseNotes?.[id]?.flag==='equipment'||rows.some(r=>!sameEquipment(r,exercise)))boundary=Math.max(boundary,Date.parse(s.date));
  }
  return source.flatMap(s=>{
   if(!Array.isArray(s?.sets))return [s];
   const when=Date.parse(s.date);
   const belongs=r=>sameEquipment(r,exercise)&&(r.equipmentIdentity!=null||!(when<boundary));
   const rows=s.sets.filter(r=>matches(r,id));
   // Never turn a mixed-equipment attempt into a shorter valid attempt.
   const sets=rows.length&&rows.some(r=>!belongs(r))?s.sets.filter(r=>!matches(r,id)):s.sets;
   return [{...s,sets}];
  });
 }
 function recentFlaggedSession(sessions,id,now=Date.now()){
  const eligible=standardHistory(sessions,now).filter(s=>s.exerciseNotes?.[id]||s.sets.some(r=>matches(r,id))).slice(0,5);
  const old=eligible.find((s,i)=>{
   const flag=s.exerciseNotes?.[id]?.flag;
   return flagNeedsReview(flag)&&(flag!=='equipment'||!eligible.slice(0,i).some(n=>n.sets.some(r=>matches(r,id)&&observation.isTrustedWorking(r))));
  });
  return old??null;
 }
 function currentBlock({exercise,sessionMode='standard',preWorkout,activeFlag}={}){
  if(flagNeedsReview(activeFlag))return 'flag';
  if(observation.isAssistedLoad(exercise))return 'assisted';
  if(sessionMode==='recovery')return 'recovery';
  if(sessionMode!=='standard')return 'invalid_mode';
  if(readinessCaution(preWorkout))return 'readiness';
  return null;
 }
 function standardHistory(sessions,now){
  return (Array.isArray(sessions)?sessions:[]).filter(s=>s&&Array.isArray(s.sets)&&typeof s.date==='string'&&Number.isFinite(Date.parse(s.date))&&Date.parse(s.date)<=now&&(s.sessionMode==null||s.sessionMode==='standard')).slice().sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
 }
 const matches=(row,id)=>row&&String(row.exerciseId)===String(id);
 const hasContext=row=>row?.planId!=null||row?.planSlotIndex!=null;
 function rowContext(row){
  if(hasContext(row))return row.planId!=null&&Number.isInteger(row.planSlotIndex)&&row.planSlotIndex>=0?'plan':'ambiguous';
  if(row?.planSetIndex!=null)return 'ambiguous';
  if(row?.manualSetIndex!=null)return Number.isInteger(row.manualSetIndex)&&row.manualSetIndex>=0?'manual':'ambiguous';
  return 'legacy';
 }
 function contextKey(row){
  const kind=rowContext(row);
  return kind==='plan'?JSON.stringify([kind,row.planId,row.planSlotIndex]):kind;
 }
 function manualHistory(sessions,id,now=Date.now()){
  const attempts=standardHistory(sessions,now).map(s=>({...s,sets:s.sets.filter(r=>matches(r,id))})).filter(s=>s.sets.length);
  if(!attempts.length)return {history:[],reason:null};
  const latest=attempts[0],kinds=new Set(latest.sets.map(rowContext));
  const kind=kinds.size===1?[...kinds][0]:'ambiguous';
  if(kind!=='manual'&&kind!=='legacy')return {history:[],reason:'different_context'};
  if(kind==='legacy'&&attempts.some(s=>s.sets.some(r=>rowContext(r)!=='legacy')))return {history:[],reason:'different_context'};
  // Keep the contiguous comparable history, not older observations from before a context switch.
  const history=[];
  for(const s of attempts){
   if(s.sets.some(r=>rowContext(r)!==kind))break;
   history.push(s);
  }
  return {history,reason:null};
 }
 function historyBlock({sessions,exerciseId,planId,slotIndex,target,strictContext=false,now=Date.now()}={}){
  const history=standardHistory(sessions,now);
  let rows;
  if(strictContext&&planId!=null&&Number.isInteger(slotIndex)){
   const latest=history.find(s=>s.sets.some(r=>r?.planId===planId));
   if(latest){
    const slot=latest.sets.filter(r=>r?.planId===planId&&r.planSlotIndex===slotIndex);
    if(!slot.length||slot.some(r=>!matches(r,exerciseId)))return 'slot_changed';
    rows=slot;
    const working=rows.filter(r=>!observation.isWarmup(r));
    const count=observation.number(target?.sets);
    if(Number.isInteger(count)&&count>0&&count<=30){
     const expected=Array.from({length:count},(_,i)=>i).filter(i=>!observation.isWarmup(target?.setDetails?.[i]));
     const actual=working.map(r=>r.planSetIndex).sort((a,b)=>a-b);
     if(actual.length!==expected.length||actual.some((v,i)=>!Number.isInteger(v)||v!==expected[i]))return 'incomplete_slot';
    }
   }else if(history.some(s=>s.sets.some(r=>matches(r,exerciseId)&&rowContext(r)!=='legacy')))return 'different_context';
  }else if(strictContext){
   const manual=manualHistory(sessions,exerciseId,now);
   if(manual.reason)return manual.reason;
   if(manual.history.length)rows=manual.history[0].sets;
  }
  if(!rows){
   const latest=history.find(s=>s.sets.some(r=>matches(r,exerciseId)));
   if(!latest)return null;
   rows=latest.sets.filter(r=>matches(r,exerciseId));
  }
  const working=rows.filter(r=>!observation.isWarmup(r));
  if(!working.length)return 'no_working_sets';
  if(working.some(r=>!observation.isTrustedWorking(r)||!observation.validRepetitions(r)||observation.rir(r.rir).status!=='valid'))return 'invalid_observation';
  return null;
 }
 function blockedAdvice(advice,reason){
  const descriptions={
   flag:'Ból, technika lub zmiana sprzętu wymagają ręcznej weryfikacji.',
   assisted:'Ustaw asystę ręcznie — większa pomoc nie oznacza większego obciążenia.',
   recovery:'Trening regeneracyjny — bez automatycznego zwiększania obciążenia.',
   readiness:'Dzisiejsza gotowość ogranicza progresję.',
   invalid_mode:'Nieznany tryb treningu — sprawdź ustawienia.',
   slot_changed:'Ostatnie wykonanie planu nie potwierdza tej pozycji ćwiczenia.',
   incomplete_slot:'Brak kompletu porównywalnych serii na tej pozycji planu.',
   different_context:'Historia pochodzi z innego kontekstu treningowego.',
   no_working_sets:'Ostatnia próba nie zawiera serii roboczych.',
   invalid_observation:'Ostatnia próba zawiera niepełne lub niewiarygodne dane.',
   broad_decline:'Wyniki planu wskazują na spadek wydajności.'
  };
  return {...advice,action:reason==='flag'||reason==='assisted'?'review':'maintain',suggestedWeight:null,reason:descriptions[reason]??'Brak podstaw do automatycznej zmiany obciążenia.',safetyReason:reason};
 }
 return Object.freeze({flagNeedsReview,readinessCaution,equipmentContext,equipmentIdentity,rawEquipmentIdentity,renameEquipment,correctionCandidate,confirmedCorrection,reviewNote,resolveEquipmentNotes,sameEquipment,equipmentHistory,recentFlaggedSession,currentBlock,historyBlock,blockedAdvice,rowContext,contextKey,manualHistory});
});
