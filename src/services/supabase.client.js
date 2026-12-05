/* @berkas: src/services/supabase.client.js | konfigurasi Supabase (SB) dan sesi login awal (AU) | asal: baris 185-194 alarm-pengingat.html */
/* ===== KONFIGURASI SUPABASE (isi url dan key) =====
   url  : https://<project-ref>.supabase.co   (domain khusus perlu mengubah CSP di <meta> di atas)
   key  : anon/public key. JANGAN pernah memakai service_role key di sini.
   wajib: true = wajib login (tanpa tombol "Lanjut tanpa akun")
   redirect: alamat halaman ini di hosting HTTPS, harus terdaftar di Redirect URLs Supabase (kosongkan = Site URL) */
const SB=Object.assign({url:'',key:'',wajib:false,redirect:''},window.ALARM_CONFIG||{});
SB.on=/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(String(SB.url))&&String(SB.key).length>=10;
const SK='alarm_sess',UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;let AU=null;
try{const j=JSON.parse(localStorage.getItem(SK)||'null');if(SB.on&&j&&UUID.test(j.id||'')&&typeof j.at==='string'&&typeof j.rt==='string')AU={id:j.id.toLowerCase(),email:String(j.email||'').slice(0,120),name:String(j.name||'').slice(0,60),at:j.at,rt:j.rt,exp:+j.exp||0}}catch(e){}
const KU=n=>AU?n+':'+AU.id:(SB.on&&SB.wajib?n+':terkunci':n);
