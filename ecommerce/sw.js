const CACHE_NAME='ams-ecommerce-v2-assets-20261202';
const CACHE_PREFIX = "ams-ecommerce-";
const APP_SHELL=[
  "../assets/css/ams-font.css?v=20261116-2", "../assets/fonts/plus-jakarta-sans-latin.woff2",'./','./index.html','./manifest.webmanifest','./icon-192.svg','./icon-512.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE_NAME).then(c=>c.addAll(APP_SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(CACHE_PREFIX)&&x!==CACHE_NAME).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;e.respondWith((async()=>{const cached=await caches.match(e.request);try{const req=(e.request.mode==='navigate'||['script','style','manifest'].includes(e.request.destination))?new Request(e.request,{cache:'no-store'}):e.request;const res=await fetch(req);if(res.ok){const c=await caches.open(CACHE_NAME);await c.put(e.request,res.clone())}return res}catch{return cached||(e.request.mode==='navigate'?caches.match('./index.html'):Response.error())}})())});