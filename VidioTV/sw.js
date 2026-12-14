/* Service worker: membuat aplikasi bisa dibuka tanpa internet. Naikkan nomor V jika ingin memaksa pembaruan cache. */
var V='vidio-tv-v2';
var SHELL=['./vidio-tv.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png'];
var EXT=['https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/build/mp4-muxer.js',
 'https://fonts.googleapis.com/css2?family=Montserrat:wght@400;700;800&family=Nunito:wght@400;700;800&family=Oswald:wght@400;700&family=Playfair+Display:wght@400;700;800&family=Poppins:wght@400;700;800&display=swap'];
self.addEventListener('install',function(e){
 e.waitUntil(caches.open(V).then(function(c){
  return Promise.all([c.addAll(SHELL)].concat(EXT.map(function(u){return c.add(new Request(u,{mode:'cors'})).catch(function(){})})));
 }).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
 e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}));
});
/* Buka dari cache dulu (cepat & offline), lalu perbarui di latar belakang. */
self.addEventListener('fetch',function(e){
 var r=e.request;if(r.method!=='GET'||!/^https?:/.test(r.url))return;
 if(r.mode==='navigate'){e.respondWith(fetch(r).then(function(res){if(res&&res.status===200){var cp=res.clone();caches.open(V).then(function(c){c.put(r,cp)})}return res}).catch(function(){return caches.match(r,{ignoreSearch:true}).then(function(h){return h||caches.match('./vidio-tv.html')})}));return}
 e.respondWith(caches.open(V).then(function(c){
  return c.match(r,{ignoreSearch:r.mode==='navigate'}).then(function(hit){
   var net=fetch(r).then(function(res){
    if(res&&res.status===200)c.put(r,res.clone()).catch(function(){});
    return res;
   }).catch(function(){return hit||(r.mode==='navigate'?c.match('./vidio-tv.html'):Response.error())});
   return hit||net;
  });
 }));
});
