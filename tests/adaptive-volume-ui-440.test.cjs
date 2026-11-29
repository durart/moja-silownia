'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('ATV candidate registration, versioned cache and environment separation',()=>{
 const release=require('./release-surfaces.cjs');
 for(const [surface,config] of Object.entries(release.surfaces)){
 const prefix=surface==='preview'?'preview/':'',h=read(prefix+'index.html'),sw=read(prefix+'sw.js');
 assert.equal((h.match(/id="atvReport"/g)||[]).length,1);assert.ok(h.indexOf('id="atvReport"')>h.indexOf('id="imsReport"'));
 for(const f of ["modules/adaptive-volume-core.js","modules/adaptive-volume-ui.js","styles/adaptive-volume.css"]){const asset=release.assetUrl(surface,f,1);assert.ok(h.includes(asset));assert.ok(sw.includes(asset));}
 assert.match(sw,release.cachePattern(surface));assert.ok(h.includes("const key='"+config.storageKey+"'"));
 }
});
test('ATV UI uses text-only DOM, no persistent readiness, no writes/network and safe reason lookup',()=>{
 for(const prefix of ['', 'preview/']){
 const s=read(prefix+'modules/adaptive-volume-ui.js'),ctx=vm.createContext({Intl});
 assert.doesNotMatch(s,/innerHTML|outerHTML|insertAdjacentHTML|localStorage|sessionStorage|fetch\(|XMLHttpRequest|document\.write|eval\(/);assert.match(s,/textContent/);
 vm.runInContext(s,ctx);assert.equal(typeof ctx.MojaAdaptiveVolumeUI.render,'function');
 assert.match(s,/Object\.hasOwn\(o,k\)/);assert.match(s,/i\.readiness\.value='unknown'/);assert.match(s,/Aplikacja nie egzekwuje tego odstępu/);
 }
});
