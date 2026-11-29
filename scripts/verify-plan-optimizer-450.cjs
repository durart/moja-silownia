'use strict';
const assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const {treeEntries,surfaceTree,verifyRelease}=require('./verify-staging-release.cjs');
const cwd=process.cwd(),head=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
assert.equal(head,process.env.GITHUB_SHA||head);
assert.deepEqual(verifyRelease(cwd,head),{production:675,preview:385});
console.log('PASS exact 675 production and 385 preview runtime files.');
