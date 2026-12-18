import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);
const selectors = require('../modules/workout-selectors.js');
const preview = require('../preview/modules/workout-selectors.js');

test('returns last completed sets and ignores malformed history entries', () => {
  const sessions = [null, { sets: null }, { sets: [{ exerciseId: 'bench', reps: 8 }] }];
  assert.deepEqual(selectors.selectLastSets(sessions, 'bench'), [{ exerciseId: 'bench', reps: 8 }]);
  assert.deepEqual(selectors.selectLastSets(null, 'bench'), []);
});

test('normalizes exercise ids without duplicates or invalid catalog entries', () => {
  assert.deepEqual(selectors.normalizeExtraExerciseIds(['bench', 'bench', 'missing', 4], [null, { id: 'bench' }]), ['bench']);
  assert.deepEqual(selectors.normalizeExtraExerciseIds(['bench'], null), []);
});

test('reports missing exercise safely when catalog is unavailable', () => {
  assert.equal(selectors.selectPlanExtraStatus('bench', { id: 'p' }, null, [], []), 'missing-exercise');
  assert.equal(selectors.selectPlanExtraStatus('bench', null, [], [], []), 'no-plan');
});

test('both shipped entrypoints share the same pure selector contract', () => {
  const cases = [
    ['selectPlanSetRows', [[{exerciseId:'bench', weight:20},{exerciseId:'bench', planSlotIndex:1, planSetIndex:2}], 'bench', 1, 'plan', ['row','bench']]],
    ['selectManualSetRows', [[{exerciseId:'bench', weight:20},{exerciseId:'bench', manualSetIndex:2}], 'bench']],
    ['selectLastSets', [[null, {sets: []}, {sets: [{exerciseId: 'bench', weight: 20}]}, {sets: [{exerciseId: 'bench', weight: 30}]}], 'bench']],
    ['normalizeExtraExerciseIds', [['bench','row','bench','unknown',42], [null,{id:'bench'},{id:'row'}]]],
    ['selectEffectivePlanExerciseIds', [{exerciseIds:['bench','row','curl']}, [1], {0:'press',1:'squat'}]],
    ...[
      ['bench',{id:'a'},[{id:'bench'}],['bench'],['bench']],
      ['bench',{id:'a'},[{id:'bench'}],[],['bench']],
      ['bench',{id:'a'},[{id:'bench'}],[],[]],
      ['unknown',{id:'a'},[{id:'bench'}],[],[]],
      ['bench',null,[],[],[]]
    ].map(args=>['selectPlanExtraStatus',args])
  ];
  for (const [name,args] of cases){
    const snapshot=structuredClone(args);
    assert.deepEqual(preview[name](...args),selectors[name](...args),name);
    assert.deepEqual(args,snapshot,name+' must not change its inputs');
  }
});

test('each surface loads its approved selectors synchronously and caches that URL', async () => {
  for (const root of ['../','../preview/']){
    const read = file=>readFile(new URL(root+file,import.meta.url),'utf8');
    const [html, worker] = await Promise.all([read('index.html'),read('sw.js')]);
    const url = './modules/workout-selectors.js?v=3';
    const src = '<script src="'+url+'"></script>';
    assert.equal(html.split(src).length,2,root);
    assert.ok(html.indexOf(src)<html.indexOf('const recoverySnapshot='),root);
    assert.ok(worker.includes("'"+url+"'"),root);
    assert.ok(!html.includes("import('./modules/workout-selectors"),root);
  }

});

test('planned layout preserves holes, repeat slots and original identities, and reports legacy repairs', () => {
  const priorPlan={exerciseId:'press',planId:'old',planSlotIndex:0,planSetIndex:0};
  const second={exerciseId:'press',planId:'current',planSlotIndex:2,planSetIndex:0};
  const indexed={exerciseId:'press',planId:'current',planSlotIndex:0,planSetIndex:2};
  const legacy={exerciseId:'press'};
  const collision={exerciseId:'press',planId:'current',planSlotIndex:0,planSetIndex:2};
  const active=[priorPlan,second,indexed,legacy,collision].map(Object.freeze);
  const slots=['press',null,'press'];
  const first=preview.selectPlanSetRows(active,'press',0,'current',slots);
  assert.equal(first.rows.length,4);
  assert.equal(first.rows[0],legacy);
  assert.equal(1 in first.rows,false);
  assert.equal(first.rows[2],indexed);
  assert.equal(first.rows[3],collision);
  assert.deepEqual(first.repairs,[[legacy,{planSlotIndex:0,planId:'current',planSetIndex:0}]]);
  assert.deepEqual(preview.selectPlanSetRows(active,'press',2,'current',slots),{rows:[second],repairs:[]});
  assert.deepEqual(preview.selectPlanSetRows(active,'press',1,'current',slots),{rows:[],repairs:[]});
  assert.deepEqual(preview.selectPlanSetRows(active,'press',undefined,'current',slots),{rows:active,repairs:[]});
});

test('manual layout preserves undo holes and fills only missing indices without touching saved rows', () => {
  const other=Object.freeze({exerciseId:'row',manualSetIndex:0});
  const indexed=Object.freeze({exerciseId:'press',manualSetIndex:1});
  const duplicate=Object.freeze({exerciseId:'press',manualSetIndex:1});
  const late=Object.freeze({exerciseId:'press',manualSetIndex:4});
  const legacy=Object.freeze({exerciseId:'press'});
  const {rows,repairs}=preview.selectManualSetRows([other,indexed,duplicate,late,legacy],'press');
  assert.equal(rows[0],legacy);
  assert.equal(rows[1],indexed);
  assert.equal(rows[2],duplicate);
  assert.equal(3 in rows,false);
  assert.equal(rows[4],late);
  assert.deepEqual(repairs,[[legacy,{manualSetIndex:0}]]);
});

test('replacement layout accepts the effective exercise without assigning the replaced exercise', () => {
  const original=Object.freeze({exerciseId:'original',planSlotIndex:1,planSetIndex:0});
  const substitute=Object.freeze({exerciseId:'press',planSlotIndex:1,planSetIndex:0});
  const slots=preview.selectEffectivePlanExerciseIds({exerciseIds:['row','original']},[0],{1:'press'});
  assert.deepEqual(preview.selectPlanSetRows([original,substitute],'press',1,'current',slots),{rows:[substitute],repairs:[]});
  assert.deepEqual(preview.selectPlanSetRows([original,substitute],'original',1,'current',slots),{rows:[],repairs:[]});
});
