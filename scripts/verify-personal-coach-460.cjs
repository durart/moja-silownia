'use strict';
const assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const {verifyRelease,treeEntries,surfaceTree}=require('./verify-staging-release.cjs');
const head=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();assert.equal(head,process.env.GITHUB_SHA||head);
assert.deepEqual(verifyRelease(process.cwd(),head),{production:678,preview:388});
const old=new Map(surfaceTree(treeEntries(process.cwd(),'c8c3de97bffa04b550b06cf5b35a0ffcdd59780e'),'preview').map(([p,m,h])=>[p,[m,h]]));
const next=new Map(surfaceTree(treeEntries(process.cwd(),head),'preview').map(([p,m,h])=>[p,[m,h]]));
for(const [p,v] of old)if(!['preview/index.html','preview/sw.js','preview/INSTRUKCJA_UZYTKOWNIKA.md'].includes(p))assert.deepEqual(next.get(p),v,p);
console.log('PASS 678 immutable production files; 385 existing preview files, only approved shell/docs and three additions.');
