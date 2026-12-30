/* Kids call push service worker v20261230-callfix1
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
