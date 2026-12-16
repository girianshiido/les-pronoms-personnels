const prefix='les-pronoms-personnels-',cacheName=prefix+'album-7'
const files=['album/park.webp','album/hero.webp','album/point.webp','album/cast.webp','album/hug.webp','./','index.html','album.html','album/app.js','album/art.js','album/style.css','nunito.ttf','app.webmanifest','icon-192.png','icon-512.png',...'1 2 3 je tu il elle on nous vous singulier pluriel'.split(' ').map(x=>'audio/'+x+'.wav')]
const code=['./','index.html','album.html','album/app.js','album/art.js','album/style.css','app.webmanifest']
const scope=self.registration.scope
const live=new Set(code.map(file=>new URL(file,scope).pathname))
async function latest(request){
 const url=new URL(request.url)
 url.searchParams.set('build',cacheName)
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),6000)
 let response
 try{response=await fetch(url.href,{cache:'no-store',signal:controller.signal})}
 finally{clearTimeout(timer)}
 if(!response.ok)throw Error('HTTP '+response.status)
 return response
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.addAll(files.filter(file=>!code.includes(file)).map(file=>new Request(new URL(file,scope),{cache:'reload'})))
 await Promise.all(code.map(async file=>{
  const request=new Request(new URL(file,scope))
  await cache.put(request,await latest(request))
 }))
 await self.skipWaiting()
})()))
self.addEventListener('message',e=>{
 if(e.data==='version')e.ports[0]?.postMessage(cacheName)
})
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 if(e.request.url.startsWith(self.registration.scope+'vectoriel/'))return
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 e.respondWith((async()=>{
  const url=new URL(e.request.url)
  const cache=await caches.open(cacheName)
  const hit=await cache.match(e.request,{ignoreSearch:true})
  if(live.has(url.pathname)){
   try{
    const response=await latest(e.request)
    try{await cache.put(url.origin+url.pathname,response.clone())}catch{}
    return response
   }catch{
    return hit||fetch(e.request)
   }
  }
  if(!hit)return fetch(e.request)
  const range=e.request.headers.get('Range')?.match(/^bytes=(\d+)-(\d*)$/i)
  if(!range)return hit
  const blob=await hit.blob(),start=Number(range[1]),end=Math.min(Number(range[2]||blob.size-1),blob.size-1)
  if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+blob.size}})
  return new Response(blob.slice(start,end+1),{status:206,headers:{'Content-Type':blob.type,'Accept-Ranges':'bytes','Content-Length':String(end-start+1),'Content-Range':'bytes '+start+'-'+end+'/'+blob.size}})
 })())
})
