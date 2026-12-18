'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');

for(const surface of ['preview','production']){
 const prefix=surface==='preview'?'preview/':'';
 const html=read(prefix+'index.html'),worker=read(prefix+'sw.js');
 test(surface+' release HTML references exactly the cached asset URLs',()=>{
  const shell=worker.match(/^const ASSETS=(\[[^\r\n]+\]);$/m);
  assert.ok(shell,'There is an explicit list of precached URLs');
  const assets=vm.runInNewContext(shell[1]);
  const listed=new Set(assets);
  assert.equal(assets.length,listed.size,'No duplicate cache keys');
  for(const [,url] of html.matchAll(/\b(?:src|href)=["'](\.\/[^"']+\.(?:m?js|css|webmanifest|png)(?:\?[^"']+)?)["']/g)){
   assert.ok(listed.has(url),'Missing exact cache-busted URL: '+url);
   assert.ok(fs.existsSync(path.join(root,prefix,url.split('?')[0])),'Missing local file: '+url);
  }
  for(const url of assets)assert.ok(fs.existsSync(path.join(root,prefix,url.split('?')[0])),'Missing precache file: '+url);
 });
 const [major,minor,patch]=require('./release-surfaces.cjs').surfaces[surface].version.split('.').map(v=>parseInt(v,10));
 if(major<4||(major===4&&(minor<7||(minor===7&&patch<13))))continue;
 test(surface+' worker keeps the matching shell while the network deploy changes',async()=>{
  const origin='https://durart.github.io',scope=origin+'/moja-silownia/'+prefix;
  const handlers={};let requests=0,installed=true;
  const self={location:{origin},registration:{scope},addEventListener:(name,fn)=>{handlers[name]=fn;}};
  const match=key=>{assert.equal(String(key),scope+'index.html');return Promise.resolve(installed?'installed-shell':null);};
  vm.runInNewContext(worker,{URL,self,caches:{open:async()=>({match})},fetch:async()=>{requests++;return 'network-shell';}});
  const visit=url=>{let response;handlers.fetch({request:{method:'GET',mode:'navigate',url},respondWith:p=>{response=p;}});return response;};
  assert.equal(await visit(scope),'installed-shell');
  assert.equal(await visit(scope+'index.html?from=shortcut'),'installed-shell');
  assert.equal(visit(scope+'INSTRUKCJA_UZYTKOWNIKA.md'),undefined,'Non-app navigation remains unhandled');
  if(surface==='production')assert.equal(visit(scope+'preview/'),undefined,'Production must not handle test navigation');
  assert.equal(requests,0,'A pending release must not replace the active shell');
  installed=false;
  assert.equal(await visit(scope),'network-shell','If storage is unavailable, the online app can still load');
  assert.equal(requests,1);
 });
}
