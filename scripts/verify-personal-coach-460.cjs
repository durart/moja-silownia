'use strict';
const assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const {verifyRelease,treeEntries,surfaceTree}=require('./verify-staging-release.cjs');
const head=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();assert.equal(head,process.env.GITHUB_SHA||head);
assert.deepEqual(verifyRelease(process.cwd(),head),{production:678,preview:390});
const old=new Map(surfaceTree(treeEntries(process.cwd(),'70d4e9e8a25b3aff3352ed2e58c5c18aeee20005'),'preview').map(([p,m,h])=>[p,[m,h]]));
const next=new Map(surfaceTree(treeEntries(process.cwd(),head),'preview').map(([p,m,h])=>[p,[m,h]]));
for(const [p,v] of old)if(!["preview/index.html","preview/sw.js","preview/INSTRUKCJA_UZYTKOWNIKA.md","preview/modules/coach-core.js","preview/modules/coach-ui.js","preview/modules/coach-context-safety.js","preview/styles/coach.css"].includes(p))assert.deepEqual(next.get(p),v,p);
console.log('PASS 678 immutable production files; 389 existing preview files, only approved changes and one addition.');
