'use strict';
const assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const {verifyRelease,treeEntries,surfaceTree}=require('./verify-staging-release.cjs');
const head=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();assert.equal(head,process.env.GITHUB_SHA||head);
assert.deepEqual(verifyRelease(process.cwd(),head),{production:678,preview:389});
const old=new Map(surfaceTree(treeEntries(process.cwd(),'dd3647ec7d94feafeefa9514783b86790e1c089a'),'preview').map(([p,m,h])=>[p,[m,h]]));
const next=new Map(surfaceTree(treeEntries(process.cwd(),head),'preview').map(([p,m,h])=>[p,[m,h]]));
for(const [p,v] of old)if(!["preview/index.html","preview/sw.js","preview/INSTRUKCJA_UZYTKOWNIKA.md","preview/modules/coach-core.js","preview/modules/coach-ui.js","preview/modules/adaptive-volume-core.js","preview/modules/adaptive-volume-ui.js","preview/modules/muscle-stimulus-core.js","preview/modules/analysis-sessions.js"].includes(p))assert.deepEqual(next.get(p),v,p);
console.log('PASS 678 immutable production files; 388 existing preview files, only approved changes and one addition.');
