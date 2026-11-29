/* Explicit, reversible test-session exclusion. Never infer from duration or set count. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MojaAnalysisSessions=api;})(globalThis,function(){
 'use strict';
 const identity=s=>s&&((typeof s.id==='string'&&s.id.length>0&&s.id.length<=200)||(typeof s.id==='number'&&Number.isSafeInteger(s.id)))&&typeof s.date==='string'&&s.date.length<=64&&Number.isFinite(Date.parse(s.date))?JSON.stringify([s.id,s.date]):null;
 function counts(sessions){const m=new Map();for(const s of sessions){const k=identity(s);if(k!==null)m.set(k,(m.get(k)||0)+1);}return m;}
 function select(sessions){if(!Array.isArray(sessions))return {included:[],excluded:[]};const m=counts(sessions),included=[],excluded=[];for(const s of sessions){const k=identity(s);if(s?.analysisExcluded===true&&k!==null&&m.get(k)===1)excluded.push(s);else included.push(s);}return {included,excluded};}
 function markable(sessions){if(!Array.isArray(sessions))return new Set();const m=counts(sessions);return new Set(sessions.filter(s=>{const k=identity(s);return k!==null&&m.get(k)===1;}));}
 function canMark(sessions,session){const k=identity(session);return Array.isArray(sessions)&&k!==null&&sessions.includes(session)&&counts(sessions).get(k)===1;}
 function change(sessions,session,excluded){if(typeof excluded!=='boolean'||!canMark(sessions,session))return null;return sessions.map(s=>s===session?{...s,analysisExcluded:excluded}:s);}
 return Object.freeze({select,canMark,change,markable});
});
