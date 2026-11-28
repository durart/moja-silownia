'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('IMS UI registered only on preview, one dashboard anchor and explicit lifecycle',()=>{
 const h=read('preview/index.html'),prod=read('index.html'),sw=read('preview/sw.js');
 assert.equal((h.match(/id="imsReport"/g)||[]).length,1);
 assert.ok(h.indexOf('id="imsReport"')>h.indexOf('id="dashboardFatigue"'));
 assert.ok(h.includes("if(currentTab!=='dashboard')return;"));
 assert.ok(h.includes("document.addEventListener('DOMContentLoaded',renderMuscleStimulus"));
 assert.ok(h.includes("window.addEventListener('moja-silownia:modules-ready',renderMuscleStimulus"));
 assert.ok(!prod.includes('imsReport'));assert.ok(!read('sw.js').includes('muscle-stimulus'));
 for(const f of ["modules/muscle-stimulus-groups.js","modules/muscle-stimulus-core.js","modules/muscle-stimulus-ui.js","styles/muscle-stimulus.css"]){assert.ok(h.includes(f+'?v=1'));assert.ok(sw.includes(f+'?v=1'));}
 assert.match(sw,/moja-silownia-preview-shell-v77-4\.3\.0-alpha\.1/);
});
test('IMS UI source uses safe DOM text and no persistence or network APIs',()=>{
 const s=read('preview/modules/muscle-stimulus-ui.js');
 assert.doesNotMatch(s,/innerHTML|outerHTML|insertAdjacentHTML|localStorage|sessionStorage|fetch\(|XMLHttpRequest|document\.write|eval\(/);
 assert.match(s,/textContent/);
 const context=vm.createContext({Intl});
 vm.runInContext(s,context);assert.equal(typeof context.MojaMuscleStimulusUI.render,'function');
});
