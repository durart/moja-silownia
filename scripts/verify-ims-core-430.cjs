'use strict';
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {compareSurface,surfaceTree,treeEntries,changedPaths}=require('./verify-staging-release.cjs');
const base='ed30cb10476eb5f4552ae03e1928a590a6d1c02d';
const cwd=process.cwd(),head=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
assert.equal(head,process.env.GITHUB_SHA||head);
assert.equal(compareSurface(cwd,head,base,'production'),668);
const expected=['preview/modules/muscle-stimulus-core.js','preview/modules/muscle-stimulus-groups.js'];
const actual=surfaceTree(treeEntries(cwd,head),'preview');
assert.equal(actual.length,377);
assert.deepEqual(actual.filter(([p])=>!expected.includes(p)),surfaceTree(treeEntries(cwd,base),'preview'));
const allowed=new Set([...expected,'docs/personal-training-coach/4.3.0/design.md','docs/personal-training-coach/4.3.0/mapping-audit.md',
 'docs/personal-training-coach/4.3.0/reference-cases.md','docs/personal-training-coach/4.3.0/core-implementation.md',
 'tests/ims-core.test.cjs','scripts/verify-ims-core-430.cjs','.github/workflows/ims-core-430.yml']);
const diff=changedPaths(cwd,base,head);for(const p of diff)assert.ok(allowed.has(p),'Unexpected change: '+p);
for(const p of expected)assert.ok(diff.includes(p));
console.log('PASS: 668 production blobs/modes unchanged; 375 original preview blobs/modes unchanged; 2 isolated preview modules added.');
