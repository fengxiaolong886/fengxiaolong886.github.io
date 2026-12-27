const id='lianji-1798348928115'
oninstall=e=>e.waitUntil(caches.open(id).then(c=>c.addAll(["./","./index.html","./icon.svg","./manifest.webmanifest","./assets/index-BeTVaBnK.css","./assets/index-BRWuAMya.js"]).then(()=>self.skipWaiting())))
onactivate=e=>e.waitUntil(caches.keys().then(a=>Promise.all(a.filter(k=>k.startsWith('lianji-')&&k!==id).map(k=>caches.delete(k)))))
onfetch=e=>{if(e.request.url.startsWith(registration.scope)&&!e.request.url.endsWith('.bin'))e.respondWith(caches.open(id).then(async c=>await c.match(e.request,{ignoreVary:true})||fetch(e.request)))}