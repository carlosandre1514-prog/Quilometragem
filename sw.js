const V='quilometragem-v3';
const SHELL=['./','index.html','manifest.json','icon-192.png','icon-512.png',
 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(V).then(c=>Promise.all(SHELL.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  // Pesquisa e rotas: sempre da internet
  if(u.hostname.includes('nominatim')||u.hostname.includes('osrm'))return;
  // Mapa (tiles): internet primeiro, guarda para quando estiver sem sinal
  if(u.hostname.includes('tile.openstreetmap.org')){
    e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(V+'-tiles').then(ch=>ch.put(r,c));return res}).catch(()=>caches.match(r)));
    return;
  }
  // App: cache primeiro, atualiza em segundo plano
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(c=>{
    const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(V).then(ch=>ch.put(r,cp))}return res}).catch(()=>c);
    return c||net;
  }));
});
