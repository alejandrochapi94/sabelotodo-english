const CACHE='sabelotodo-english-v2.0.1';
const CORE=['./','index.html','manifest.webmanifest','css/style.css','css/animations.css','assets/sabelotodo.png','assets/icon-192.png','assets/icon-512.png','assets/sounds/correct.mp3','assets/sounds/incorrect.mp3','data/english/course.json',...['01','02','03','04'].map(n=>`data/english/units/unit-${n}.json`),...['app','course-engine','exercise-engine','exercise-view','audio','speech','progress','rewards','access-control','account-config','auth','storage','sync-engine','cloud-progress','course-validator'].map(x=>`js/${x}.js`)];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('sabelotodo-english-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
 const local=u.origin===self.location.origin&&u.href.startsWith(self.registration.scope);
 const sdk=u.origin==='https://www.gstatic.com'&&u.pathname.startsWith('/firebasejs/12.17.1/')&&u.pathname.endsWith('.js');
 if(!local&&!sdk)return;
 // Do not cache other API responses, authentication requests or private account data.
 if(local&&!CORE.some(path=>new URL(path,self.registration.scope).pathname===u.pathname)&&!u.pathname.startsWith(new URL('data/english/',self.registration.scope).pathname)&&u.pathname!==new URL('editor/',self.registration.scope).pathname)return;
 e.respondWith((async()=>{const c=await caches.open(CACHE);try{const r=await fetch(e.request);if(r.ok&&r.type!=='opaque')await c.put(e.request,r.clone());return r}catch{const hit=await c.match(e.request);if(hit)return hit;if(local&&e.request.mode==='navigate'&&u.pathname===new URL(self.registration.scope).pathname)return c.match(new URL('index.html',self.registration.scope));return new Response('Sin conexión',{status:503})}})());
});
