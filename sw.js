'use strict';
const base=self.registration.scope,cacheName='offline-'+new URL(base).pathname+'94c3311aa330ae9542';
const files=['./','icon-192.png','icon-512.png','maskable.png','manifest.webmanifest','v-537ac284d0a78f5f72f6ba5e.bin'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const box=await caches.open(cacheName);
 for(const f of files){
  const rq=new URL(f,base),res=await fetch(rq,{cache:'reload',credentials:'omit'});
  if(!res.ok||res.redirected)throw Error('Incomplete');
  if(f==='./'&&!(await res.clone().text()).includes('v-537ac284d0a78f5f72f6ba5e.bin'))throw Error('Version mismatch');
  await box.put(rq,res)
 }
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(base))return;
 const path=req.url.slice(base.length).split(/[?#]/,1)[0];
 if(!['','index.html','icon-192.png','icon-512.png','maskable.png','manifest.webmanifest'].includes(path)&&!/^v-[\da-f]{24}\.bin$/.test(path))return;
 event.respondWith((async()=>{
  const box=await caches.open(cacheName);
  const url=(path===''||path==='index.html')?base:new URL(path,base);
  const found=await box.match(url);
  if(found)return found;
  return fetch(req)
 })())
});
