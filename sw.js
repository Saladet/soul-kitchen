const name='soul-kitchen-static-29'
const files=["./instalar.js?v=29","./guardar.js","./extraer.js","./fotos.js?v=29","./sdk.js","./nube.js?v=29","./inicio.js?v=29",...Array.from({length:9},(_,i)=>'./ink/'+i+'.webp'),'./','./app.js?v=29','./model.js?v=8','./data.json?v=11','./chef.webp?v=4','./basket.png','./icon192.png','./icon512.png','./manifest.webmanifest',...['cantidades','elegir','fechas','generar','importar','lista','raciones','reglas','restricciones','semanas','valoraciones'].map(x=>'./logic/'+x+'.js')]
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(Promise.all([self.clients.claim(),caches.delete('soul-kitchen-static-28')])))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(u.origin!==location.origin||e.request.method!=='GET')return
 if(u.searchParams.has('demo'))return
 const page=e.request.mode==='navigate'&&u.pathname===new URL(self.registration.scope).pathname
 if(!page&&!files.some(f=>new URL(f,self.registration.scope).href===u.href)&&!u.pathname.match(/\/(?:dishes|platos)\/\d+\.webp$/))return
 e.respondWith((async()=>{
 const c=await caches.open(name),key=page?'./':e.request
 const cached=await c.match(key)
 if(cached&&!page)return cached
 try{const r=await fetch(e.request);if(r.ok&&!r.redirected&&!page)await c.put(key,r.clone());return r}
 catch{return cached||Response.error()}
 })())
})
