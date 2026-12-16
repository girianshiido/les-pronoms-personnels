const prefix='les-pronoms-personnels-',cacheName=prefix+'album-6'
const files=['album/park.webp','album/hero.webp','album/point.webp','album/cast.webp','album/hug.webp','./','index.html','album.html','album/app.js','album/art.js','album/style.css','nunito.ttf','app.webmanifest','icon-192.png','icon-512.png',...'1 2 3 je tu il elle on nous vous singulier pluriel'.split(' ').map(x=>'audio/'+x+'.wav')]
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(files.map(file=>new Request(file,{cache:'reload'})))).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 if(e.request.url.startsWith(self.registration.scope+'vectoriel/'))return
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 e.respondWith((async()=>{
  const hit=await (await caches.open(cacheName)).match(e.request,{ignoreSearch:true})
  if(!hit)return fetch(e.request)
  const range=e.request.headers.get('Range')?.match(/^bytes=(\d+)-(\d*)$/i)
  if(!range)return hit
  const blob=await hit.blob(),start=Number(range[1]),end=Math.min(Number(range[2]||blob.size-1),blob.size-1)
  if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+blob.size}})
  return new Response(blob.slice(start,end+1),{status:206,headers:{'Content-Type':blob.type,'Accept-Ranges':'bytes','Content-Length':String(end-start+1),'Content-Range':'bytes '+start+'-'+end+'/'+blob.size}})
 })())
})
