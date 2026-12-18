import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const source = await readFile(new URL('../modules/workout-selectors.js', import.meta.url), 'utf8');
const selectors = await import('data:text/javascript;charset=utf-8,' + encodeURIComponent(source));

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

test('preview classic entrypoint preserves the production selector contract', async () => {
  const {createRequire} = await import('node:module');
  const preview = createRequire(import.meta.url)('../preview/modules/workout-selectors.js');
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
