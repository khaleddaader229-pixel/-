/* Kids call push service worker v20270101-autoupdate1
   No page cache: learning pages always come from network so fixes arrive.
   Push has no payload; a push means "dad is calling" and tapping opens
   the program, whose existing pollIncoming shows the answer screen. */
var KM_EP='https://script.google.com/macros/s/AKfycbx-vtCmpsGe2ki6UrxdoDAjHkej4gK6V0hDuZNT9U4et9sRBUHPOA4J4iGuokSuXcdd/exec';
var KM_VAPID='BLwSIVHOufVyY01wZ01XNBiEy9GkgQkkSH3O_V4J-rLE7YScr8L1XX4HTvo_CLqMPhsjjZRdvvDQQFR-4KNDYsQ';
var KM_Q=new URL(self.location.href).searchParams;
var KM_KIDS=KM_Q.get('kids')||'';
var KM_APP=KM_Q.get('app')||'kids';
self.addEventListener('install',function(e){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(Promise.all([caches.keys().then(function(ks){return Promise.all(ks.map(function(k){return caches.delete(k)}))}),self.clients.claim()]))});

/* Auto-update v20270101-autoupdate1: network-first, no-store for pages/data/scripts
   so fixes arrive on open; push/notification behaviour below is unchanged. */
self.addEventListener('fetch',function(e){
  var req=e.request;
  if(!req||req.method!=='GET')return;
  var url;
  try{url=new URL(req.url)}catch(x){return}
  if(url.origin!==self.location.origin)return;
  var isNav=req.mode==='navigate';
  var isFresh=/\.(?:html|json|js)$/i.test(url.pathname)||url.pathname.slice(-1)==='/';
  if(!isNav&&!isFresh)return;
  e.respondWith(
    fetch(url.href,{cache:'no-store',credentials:'same-origin'}).catch(function(){
      return caches.match(req).then(function(cached){
        if(cached)return cached;
        if(isNav)return new Response('<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>مفيش نت</title><p style="font-family:Tahoma,Arial,sans-serif;text-align:center;padding:40px 16px;font-size:20px">مفيش نت دلوقتي — افتح البرنامج تاني وانت متصل بالنت وهيتحدث لوحده.</p>',{headers:{'Content-Type':'text/html; charset=utf-8'}});
        return new Response('',{status:504,statusText:'Offline'});
      });
    })
  );
});
self.addEventListener('push',function(e){
  var title='📞 بابا بيتصل بيك!',body='دوس هنا ورد على بابا دلوقتي';
  try{var d=e.data&&e.data.json();if(d){title=d.title||title;body=d.body||body}}catch(x){}
  e.waitUntil(self.registration.showNotification(title,{
    body:body,
    icon:'kids-photo.jpg',badge:'kids-photo.jpg',tag:'km-call',renotify:true,
    requireInteraction:true,vibrate:[500,250,500,250,800],
    data:{url:'./?call=1'}
  }));
});
self.addEventListener('notificationclick',function(e){
  e.notification.close();
  var target=new URL((e.notification.data&&e.notification.data.url)||'./?call=1',self.registration.scope).href;
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(function(cs){
    for(var i=0;i<cs.length;i++){if(cs[i].url.indexOf(self.registration.scope)===0){cs[i].navigate(target);return cs[i].focus()}}
    return clients.openWindow(target);
  }));
});
function kmKey(){var s='';try{s=atob(KM_VAPID.replace(/-/g,'+').replace(/_/g,'/'))}catch(e){}var a=new Uint8Array(s.length);for(var i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a}
self.addEventListener('pushsubscriptionchange',function(e){
  e.waitUntil(self.registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:kmKey()}).then(function(sub){
    return fetch(KM_EP,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},
      body:JSON.stringify({action:'pushSubscribe',app:KM_APP,kids:KM_KIDS,subscription:sub.toJSON()})});
  }).catch(function(){}));
});
