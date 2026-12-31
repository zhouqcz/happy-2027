const cacheName='winter-photos-v4'
self.addEventListener('install',()=>self.skipWaiting())
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url)
 if(r.method!=='GET'||u.origin!==location.origin||!u.pathname.match(/\/(photos|envelopes)\//))return
 e.respondWith((async()=>{const c=await caches.open(cacheName),hit=await c.match(r)
 if(hit)return hit
 const res=await fetch(r)
 if(res.ok)try{await c.put(r,res.clone())}catch{}
 return res})())
})
