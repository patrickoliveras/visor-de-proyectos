'use strict';
const base=self.registration.scope,cacheName='offline-'+new URL(base).pathname+'8cfee9885979949515';
const files=['./','icon-192.png','icon-512.png','maskable.png','manifest.webmanifest','v-07de7949a716da6173afd7f3.bin'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const box=await caches.open(cacheName);
 for(const f of files){
  const rq=new URL(f,base),res=await fetch(rq,{cache:'reload',credentials:'omit'});
  if(!res.ok||res.redirected)throw Error('Incomplete');
  if(f==='./'&&!(await res.clone().text()).includes('v-07de7949a716da6173afd7f3.bin'))throw Error('Version mismatch');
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
