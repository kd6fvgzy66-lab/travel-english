const CACHE='travel-english-v3';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./daily-lessons.json'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('travel-english-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);
 if(e.request.method!=='GET'||url.origin!==self.location.origin)return;
 const isLessons=url.pathname===new URL('./daily-lessons.json',self.location).pathname;
 const key=isLessons?new URL('./daily-lessons.json',self.location).href:e.request;
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  async function fallback(){return (await cache.match(key))||(e.request.mode==='navigate'?await cache.match('./index.html'):undefined)}
  try{
   const response=await fetch(e.request,{cache:'no-store'});
   if(response.ok){
    if(isLessons){try{const rows=await response.clone().json();if(Array.isArray(rows)&&rows.length)await cache.put(key,response.clone())}catch{}}
    else {try{await cache.put(key,response.clone())}catch{}}
    return response;
   }
   return (await fallback())||response;
  }catch(err){return (await fallback())||Response.error()}
 })());
});
