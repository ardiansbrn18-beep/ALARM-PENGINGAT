/* @berkas: src/services/notifications.js | notifikasi (note) | asal: baris 227-227 alarm-pengingat.html */
const note=(t,b)=>{try{if(Notification.permission!=='granted')return;const r=window.__swr;if(r)r.showNotification(t,{body:b,icon:'icon-192.png',tag:'alarm',renotify:true,vibrate:[200,100,200]});else new Notification(t,{body:b})}catch(e){}};
