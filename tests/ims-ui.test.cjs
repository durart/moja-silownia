'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('IMS UI registered on each expected surface, one dashboard anchor and explicit lifecycle',()=>{
 const release=require('./release-surfaces.cjs');
 for(const [surface,config] of Object.entries(release.surfaces)){
 const prefix=surface==='preview'?'preview/':'',h=read(prefix+'index.html'),sw=read(prefix+'sw.js');
 assert.equal((h.match(/id="imsReport"/g)||[]).length,1);
 assert.ok(h.indexOf('id="imsReport"')>h.indexOf('id="dashboardFatigue"'));
 assert.ok(h.includes("if(currentTab!=='dashboard')return;"));
 assert.ok(h.includes("document.addEventListener('DOMContentLoaded',renderMuscleStimulus"));
 assert.ok(h.includes("window.addEventListener('moja-silownia:modules-ready',renderMuscleStimulus"));
 assert.ok(h.includes("const key='"+config.storageKey+"'"));
 for(const f of ["modules/muscle-stimulus-groups.js","modules/muscle-stimulus-core.js","modules/muscle-stimulus-ui.js","styles/muscle-stimulus.css"]){const asset=release.assetUrl(surface,f,1);assert.ok(h.includes(asset));assert.ok(sw.includes(asset));}
 assert.match(sw,release.cachePattern(surface));
 }
});
test('IMS UI source uses safe DOM text and no persistence or network APIs',()=>{
 for(const prefix of ['', 'preview/']){
 const s=read(prefix+'modules/muscle-stimulus-ui.js');
 assert.doesNotMatch(s,/innerHTML|outerHTML|insertAdjacentHTML|localStorage|sessionStorage|fetch\(|XMLHttpRequest|document\.write|eval\(/);
 assert.match(s,/textContent/);
 const context=vm.createContext({Intl});
 vm.runInContext(s,context);assert.equal(typeof context.MojaMuscleStimulusUI.render,'function');
 }
});
