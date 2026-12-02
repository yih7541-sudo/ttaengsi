// 네트워크 우선: 인터넷 되면 최신 파일을 받아 저장, 안 되면 저장본 사용
const CACHE='ttaengsi-v1';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try{
      const net=await Promise.race([fetch(req,{cache:'no-store'}),new Promise((_,rej)=>setTimeout(()=>rej('timeout'),4000))]);
      if(net&&net.ok)cache.put(req,net.clone());
      return net;
    }catch(err){
      const hit=await cache.match(req,{ignoreSearch:true});
      if(hit)return hit;
      throw err;
    }
  })());
});
