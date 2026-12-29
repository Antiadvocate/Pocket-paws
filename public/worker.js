const cacheName='pocket-paws-v7'
const files=['./','./index.html','./friends.png','./table.png','./icon.png','./manifest.webmanifest']
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName)
 .then(c=>c.addAll(files.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys()
 .then(names=>Promise.all(names.filter(n=>n.startsWith('pocket-paws-')&&n!==cacheName).map(n=>caches.delete(n))))
 .then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)
 e.respondWith(caches.open(cacheName).then(async c=>(await c.match(e.request,{ignoreSearch:true}))||fetch(e.request)))
})
