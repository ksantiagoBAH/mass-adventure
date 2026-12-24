// The build prepends the asset list and content revision.
const prefix='at-table:'+self.registration.scope+':';
const nameForBuild=prefix+version;
const urls=new Set(assets.map(file=>new URL(file,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(nameForBuild);
 for(let i=0;i<assets.length;i+=12){
  await cache.addAll(assets.slice(i,i+12).map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})));
 }
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==nameForBuild)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);
 if(!url.href.startsWith(self.registration.scope))return;
 url.search='';
 url.hash='';
 const key=url.href===self.registration.scope?url.href+'index.html':url.href;
 if(!urls.has(key))return;
 event.respondWith(caches.open(nameForBuild).then(async cache=>await cache.match(key)||fetch(event.request)));
});
