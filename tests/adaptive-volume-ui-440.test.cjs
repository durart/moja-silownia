'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('ATV candidate registration, versioned cache and production absence',()=>{
 const release=require('./release-surfaces.cjs'),h=read('preview/index.html'),sw=read('preview/sw.js');
 assert.equal((h.match(/id="atvReport"/g)||[]).length,1);assert.ok(h.indexOf('id="atvReport"')>h.indexOf('id="imsReport"'));
 for(const f of ["modules/adaptive-volume-core.js","modules/adaptive-volume-ui.js","styles/adaptive-volume.css"]){assert.ok(h.includes(f+'?v=1'));assert.ok(sw.includes(f+'?v=1'));}
 assert.match(sw,release.cachePattern('preview'));
 if(!require('./release-expectations.json').assetVersions.production['modules/adaptive-volume-core.js']){assert.ok(!read('index.html').includes('atvReport'));assert.ok(!read('sw.js').includes('adaptive-volume'));}
});
test('ATV UI uses text-only DOM, no persistent readiness, no writes/network and safe reason lookup',()=>{
 const s=read('preview/modules/adaptive-volume-ui.js'),ctx=vm.createContext({Intl});
 assert.doesNotMatch(s,/innerHTML|outerHTML|insertAdjacentHTML|localStorage|sessionStorage|fetch\(|XMLHttpRequest|document\.write|eval\(/);assert.match(s,/textContent/);
 vm.runInContext(s,ctx);assert.equal(typeof ctx.MojaAdaptiveVolumeUI.render,'function');
 assert.match(s,/Object\.hasOwn\(o,k\)/);assert.match(s,/i\.readiness\.value='unknown'/);assert.match(s,/Aplikacja nie egzekwuje tego odstępu/);
});
