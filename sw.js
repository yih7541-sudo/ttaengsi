// 네트워크 우선: 인터넷 되면 최신 파일을 받아 저장, 안 되면 저장본 사용
const CACHE='ttaengsi-v2';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k!==CACHE)await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const req=e.request;
  const url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==location.origin||url.pathname.endsWith('.apk'))return;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const key=url.origin+url.pathname;
    try{
      // 내비게이션 요청 객체에 옵션을 붙이면 오류가 나므로 주소 문자열로 새로 요청
      const net=await Promise.race([
        fetch(url.href,{cache:'no-store'}),
        new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),6000))
      ]);
      if(net.ok)cache.put(key,net.clone());
      return net;
    }catch(err){
      const hit=await cache.match(key);
      if(hit)return hit;
      return fetch(req);
    }
  })());
});
