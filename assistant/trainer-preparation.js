/* Prepare editable workout prescriptions without recording any completed sets. */
(function(root, factory) {
  const progression = typeof module === 'object' && module.exports
    ? require('./assistant-progression.js') : root.MojaAdvisorProgression;
  const timed = typeof module === 'object' && module.exports
    ? require('./timed-preparation.js') : root.MojaTimedPreparation;
  const timedCore = typeof module === 'object' && module.exports
    ? require('../modules/timed-exercise-core.js') : root.MojaTimedExercise;
  const adaptive = typeof module === 'object' && module.exports
    ? require('./adaptive-adapter.js') : root.MojaAdaptiveAdapter;
  const recoveryEngine=typeof module==='object'&&module.exports?require('./adaptive-recovery.js'):root.MojaAdaptiveRecovery;
  const explanation=typeof module==='object'&&module.exports?require('./adaptive-explanation.js'):root.MojaAdaptiveExplanation;
  const intelligent=typeof module==='object'&&module.exports?(typeof require==='function'?require('./intelligent-progression-history.js'):null):root.MojaIntelligentProgressionHistory;
  const api = factory(progression,timed,timedCore,adaptive,recoveryEngine,explanation,intelligent);
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.MojaTrainerPreparation = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function(progression,timed,timedCore,adaptive,recoveryEngine,explanation,intelligent) {
  'use strict';
  const observation=typeof module==='object'&&module.exports?require('../modules/set-observation.js'):globalThis.MojaSetObservation;
  const MAX_SETS = 30;
  const supportedEquipment = new Set(['barbell','dumbbell','dumbbell_light','machine_stack','cable_micro','Sztanga','Hantle','Maszyna','Wyciąg']);
  const safety=typeof module==='object'&&module.exports?require('./recommendation-safety.js'):globalThis.MojaRecommendationSafety;
  const number = value => (typeof value === 'number' || (typeof value === 'string' && value.trim() !== '')) && Number.isFinite(Number(value)) ? Number(value) : null;
  const integer = value => { const n = number(value); return Number.isSafeInteger(n) && n > 0 ? n : null; };
  const weight = value => { const n = number(value); return n !== null && n >= 0 ? n : null; };
  const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
  const warmup = observation.isWarmup;
  function repRange(raw) {
    const text = String(raw ?? '').trim();
    const match = /^(\d+)(?:\s*[-–—]\s*(\d+))?(?:\s*\/\s*(?:strona|noga|ręka))?$/i.exec(text);
    if (!match) return null;
    const min = integer(match[1]), max = integer(match[2] ?? match[1]);
    return min && max && min <= max ? { min, max } : null;
  }
  function targetRepValue(target, index) {
    const detail = target?.setDetails?.[index];
    if (detail?.reps != null && detail.reps !== '') return detail.reps;
    const list = String(target?.reps ?? '').split(/\s*[,;]\s*|\s*\/\s*(?=\d)/);
    return list.length > 1 ? list[index] : target?.reps;
  }
  function targetRange(target, index) {
    return repRange(targetRepValue(target,index));
  }
  // Transfers require complete, explicit working-set goals. Never copy weight, technique or rest.
  function transferableGoal(target) {
    const count=integer(target?.sets);
    if(!count||count>MAX_SETS||target?.setDetails?.length>count)return null;
    const details=Array.from({length:count},(_,i)=>{
      const detail=target.setDetails?.[i];
      const raw=targetRepValue(target,i),range=repRange(raw),rir=number(detail?.rir??target.rir);
      if(!range||range.max>10000||!Number.isInteger(rir)||rir<0||rir>5||detail&&observation.setClass(detail)!=='working')return null;
      return {reps:String(raw).trim().replace(/\s*[-–—]\s*/g,'-'),rir};
    });
    if(details.some(d=>!d))return null;
    return {sets:count,setDetails:details,...(target.strategy?{strategy:target.strategy}:{})};
  }
  function planGoal(plans,exerciseId,count) {
    if(!Array.isArray(plans))return null;
    const matches=plans.flatMap(p=>Array.isArray(p?.exerciseIds)?p.exerciseIds.flatMap((id,i)=>id===exerciseId?[p.targets?.[i]]:[]):[]);
    if(!matches.length)return null;
    const goals=matches.map(transferableGoal);
    if(goals.some(g=>!g)||goals.some(g=>JSON.stringify(g)!==JSON.stringify(goals[0]))||
       count!=null&&goals[0].sets!==count)return null;
    return {...goals[0],goalSource:'other_plan'};
  }
  function effectivePlanTarget(plan, slot, exerciseId, plans) {
    const target=plan?.targets?.[slot];
    if(!target||plan.exerciseIds?.[slot]===exerciseId)return target;
    const count=integer(target.sets);
    return count?planGoal(plans,exerciseId,count)??{sets:target.sets}:{sets:target.sets};
  }
  function transferContext(sessions,exerciseId,planId,slotIndex,target,plans) {
    if(!Array.isArray(plans)||!Array.isArray(sessions)||!transferableGoal(target))return null;
    const scoped=planId!=null&&Number.isInteger(slotIndex);
    const attempts=sessions.filter(s=>s?.sessionMode!=='recovery'&&Array.isArray(s?.sets)&&s.sets.some(r=>r?.exerciseId===exerciseId));
    // Do not skip an invalid observation or an existing exact context for an easier progression.
    if(attempts.some(s=>!Number.isFinite(Date.parse(s.date))||s.sessionMode!=null&&s.sessionMode!=='standard'))return null;
    const exact=r=>scoped?r.planId===planId&&r.planSlotIndex===slotIndex:safety.rowContext(r)==='manual';
    if(scoped&&attempts.some(s=>s.sets.some(r=>r?.exerciseId===exerciseId&&exact(r))))return null;
    const dated=attempts.filter(s=>Date.parse(s.date)<=Date.now()).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
    const latest=dated[0];
    if(!latest||dated.slice(1).some(s=>Date.parse(s.date)===Date.parse(latest.date)))return null;
    const rows=latest.sets.filter(r=>r?.exerciseId===exerciseId);
    if(!rows.length||new Set(rows.map(safety.contextKey)).size!==1||rows.some(r=>observation.setClass(r)!=='working'))return null;
    const row=rows[0],kind=safety.rowContext(row);
    if(kind==='manual')return {planId:null,slotIndex:null,kind};
    if(kind!=='plan'||scoped&&row.planId===planId)return null;
    const donors=plans.filter(p=>p?.id===row.planId);
    if(donors.length!==1)return null;
    const donor=donors[0];
    // A saved substitution identifies the exercise through its actual rows, not
    // through the current exercise or goal configured at the donor plan slot.
    if(donor.exerciseIds?.[row.planSlotIndex]!==exerciseId){
      if(!donor.exerciseIds?.[row.planSlotIndex])return null;
      const goal=planGoal(plans,exerciseId,target.sets);
      return goal&&JSON.stringify(transferableGoal(goal))===JSON.stringify(transferableGoal(target))
        ?{planId:row.planId,slotIndex:row.planSlotIndex,kind,swapped:true}:null;
    }
    const goal=transferableGoal(donor.targets?.[row.planSlotIndex]);
    if(!goal||JSON.stringify(goal)!==JSON.stringify(transferableGoal(target)))return null;
    return {planId:row.planId,slotIndex:row.planSlotIndex,kind};
  }
  // Display explicit plan targets only, never infer a prescription from historical repetitions.
  function repetitionGoal(target) {
    const count=integer(target?.sets)??(Array.isArray(target?.setDetails)?target.setDetails.length:0);
    const label=raw=>{
      const range=repRange(raw);
      return range&&range.max<=10000?String(raw).trim():null;
    };
    if(count<1||count>MAX_SETS)return label(target?.reps)?label(target.reps)+' powt.':null;
    const values=Array.from({length:count},(_,i)=>label(targetRepValue(target,i)));
    if(values.every(v=>v===null))return null;
    if(values.every(v=>v===values[0]))return values[0]+' powt.';
    return values.map(v=>v??'brak celu').join(' / ')+' powt. (wg serii)';
  }
  function validRows(session, id) {
    return (Array.isArray(session?.sets) ? session.sets : []).filter(row =>
      row?.exerciseId === id && observation.isReliable(row) && observation.validRepetitions(row) && ['working','warmup'].includes(observation.setClass(row)));
  }
  function historyFor(sessions, id, context) {
    const source=(Array.isArray(sessions)?sessions:[]).filter(s=>typeof s?.date==='string'&&Number.isFinite(Date.parse(s.date))&&Date.parse(s.date)<=Date.now()&&(s.sessionMode==null||s.sessionMode==='standard'||s.sessionMode==='recovery'));
    const scoped=context.planId!=null&&Number.isInteger(context.slotIndex);
    const matches=row=>row?.exerciseId===id&&(scoped?row.planId===context.planId&&row.planSlotIndex===context.slotIndex:row.planId==null&&row.planSlotIndex==null);
    const hasExact=scoped&&source.some(s=>Array.isArray(s?.sets)&&s.sets.some(matches));
    // Recovery-only exact rows must not hide a standard reference from another context.
    const hasExactStandard=scoped&&source.some(s=>s.sessionMode!=='recovery'&&Array.isArray(s?.sets)&&s.sets.some(matches));
    return source
      .filter(s => typeof s?.date === 'string' && Number.isFinite(Date.parse(s.date)) && Date.parse(s.date)<=Date.now())
      .map(s => {
        let sets = validRows(s, id);
        if(!scoped){
          const keys=new Set(sets.map(safety.contextKey));
          if(keys.size>1||keys.has('ambiguous'))sets=[];
        }else if(s.sessionMode==='recovery'?hasExact:hasExactStandard)sets=sets.filter(matches);
        else if (context.planId != null && Number.isInteger(context.slotIndex)) {
          const samePlan = sets.filter(row => row.planId === context.planId);
          if (samePlan.length) sets = samePlan.filter(row => row.planSlotIndex === context.slotIndex);
          else if (new Set(sets.map(safety.contextKey)).size > 1||sets.some(row=>safety.rowContext(row)==='ambiguous')) sets = [];
        }
        if (sets.length && sets.every(row => Number.isInteger(row.planSetIndex)) && new Set(sets.map(row=>row.planSetIndex)).size===sets.length) sets.sort((a,b)=>a.planSetIndex-b.planSetIndex);
        else if (sets.length && sets.every(row => Number.isInteger(row.manualSetIndex)) && new Set(sets.map(row=>row.manualSetIndex)).size===sets.length) sets.sort((a,b)=>a.manualSetIndex-b.manualSetIndex);
        return { ...s, sets };
      })
      .filter(s => s.sets.some(row => !warmup(row)))
      .sort((a,b) => Date.parse(b.date) - Date.parse(a.date));
  }
  // The chosen equipment/plan determines the evidence before any recommendation is made.
  function collectPreparationEvidence({sessions,exercise,target,sessionMode,planId,slotIndex,plans,legacyActive,acrossPlans}) {
    const scoped=planId!=null&&Number.isInteger(slotIndex);
    const mergedHistory=acrossPlans&&sessionMode==='standard'&&!legacyActive;
    const matchedSessions=mergedHistory?safety.equipmentHistory(sessions,exercise):sessions;
    const allHistory=historyFor(matchedSessions,exercise.id,{planId:null,slotIndex:null});
    const latest=allHistory.find(s=>s.sessionMode!=='recovery');
    const latestKind=latest?.sets?.[0]?safety.rowContext(latest.sets[0]):null;
    if(!scoped&&!target&&latestKind==='plan')target=planGoal(plans,exercise.id,latest.sets.length);
    // Compare newer normal free work on return to a plan. The exact IPE
    // adapter below still validates the original rows, indices and equipment.
    const manualReturn=scoped&&sessionMode==='standard'&&!legacyActive&&latestKind==='manual'&&!!transferableGoal(target);
    const history=mergedHistory||!scoped||manualReturn?allHistory:historyFor(sessions,exercise.id,{planId,slotIndex});
    const standard=history.filter(s=>s.sessionMode!=='recovery');
    // Reference rows may come from another workout; they do not authorize load progression.
    const comparable=scoped?history:safety.manualHistory(sessions,exercise.id).history;
    const evidence=mergedHistory?standard:scoped?history:comparable.map(s=>({...s,sets:validRows(s,exercise.id)}));
    const recovery = history.filter(s => s.sessionMode === 'recovery');
    const isRecovery = sessionMode === 'recovery';
    const reference = isRecovery ? (recovery[0] ?? standard[0]) : standard[0];
    const prior = reference?.sets??[];
    const mismatchedEquipment=mergedHistory&&!prior.length&&historyFor(sessions,exercise.id,{planId:null,slotIndex:null}).some(s=>s.sessionMode!=='recovery');
    const workingPrior=prior.filter(r=>!warmup(r));
    const standardRows = standard[0]?.sets ?? [];
    return {target,scoped,mergedHistory,matchedSessions,manualReturn,standard,comparable,evidence,recovery,isRecovery,
      reference,prior,mismatchedEquipment,workingPrior,standardRows};
  }
  // Format the decided result; presentation never chooses a weight or repetition target.
  function describeManagedDecision({changes,caution,blockedReason,suppressProgression,changedDraft,block,review}) {
    const reasons={invalid_target:'Ustal zakres powtórzeń i docelowy RIR każdej serii.',reference_only:'Historia jest tylko punktem odniesienia.',invalid_observation:'Brak kompletnych wiarygodnych danych serii.',stale_history:'Ostatnie wykonanie jest starsze niż 42 dni.',duplicate_date:'Niejednoznaczna data treningu.',invalid_date:'Nieprawidłowa data w historii.',different_context:'Historia pochodzi z innego kontekstu.',incomplete_slot:'Brakuje kompletu serii.',invalid_indices:'Niejednoznaczne indeksy serii.',invalid_structure:'Struktura obciążeń nie odpowiada strategii.',engine_unavailable:'Silnik progresji jest niedostępny.'};
    return changes.length?changes.map(d=>'Seria '+(d.index+1)+': '+d.weight+' kg × '+d.reps+(d.tentative?' (ostrożna propozycja)':'')).join(' · '):
        caution?blockedReason:suppressProgression?'Automatyczna progresja wymaga włączonego uzupełniania ciężaru i powtórzeń.':changedDraft?'Zmienił się kontekst bieżących serii. Bez dodatkowej progresji.':reasons[block]??(review?'Sprawdź wynik poza zakresem docelowym.':'Zachowuję parametry serii; brak podstaw do bezpiecznej zmiany.');
  }
  const readinessCaution=safety.readinessCaution;
  function prepare({sessions, exercise, target = null, sessionMode = 'standard', preWorkout, activeFlag, planId, slotIndex, plan, plans, adaptiveRecovery = false, protectedRows = [], manualSetCount = false, suppressProgression = false, legacyActive = false, acrossPlans = globalThis.MojaExerciseWideProgression === true} = {}) {
    if (!exercise?.id) return { rows: [], reason: 'missing_exercise' };
    if (timedCore?.measurementType(exercise)==='duration') return timed.prepare({sessions,exercise,target,sessionMode,activeFlag,planId,slotIndex,cautionToday:readinessCaution(preWorkout)});
    const evidenceContext=collectPreparationEvidence({sessions,exercise,target,sessionMode,planId,slotIndex,plans,legacyActive,acrossPlans});
    target=evidenceContext.target;
    const {scoped,mergedHistory,matchedSessions,manualReturn,standard,comparable,evidence,recovery,isRecovery,
      reference,prior,mismatchedEquipment,workingPrior,standardRows}=evidenceContext;
    const bodyweight = /^(?:masa ciała|ciężar własny|bodyweight|bez obciążenia)$/i.test(String(exercise.equipmentType ?? exercise.equipment ?? ''));
    const equipment = exercise.equipmentType ?? exercise.equipment;
    const assisted=observation.isAssistedLoad(exercise);
    const equipmentType = !assisted&&supportedEquipment.has(equipment) ? equipment : 'unknown';
    const count = clamp(integer(target?.sets) ?? (Array.isArray(target?.setDetails) && target.setDetails.length ? target.setDetails.length : null) ?? (prior.length || (target || Number.isInteger(slotIndex) ? 3 : 1)), 1, MAX_SETS);
    const overall = repRange(target?.reps);
    // A free workout uses the last demonstrated rep range, not a universal 8–12 goal.
    const topRows = standardRows.filter(row => !warmup(row));
    const topWeight = topRows.length ? Math.max(...topRows.map(row => Number(row.weight))) : null;
    const topReps = topRows.filter(row => Number(row.weight) === topWeight).map(row => Number(row.reps));
    const inferred = topReps.length ? { min: Math.min(...topReps), max: Math.max(...topReps) } : { min: 8, max: 12 };
    const range = overall ?? inferred;
    const plannedRir = number(target?.rir);
    const explicitRir = plannedRir !== null && Number.isInteger(plannedRir) && plannedRir >= 0 && plannedRir <= 5;
    const explicitWarmup = observation.isWarmup;
    const expectedWorkingSets = count - Array.from({length: count}, (_, i) => target?.setDetails?.[i]).filter(explicitWarmup).length;
    const uniformTargets = Array.from({length: count}, (_, i) => i).filter(i => !explicitWarmup(target?.setDetails?.[i])).every(i => {
      const rowRange = targetRange(target, i);
      return rowRange?.min === overall?.min && rowRange?.max === overall?.max &&
        number(target?.setDetails?.[i]?.rir ?? target?.rir) === plannedRir;
    });
    let advice = progression.suggest(evidence, exercise.id, { exercise,minReps: range.min, maxReps: range.max, equipmentType, equipmentStepKg: exercise.equipmentStepKg,
      ...(explicitRir ? {targetRir: plannedRir, expectedWorkingSets: overall && uniformTargets ? expectedWorkingSets : 0} : {}) });
    const flaggedSession = mergedHistory?safety.recentFlaggedSession(matchedSessions,exercise.id):(Array.isArray(sessions) ? sessions : []).filter(s => typeof s?.date === 'string' && Number.isFinite(Date.parse(s.date)) && (s.exerciseNotes?.[exercise.id] || validRows(s,exercise.id).length)).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)).slice(0,5).find(s => safety.flagNeedsReview(s.exerciseNotes?.[exercise.id]?.flag));
    const recentFlag=!!flaggedSession;
    const broadDecline = plan?.id === planId && adaptive?.assessPlan({sessions,plan})?.status === 'broad_decline';
    const currentRestriction=safety.currentBlock({exercise,sessionMode,preWorkout,activeFlag});
    const contextRestriction=safety.historyBlock({sessions:matchedSessions,exerciseId:exercise.id,planId,slotIndex,target,strictContext:!mergedHistory});
    const referenceRestriction=!mergedHistory&&!scoped&&standard.length&&comparable.length&&standard[0].date!==comparable[0].date?'different_context':null;
    const transfer=mergedHistory?null:manualReturn?{planId:null,slotIndex:null,kind:'manual'}:
      !legacyActive&&!isRecovery&&['different_context','slot_changed'].includes(contextRestriction??referenceRestriction)
      &&(contextRestriction!=='slot_changed'||target?.goalSource==='other_plan')?transferContext(sessions,exercise.id,planId,slotIndex,target,plans):null;
    const restriction=recentFlag?'flag':currentRestriction??(mismatchedEquipment?'equipment_review':null)??(transfer?null:contextRestriction??referenceRestriction)??(broadDecline?'broad_decline':null);
    const caution=restriction!==null;
    if(restriction)advice=safety.blockedAdvice(advice,restriction);
    const hasTimedTarget = /\b(?:s|sek\.?|sekund|min\.?|maks\.?)\s*$/i.test(String(target?.reps ?? ''));
    // Explicit indexed history never falls back to legacy escalation when the strict adapter rejects it.
    const indexedHistory=(Array.isArray(sessions)?sessions:[]).some(s=>Array.isArray(s?.sets)&&s.sets.some(r=>r&&((String(r.exerciseId)===String(exercise.id)&&safety.rowContext(r)!=='legacy')||(scoped&&r.planId===planId))));
    // Only the explicitly restored pre-draft workout UI may use the established 4.1.3 confirmation path.
    const managed=legacyActive!==true&&!assisted&&!bodyweight&&!hasTimedTarget&&!isRecovery&&indexedHistory;
    const exactReference=managed&&prior.length&&prior.every(r=>scoped?r.planId===planId&&r.planSlotIndex===slotIndex&&Number.isInteger(r.planSetIndex):safety.rowContext(r)==='manual');
    const explicitClasses=Array.from({length:count},(_,i)=>target?.setDetails?.[i]).some(d=>d?.setType!=null||d?.type!=null);
    const previousAt=i=>{
      if(!mergedHistory)return exactReference?prior.find(r=>r[scoped?'planSetIndex':'manualSetIndex']===i):prior[i];
      if(!managed||!target)return prior[i];
      if(!explicitClasses&&prior.length===count)return prior[i];
      if(explicitWarmup(target?.setDetails?.[i]))return prior[i]&&warmup(prior[i])?prior[i]:null;
      const ordinal=i-Array.from({length:i},(_,j)=>target?.setDetails?.[j]).filter(explicitWarmup).length;
      return workingPrior[ordinal];
    };
    const mayIncrease = !managed && !isRecovery && !caution && !hasTimedTarget && advice.action === 'consider_increase' && Number.isFinite(advice.suggestedWeight) && (overall !== null || target?.reps == null || target?.reps === '');
    const rows = Array.from({length: count}, (_, i) => {
      const detail = target?.setDetails?.[i];
      const previous = previousAt(i);
      const plannedRir = number(detail?.rir ?? target?.rir);
      const targetRir = plannedRir !== null && Number.isInteger(plannedRir) && plannedRir >= 0 && plannedRir <= 5 ? plannedRir : 2;
      const hasExplicitClass=detail?.setType!=null||detail?.type!=null;
      const isWarmup=hasExplicitClass?warmup(detail):warmup(previous);
      const range = targetRange(target, i);
      let kg = weight(previous?.weight) ?? weight(detail?.weight) ?? weight(target?.weight);
      let reps = isWarmup && previous && !detail?.reps ? integer(previous.reps) : range ? (previous ? Math.min(Number(previous.reps),range.max) : range.min) : integer(previous?.reps);
      if (hasTimedTarget || (detail?.reps != null && !range)) reps = null;
      if (bodyweight && kg === null) kg = 0;
      if (assisted) { kg=null; }
      else if (recentFlag || safety.flagNeedsReview(activeFlag) || mismatchedEquipment) { if (!bodyweight) kg = null; }
      else if (isRecovery && kg !== null && kg > 0) {
        const normal = weight(standardRows[i]?.weight);
        // Do not invent equipment-compatible weights when no recovery reference exists.
        if (adaptiveRecovery === true && !recovery.length && !isWarmup && equipmentType!=='unknown' && normal!==null && normal>0) {
          const config=progression.EQUIPMENT_CONFIG[progression.resolveEquipmentType(equipmentType,normal)];
          const step=number(exercise.equipmentStepKg)??config?.step;
          kg=recoveryEngine?.prescribe({rows:[{setType:'W',weight:normal,reps:integer(standardRows[i]?.reps)}],step})?.[0]?.weight??null;
        } else if ((!recovery.length && !isWarmup) || !previous || (normal !== null && kg > normal)) kg = null;
      } else if (!managed && !caution && !isRecovery && !isWarmup && previous && advice.action === 'consider_decrease' && Number.isFinite(advice.suggestedWeight) && Number(previous.weight) === advice.weight) {
        kg = advice.suggestedWeight;
        if (range) reps = range.min;
      } else if (mayIncrease && !isWarmup && previous && Number(previous.weight) === advice.weight) {
        kg = advice.suggestedWeight;
        if (range) reps = range.min;
        else reps = Math.min(Number(previous.reps), inferred.min);
      } else if (!managed && !caution && !isRecovery && !isWarmup && previous && Number.isInteger(number(previous.rir)) && number(previous.rir) <= 5 && number(previous.rir) >= (explicitRir ? targetRir + 1 : 2) && advice.action !== 'review' && (range ? Number(previous.reps) < range.max : !target && Number(previous.reps) < 30)) {
        // Progress repetitions from actual performance; never force a missed lower goal.
        reps = Math.min(range?.max ?? 30, Number(previous.reps) + 1);
      }
      if (!previous && !range && !hasTimedTarget) reps = null;
      return { weight: kg, reps, setType: isWarmup ? 'R' : 'W', targetRir: isWarmup || isRecovery ? 4 : targetRir };
    });
    const targets = rows.flatMap((row,index) => {
      if (row.setType !== 'W') return [];
      let range = targetRange(target,index);
      let rir = number(target?.setDetails?.[index]?.rir ?? target?.rir);
      if(!target&&!scoped&&(mergedHistory?managed:exactReference)){
        const previous=previousAt(index);
        const reps=prior.filter(r=>!warmup(r)&&Number(r.weight)===Number(previous?.weight)).map(r=>integer(r.reps)).filter(n=>n!==null);
        if(reps.length){range={min:Math.min(...reps),max:Math.max(...reps)};rir=row.targetRir;}
      }
      return [{ ...range, rir, index }];
    });
    let applied=false;
    if(managed){
      // Strict plan/slot identity; an extra manual exercise in an active plan is still manual.
      const input={sessions,exercise,target,targets,planId:transfer?transfer.planId:scoped?planId:null,slotIndex:transfer?transfer.slotIndex:scoped?slotIndex:null,
        sessionMode,preWorkout,activeFlag,broadDecline:!!broadDecline,safetyCleared:true,resolveUniform:true,strategy:target?.strategy,acrossPlans:mergedHistory};
      let candidate=!caution&&intelligent?intelligent.evaluate(input):null;
      if(transfer&&candidate?.status==='ready'){
        const aligned=candidate.recommendations.every(d=>{
          const previous=previousAt(d.index);
          return previous&&Number(previous.weight)===d.previous.weight&&Number(previous.reps)===d.previous.reps&&observation.rir(previous.rir).value===d.previous.rir;
        });
        if(!aligned)candidate={status:'blocked',reason:'different_context',recommendations:[]};
        else {
          // Cross-context loads need two confirmed goal performances, not merely two observations.
          // Manual source has no recorded goal; explicit equipment increment is also required.
          const step=number(exercise.equipmentStepKg);
          const wantsLoad=candidate.recommendations.some(d=>d.action==='increase_weight');
          const samples=wantsLoad&&transfer.kind==='plan'&&!transfer.swapped&&step>0?intelligent.collect(input).samples:[];
          const confirmed=d=>{
            const i=targets.findIndex(t=>t.index===d.index),goal=targets[i];
            return samples.length>=2&&samples.slice(0,2).every(sample=>{
              const r=sample[i];
              return r&&Number(r.reps)===goal.max&&observation.rir(r.rir).value>=Math.max(2,goal.rir);
            });
          };
          const uniformConfirmed=!candidate.uniform||candidate.recommendations.every(d=>d.action!=='increase_weight'||confirmed(d));
          candidate={...candidate,recommendations:candidate.recommendations.map(d=>d.action==='increase_weight'&&
            (transfer.kind!=='plan'||!(step>0)||d.tentative===true||!confirmed(d)||!uniformConfirmed)?
            {...d,action:'hold',reason:transfer.kind!=='plan'||!(step>0)?'equipment_review':'confirm_target',weight:d.previous.weight,reps:d.previous.reps,tentative:false}:d)};
        }
      }
      if(mergedHistory&&candidate?.status==='ready'&&!candidate.recommendations.every(d=>{
        const previous=previousAt(d.index);
        return previous&&Number(previous.weight)===d.previous.weight&&Number(previous.reps)===d.previous.reps&&observation.rir(previous.rir).value===d.previous.rir;
      }))candidate={status:'blocked',reason:'invalid_observation',recommendations:[]};
      const referenceRow=workingPrior[0];
      const recordedContext=referenceRow?safety.rowContext(referenceRow):null;
      const historySource=!mergedHistory?transfer?.kind:recordedContext==='plan'&&(!scoped||referenceRow.planId!==planId)?'plan':recordedContext==='manual'&&scoped?'manual':null;
      const block=restriction??candidate?.reason??(candidate?'':'engine_unavailable');
      const changedDraft=suppressProgression||manualSetCount||protectedRows.some((p,i)=>{
        if(!p)return false;
        if(!p.completed)return true;
        const prior=previousAt(i);
        return !prior||Number(p.weight)!==Number(prior.weight)||Number(p.reps)!==Number(prior.reps)||observation.setClass(p)!==observation.setClass(prior)||
          (!warmup(prior)&&(observation.rir(p.rir).status!=='valid'||observation.rir(p.rir).value<(rows[i]?.targetRir??2)));
      });
      const decisions=[];
      if(candidate?.status==='ready'&&!caution){
        for(const next of candidate.recommendations){
          const i=next.index;
          if(!rows[i]||rows[i].weight===null||protectedRows[i])continue;
          const change=next.action.startsWith('increase_')&&!changedDraft;
          const action=change?next.action:next.action==='review'?'review':'hold';
          const baseWeight=rows[i].weight,baseReps=rows[i].reps;
          if(change){rows[i]={...rows[i],weight:next.weight,reps:next.reps};applied=true;}
          const why=changedDraft&&next.action.startsWith('increase_')?(suppressProgression?'preferences_disabled':'draft_context_changed'):next.reason;
          decisions.push({index:i,action,reason:why,weight:rows[i].weight,reps:rows[i].reps,baseWeight,baseReps,previous:next.previous,goal:next.goal,observations:candidate.observations,tentative:change&&next.tentative===true});
          if(explanation)rows[i].explanation=explanation.explain({reason:action==='hold'?'maintain':action,observations:candidate.observations,comparable:true});
        }
      }
      const {weight,lastWeight,lastTopWeight,lastTopReps,bestWeight,sessionCount,lastDate}=advice;
      const changes=decisions.filter(d=>d.action.startsWith('increase_'));
      const review=decisions.some(d=>d.action==='review');
      const reason=describeManagedDecision({changes,caution,blockedReason:advice.reason,suppressProgression,changedDraft,block,review});
      // A verified starting load is not an increase. Recording or editing one set
      // must not replace the other planned sets with unrelated historical loads.
      // Keep structural changes, preferences, and safety restrictions independent.
      const referenceRows=block==='different_set_count'&&!manualSetCount&&!suppressProgression&&!caution?workingPrior.filter(r=>
        observation.isTrustedWorking(r)&&Number(r.weight)>0&&integer(r.reps)!==null&&observation.rir(r.rir).status==='valid'
      ).map(r=>({weight:Number(r.weight),reps:Number(r.reps),rir:observation.rir(r.rir).value})):[];
      const equipmentBaseline=[];
      let equipmentBaselineStrained=false;
      if(referenceRows.length&&uniformTargets&&explicitRir){
        const baseline=referenceRows.filter(r=>r.reps>=range.min&&r.reps<=range.max&&r.rir>=plannedRir)
          .sort((a,b)=>a.weight-b.weight||Math.abs(a.rir-plannedRir)-Math.abs(b.rir-plannedRir))[0];
        if(baseline)equipmentBaselineStrained=protectedRows.some(p=>p?.completed===true&&
          observation.isTrustedWorking(p)&&observation.number(p.weight)>0&&Number(p.weight)<=baseline.weight&&
          observation.rir(p.rir).status==='valid'&&observation.rir(p.rir).value<plannedRir);
        if(baseline)for(let i=0;i<rows.length;i++){
          const detail=target?.setDetails?.[i];
          if(rows[i].setType==='W'&&number(detail?.weight)===null&&number(target?.weight)===null&&Number.isFinite(baseline.weight)){
            rows[i]={...rows[i],weight:baseline.weight,reps:range.min};
            equipmentBaseline.push({index:i,weight:baseline.weight,reps:range.min,rir:plannedRir});
          }
        }
      }
      advice={action:changes.some(d=>d.action==='increase_weight')?'consider_increase':changes.length?'increase_reps':review||advice.action==='review'?'review':'maintain',
        reason,...(referenceRows.length?{equipmentReference:referenceRows,equipmentBaseline,...(equipmentBaselineStrained?{equipmentBaselineStrained:true}:{}),equipmentTargets:targets}:{}),...(historySource&&candidate?.status==='ready'?{historySource}:{}),...(!changes.length?{suggestedWeight:null}:{}),weight,lastWeight,lastTopWeight,lastTopReps,bestWeight,sessionCount,lastDate,ipeVersion:'ipe-1',decisions,structure:candidate?.structure??null,uniform:candidate?.uniform===true,ipeBlock:block||null};
      // A multi-series decision has no single suggestedWeight: the old bulk-apply action must not run.
    }
    // Show trustworthy results from another plan even when the goals cannot be
    // compared for automatic progression. Do not prescribe a heavier load.
    if(scoped&&managed&&(mergedHistory?['different_context','invalid_observation'].includes(advice.ipeBlock)&&!caution:restriction==='different_context')&&!protectedRows.some(Boolean)&&!manualSetCount&&Date.now()-Date.parse(reference?.date)<=42*86400000&&new Set(prior.map(safety.contextKey)).size===1){
      const samples=rows.flatMap((draft,index)=>{
        const previous=previousAt(index);
        if(draft.setType!=='W'||!previous||safety.rowContext(previous)!=='plan'||previous.planId===planId||
          weight(previous.weight)===null||Number(previous.weight)<=0||
          integer(previous.reps)===null||observation.rir(previous.rir).status!=='valid')return [];
        return [{index,weight:Number(previous.weight),reps:Number(previous.reps),rir:Number(previous.rir)}];
      });
      if(samples.length)advice={...advice,crossPlanReference:samples};
    }
    if(restriction==='flag')advice={...advice,reviewSource:safety.flagNeedsReview(activeFlag)
      ?{flag:activeFlag,date:null}:{flag:flaggedSession.exerciseNotes[exercise.id].flag,date:flaggedSession.date}};
    // Only remove a trailing working-set suffix; never shift original plan indices.
    if(adaptiveRecovery === true && isRecovery && !recentFlag && !safety.flagNeedsReview(activeFlag) && !bodyweight && !hasTimedTarget && equipmentType!=='unknown' && standardRows.length && rows.every(r=>r.weight!==null)){
      const working=rows.filter(r=>r.setType==='W').length;
      let remove=working-Math.ceil(working*0.75);
      while(remove>0&&rows.at(-1)?.setType==='W'){rows.pop();remove--;}
    }
    return { rows, advice, safetyReason:restriction, action: advice.action, reason: assisted || recentFlag || safety.flagNeedsReview(activeFlag) ? 'review' : isRecovery ? 'recovery' : restriction==='readiness' || restriction==='broad_decline' ? 'readiness' : restriction ? 'context_review' : applied || mayIncrease || advice.action === 'consider_decrease' ? 'progression' : reference ? 'history' : 'plan' };
  }
  return Object.freeze({ prepare, repRange, repetitionGoal, effectivePlanTarget, readinessCaution, isTimedExercise:exercise=>timedCore?.measurementType(exercise)==='duration' });
});
