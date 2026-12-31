const cacheName='winter-site-v6'
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys()
 await Promise.all(keys.filter(k=>/^winter-(photos|site)-v\d+$/.test(k)&&k!==cacheName).map(k=>caches.delete(k)))
 await self.clients.claim()
 const cache=await caches.open(cacheName)
 await Promise.allSettled(['winter.woff2?w=6','night.jpg?w=6'].map(url=>cache.add(url)))
})()))
self.addEventListener('fetch',event=>{
 const r=event.request,u=new URL(r.url)
 if(r.method!=='GET'||!u.href.startsWith(self.registration.scope)||!/(\/(photos|envelopes|vendor)\/|\/(winter\.woff2|night\.jpg)$)/.test(u.pathname))return
 event.respondWith((async()=>{
 const cache=await caches.open(cacheName),hit=await cache.match(r)
 if(hit)return hit
 const res=await fetch(r)
 if(res.status===200)try{await cache.put(r,res.clone())}catch{}
 return res
 })())
})
