/* Мука & Карамель — сервис-воркер: офлайн-режим и быстрый запуск */
var CACHE='mk-v1';
var CORE=['./','./index.html'];
self.addEventListener('install',function(e){
 e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(CORE);}).then(function(){return self.skipWaiting();}));
});
self.addEventListener('activate',function(e){
 e.waitUntil(caches.keys().then(function(ks){
  return Promise.all(ks.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));
 }).then(function(){return self.clients.claim();}));
});
self.addEventListener('fetch',function(e){
 var req=e.request;
 if(req.method!=='GET')return;
 var url;
 try{url=new URL(req.url);}catch(err){return;}
 /* страница: сначала сеть (чтобы обновления приходили), при отсутствии сети — кэш */
 if(req.mode==='navigate'||req.destination==='document'){
  e.respondWith(
   fetch(req).then(function(r){
    if(r&&r.status===200){var cp=r.clone();caches.open(CACHE).then(function(c){c.put('./index.html',cp);});}
    return r;
   }).catch(function(){
    return caches.match('./index.html').then(function(r){return r||caches.match('./');});
   })
  );
  return;
 }
 /* свои файлы: кэш -> сеть */
 if(url.origin===location.origin){
  e.respondWith(caches.match(req).then(function(r){return r||fetch(req);}).catch(function(){}));
  return;
 }
 /* CDN (иконки lucide): кэш первым, сеть для обновления */
 e.respondWith(caches.match(req).then(function(r){
  var net=fetch(req).then(function(resp){
   if(resp&&resp.status===200){var cp=resp.clone();caches.open(CACHE).then(function(c){c.put(req,cp);});}
   return resp;
  }).catch(function(){return r;});
  return r||net;
 }));
});
