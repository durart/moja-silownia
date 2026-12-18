import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);
const selectors = require('../modules/workout-selectors.js');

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
  const preview = require('../preview/modules/workout-selectors.js');
  const cases = [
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

test('both surfaces load the shared selectors synchronously and cache the same URL', async () => {
  for (const root of ['../','../preview/']){
    const read = file=>readFile(new URL(root+file,import.meta.url),'utf8');
    const [html, worker] = await Promise.all([read('index.html'),read('sw.js')]);
    const src = '<script src="./modules/workout-selectors.js?v=2"></script>';
    assert.equal(html.split(src).length,2,root);
    assert.ok(html.indexOf(src)<html.indexOf('const recoverySnapshot='),root);
    assert.ok(worker.includes("'./modules/workout-selectors.js?v=2'"),root);
    assert.ok(!html.includes("import('./modules/workout-selectors"),root);
  }
  assert.equal(await readFile(new URL('../modules/workout-selectors.js',import.meta.url),'utf8'),
    await readFile(new URL('../preview/modules/workout-selectors.js',import.meta.url),'utf8'));
});
