/* @berkas: src/features/auth/auth.js | masuk, daftar, lupa sandi, sesi (Supabase Auth) | asal: baris 427-506 alarm-pengingat.html */
/* ---------- akun: masuk/daftar (Supabase Auth lewat REST) ---------- */
const ERR_ID={invalid_credentials:'Email atau password salah.',email_not_confirmed:'Email belum dikonfirmasi. Cek kotak masuk (dan folder spam).',user_already_exists:'Email sudah terdaftar. Coba masuk.',email_exists:'Email sudah terdaftar. Coba masuk.',weak_password:'Password terlalu lemah. Gunakan minimal 8 karakter dengan huruf dan angka.',same_password:'Password baru harus berbeda dari yang lama.',over_request_rate_limit:'Terlalu banyak percobaan. Tunggu beberapa saat lalu coba lagi.',over_email_send_rate_limit:'Terlalu banyak email terkirim ke alamat ini. Tunggu beberapa saat.',email_address_invalid:'Format email tidak valid.',validation_failed:'Data yang dimasukkan tidak valid.',email_provider_disabled:'Pendaftaran dengan email sedang dinonaktifkan.',signup_disabled:'Pendaftaran sedang dinonaktifkan.',otp_expired:'Tautan sudah kedaluwarsa atau tidak valid. Minta tautan baru.',access_denied:'Tautan sudah kedaluwarsa atau tidak valid. Minta tautan baru.'};
function errMsg(r){if(r.net)return 'Tidak bisa terhubung ke server. Periksa koneksi internetmu.';const j=r.j||{},c=j.error_code||j.code;if(typeof c==='string'&&ERR_ID[c])return ERR_ID[c];if(r.st===429)return ERR_ID.over_request_rate_limit;const m=String(j.msg||j.error_description||j.message||'');if(/already registered/i.test(m))return ERR_ID.user_already_exists;if(/invalid login/i.test(m))return ERR_ID.invalid_credentials;if(/not confirmed/i.test(m))return ERR_ID.email_not_confirmed;return 'Terjadi kesalahan ('+(r.st||'jaringan')+(typeof c==='string'?': '+c:'')+'). Coba lagi.'}
async function sbf(path,o){o=o||{};const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),15000);
try{const h={'Content-Type':'application/json',apikey:SB.key};if(o.token)h.Authorization='Bearer '+o.token;
const r=await fetch(SB.url.replace(/\/+$/,'')+'/auth/v1/'+path,{method:o.method||'POST',headers:h,body:o.body?JSON.stringify(o.body):undefined,signal:ctl.signal});
let j=null;try{j=await r.json()}catch(e){}return{ok:r.ok,st:r.status,j:j&&typeof j==='object'?j:{}}}catch(e){return{ok:false,st:0,j:{},net:true}}finally{clearTimeout(tm)}}
const redirQ=()=>SB.redirect?'?redirect_to='+encodeURIComponent(SB.redirect):'';
function putSess(j){const u=j.user||{};if(!UUID.test(u.id||'')||!j.access_token||!j.refresh_token)return false;
AU={id:u.id.toLowerCase(),email:String(u.email||'').slice(0,120),name:String((u.user_metadata&&u.user_metadata.nama)||'').slice(0,60),at:j.access_token,rt:j.refresh_token,exp:j.expires_at?+j.expires_at*1000:Date.now()+(+j.expires_in||3600)*1000};
try{localStorage.setItem(SK,JSON.stringify(AU))}catch(e){return false}return true}
const clrSess=()=>{AU=null;try{localStorage.removeItem(SK)}catch(e){}};
async function refreshSess(){if(!AU)return;const r=await sbf('token?grant_type=refresh_token',{body:{refresh_token:AU.rt}});
if(r.ok&&r.j.access_token){if(!r.j.user)r.j.user={id:AU.id,email:AU.email,user_metadata:{nama:AU.name}};putSess(r.j)}else if(!r.net&&(r.st===400||r.st===401||r.st===403)){clrSess();toast('Sesi berakhir, silakan masuk lagi.');setTimeout(()=>location.reload(),1200)}}
async function logout(){if(AU)await Promise.race([sbf('logout',{token:AU.at}),new Promise(r=>setTimeout(r,2000))]);clrSess();try{localStorage.removeItem('alarm_guest')}catch(e){}location.reload()}
const EYE='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>',EYEX='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.9 17.9A10.9 10.9 0 0 1 12 20C5 20 1 12 1 12a18.5 18.5 0 0 1 5.1-5.9M9.9 4.2A10.9 10.9 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.2 3.2M1 1l22 22"/></svg>';
const TTL={login:['Masuk','Masuk untuk memakai alarm dan pengingatmu.'],daftar:['Buat akun','Daftar dengan email dan password.'],lupa:['Lupa password','Masukkan emailmu, kami kirim tautan untuk mengatur ulang password.'],baru:['Password baru','Buat password baru untuk akunmu.'],cek:['Cek emailmu','']};
const fld=(id,label,type,ac,ex)=>`<div class="fld" id="w-${id}"><label for="${id}">${label}</label><div class="fi${type==='password'?' pw':''}"><input id="${id}" type="${type}" autocomplete="${ac}" ${ex||''}>${type==='password'?`<button type="button" class="eye" data-for="${id}" aria-label="Tampilkan password" aria-pressed="false">${EYE}</button>`:''}</div><div class="fe" id="e-${id}" role="alert"></div></div>`;
const EM='inputmode="email" autocapitalize="none" spellcheck="false" maxlength="120"',PWX='maxlength="72"',STR='<div class="sbar"><i></i></div><div class="sl" aria-live="polite"></div>';
const AUTH_HTML=`<div class="ab"><div class="logo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">${IC.a}</svg></div><h2 id="atl">Masuk</h2><p class="sub" id="ast"></p><div class="aw">
<form class="ap on" id="f-login" novalidate>${fld('li-em','Email','email','email',EM)}${fld('li-pw','Password','password','current-password',PWX)}<div class="arow"><button type="button" class="lnk" data-go="lupa">Lupa password?</button></div><div class="ferr" role="alert"></div><button class="b1 abtn" type="submit">Masuk</button><p class="aswitch">Belum punya akun? <button type="button" class="lnk" data-go="daftar">Daftar</button></p></form>
<form class="ap" id="f-daftar" novalidate>${fld('dr-nm','Nama (opsional)','text','name','maxlength="40"')}${fld('dr-em','Email','email','email',EM)}${fld('dr-pw','Password (min. 8 karakter)','password','new-password',PWX)}${STR}${fld('dr-p2','Ulangi password','password','new-password',PWX)}<div class="ferr" role="alert"></div><button class="b1 abtn" type="submit">Daftar</button><p class="aswitch">Sudah punya akun? <button type="button" class="lnk" data-go="login">Masuk</button></p></form>
<form class="ap" id="f-lupa" novalidate>${fld('lp-em','Email','email','email',EM)}<div class="ferr" role="alert"></div><button class="b1 abtn" type="submit">Kirim tautan atur ulang</button><p class="aswitch"><button type="button" class="lnk" data-go="login">Kembali ke Masuk</button></p></form>
<form class="ap" id="f-baru" novalidate>${fld('bw-pw','Password baru (min. 8 karakter)','password','new-password',PWX)}${STR}${fld('bw-p2','Ulangi password baru','password','new-password',PWX)}<div class="ferr" role="alert"></div><button class="b1 abtn" type="submit">Simpan password baru</button></form>
<div class="ap" id="f-cek"></div></div><button type="button" class="guest" id="a-guest">Lanjut tanpa akun</button></div>`;
const AV={tok:null,em:''},okEmail=e=>e.length<=120&&/^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/.test(e);
function pwScore(p){let n=0;if(p.length>=8)n++;if(p.length>=12)n++;if(/[a-z]/i.test(p)&&/\d/.test(p))n++;if(/[^a-z0-9]/i.test(p)||(/[a-z]/.test(p)&&/[A-Z]/.test(p)))n++;return p?Math.max(1,n):0}
function strUi(inp){const f=inp.closest('form'),b=f.querySelector('.sbar i'),l=f.querySelector('.sl'),n=pwScore(inp.value),C=['','var(--rd)','#e0a100','#2e9e5b','#2e9e5b'];b.style.width=(n*25)+'%';b.style.background=C[n]||'';l.textContent=['','Lemah','Cukup','Baik','Kuat'][n]}
const fe=(id,m)=>{$('#e-'+id).textContent=m;$('#w-'+id).classList.add('bad');$('#'+id).setAttribute('aria-invalid','true')};
function clearErr(f){f.querySelectorAll('.fld').forEach(x=>x.classList.remove('bad'));f.querySelectorAll('input').forEach(i=>i.removeAttribute('aria-invalid'));f.querySelectorAll('.fe').forEach(x=>x.textContent='');const g=f.querySelector('.ferr');if(g)g.textContent=''}
function gerr(f,m,rs){const g=f.querySelector('.ferr');g.textContent=m;if(rs){g.append(document.createElement('br'));const b=el('button','lnk');b.type='button';b.id='rs';b.textContent='Kirim ulang email konfirmasi';g.append(b)}g.classList.remove('sh');void g.offsetWidth;g.classList.add('sh')}
function busy(f,x){f.querySelectorAll('input,button').forEach(e=>e.disabled=x);const b=f.querySelector('.abtn');if(!b)return;if(x){b.dataset.t=b.textContent;b.innerHTML='<i class="spn" role="status" aria-label="Memproses"></i>'}else b.textContent=b.dataset.t||b.textContent}
function bind(id,fn){const f=$('#f-'+id);f.addEventListener('submit',async e=>{e.preventDefault();if(f.dataset.busy)return;clearErr(f);f.dataset.busy='1';busy(f,true);try{await fn(f)}catch(x){gerr(f,'Terjadi kesalahan. Coba lagi.')}finally{f.dataset.busy='';busy(f,false);const b=f.querySelector('.fld.bad input');if(b)b.focus()}})}
function authGo(v,dir){const a=$('#auth');a.querySelectorAll('.ap').forEach(p=>p.classList.remove('on'));a.querySelector('.aw').style.setProperty('--dx',(dir||1)*36+'px');const p=$('#f-'+v);p.classList.add('on');$('#atl').textContent=TTL[v][0];$('#ast').textContent=TTL[v][1];$('#ast').hidden=!TTL[v][1];setTimeout(()=>{const i=p.querySelector('input,.b1');i&&i.focus()},380)}
function authCek(t,m,back){TTL.cek[0]=t;const p=$('#f-cek');p.innerHTML=`<div class="ok"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="ring" cx="50" cy="50" r="30"/><path d="M36 51l10 10 19-21" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg></div><p class="cm"></p>${back===false?'':'<button class="b1 abtn" type="button" data-go="login">Kembali ke Masuk</button>'}`;p.querySelector('.cm').textContent=m;authGo('cek',1)}
async function authDone(j,msg){if(!putSess(j)){gerr($('#f-'+AVcur()),'Gagal menyimpan sesi. Penyimpanan browser diblokir.');return}
try{const own=localStorage.getItem('alarm_app:'+AU.id),g=localStorage.getItem('alarm_app');if(!own&&g){const d=norm(JSON.parse(g));if(d.al.length||d.ev.length){if(await ask('Pindahkan data lokal?',`Ada ${d.al.length} alarm dan ${d.ev.length} acara di perangkat ini. Pindahkan ke akunmu?`,'Pindahkan',1))localStorage.setItem('alarm_app:'+AU.id,JSON.stringify(d))}}}catch(e){}
try{localStorage.removeItem('alarm_guest')}catch(e){}authCek(msg,'Mengalihkan ke aplikasi…',false);setTimeout(()=>location.reload(),1100)}
const AVcur=()=>{const p=$('#auth .ap.on');return p?p.id.slice(2):'login'};
function authOpen(v){let a=$('#auth');if(!a){a=el('div','au');a.id='auth';a.setAttribute('role','dialog');a.setAttribute('aria-modal','true');a.setAttribute('aria-labelledby','atl');a.innerHTML=AUTH_HTML;app.append(a);wireAuth(a)}
document.querySelectorAll('#app>*:not(#auth)').forEach(e=>{e.inert=true});$('#a-guest').hidden=!!SB.wajib;requestAnimationFrame(()=>a.classList.add('in'));authGo(v||'login',1)}
function authClose(){document.documentElement.classList.remove('boot');const a=$('#auth');if(!a)return;a.classList.remove('in');document.querySelectorAll('#app>*').forEach(e=>{e.inert=false});setTimeout(()=>a.remove(),400)}
function wireAuth(a){
a.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){authGo(g.dataset.go,g.dataset.go==='login'?-1:1);return}
const ey=e.target.closest('.eye');if(ey){const i=$('#'+ey.dataset.for),sh=i.type==='password';i.type=sh?'text':'password';ey.innerHTML=sh?EYEX:EYE;ey.setAttribute('aria-pressed',sh);ey.setAttribute('aria-label',sh?'Sembunyikan password':'Tampilkan password');return}
if(e.target.closest('#a-guest')){try{localStorage.setItem('alarm_guest','1')}catch(x){}authClose();return}
if(e.target.closest('#rs')){(async()=>{if(!AV.em)return;const r=await sbf('resend',{body:{type:'signup',email:AV.em}});toast(r.ok?'Email konfirmasi dikirim ulang.':errMsg(r))})()}});
['dr-pw','bw-pw'].forEach(i=>$('#'+i).addEventListener('input',e=>strUi(e.target)));
bind('login',async f=>{const em=$('#li-em').value.trim().toLowerCase(),pw=$('#li-pw').value;let bad=0;
if(!okEmail(em)){fe('li-em','Masukkan alamat email yang valid.');bad=1}if(!pw){fe('li-pw','Password wajib diisi.');bad=1}if(bad)return;
AV.em=em;const r=await sbf('token?grant_type=password',{body:{email:em,password:pw}});
if(r.ok&&r.j.access_token)return authDone(r.j,'Berhasil masuk');
gerr(f,errMsg(r),(r.j.error_code||r.j.code)==='email_not_confirmed')});
bind('daftar',async f=>{const nm=$('#dr-nm').value.trim(),em=$('#dr-em').value.trim().toLowerCase(),pw=$('#dr-pw').value,p2=$('#dr-p2').value;let bad=0;
if(!okEmail(em)){fe('dr-em','Masukkan alamat email yang valid.');bad=1}
if(pw.length<8){fe('dr-pw','Password minimal 8 karakter.');bad=1}else if(!/[a-z]/i.test(pw)||!/\d/.test(pw)){fe('dr-pw','Gunakan kombinasi huruf dan angka.');bad=1}
if(p2!==pw){fe('dr-p2','Password tidak sama.');bad=1}if(bad)return;
AV.em=em;const body={email:em,password:pw};if(nm)body.data={nama:nm};
const r=await sbf('signup'+redirQ(),{body});if(!r.ok){gerr(f,errMsg(r));return}
if(r.j.access_token)return authDone(r.j,'Akun berhasil dibuat');
authCek('Cek emailmu',`Kami mengirim tautan konfirmasi ke ${em}. Buka tautan itu untuk mengaktifkan akun. Jika email ini sudah terdaftar, kamu tidak akan menerima email baru: silakan masuk atau atur ulang password.`)});
bind('lupa',async f=>{const em=$('#lp-em').value.trim().toLowerCase();if(!okEmail(em)){fe('lp-em','Masukkan alamat email yang valid.');return}
const r=await sbf('recover'+redirQ(),{body:{email:em}});if(!r.ok&&(r.net||r.st===429||r.st>=500)){gerr(f,errMsg(r));return}
authCek('Cek emailmu',`Jika ${em} terdaftar, kami mengirim tautan untuk mengatur ulang password. Cek juga folder spam.`)});
bind('baru',async f=>{const pw=$('#bw-pw').value,p2=$('#bw-p2').value;let bad=0;
if(pw.length<8){fe('bw-pw','Password minimal 8 karakter.');bad=1}else if(!/[a-z]/i.test(pw)||!/\d/.test(pw)){fe('bw-pw','Gunakan kombinasi huruf dan angka.');bad=1}
if(p2!==pw){fe('bw-p2','Password tidak sama.');bad=1}if(bad)return;
if(!AV.tok){gerr(f,ERR_ID.otp_expired);return}
const r=await sbf('user',{method:'PUT',token:AV.tok.at,body:{password:pw}});if(!r.ok){gerr(f,errMsg(r));return}
authDone({access_token:AV.tok.at,refresh_token:AV.tok.rt,expires_in:Math.max(60,Math.round((AV.tok.exp-Date.now())/1e3)),user:r.j},'Password berhasil diubah')})}
function authHash(){const h=location.hash.slice(1);if(!h||!SB.on)return false;const p=new URLSearchParams(h),JW=/^[\w-]+\.[\w-]+\.[\w-]+$/;
const clean=()=>{try{history.replaceState(history.state,'',location.pathname+location.search)}catch(e){}};
if(p.get('error')||p.get('error_code')){clean();authOpen('login');gerr($('#f-login'),ERR_ID[p.get('error_code')]||ERR_ID.otp_expired);return true}
const at=p.get('access_token'),rt=p.get('refresh_token');if(!at||!rt)return false;clean();
if(!JW.test(at)||at.length>4096||rt.length>512){authOpen('login');gerr($('#f-login'),ERR_ID.otp_expired);return true}
const tok={at,rt,exp:Date.now()+(+p.get('expires_in')||3600)*1e3};
if(p.get('type')==='recovery'){AV.tok=tok;authOpen('baru');return true}
authOpen('login');sbf('user',{method:'GET',token:at}).then(r=>{if(r.ok)authDone({access_token:at,refresh_token:rt,expires_in:Math.round((tok.exp-Date.now())/1e3),user:r.j},(typeof naNative==='function'&&naNative())?'Email terkonfirmasi':'Email terkonfirmasi. Buka aplikasi Alarm di HP, lalu masuk.');else gerr($('#f-login'),errMsg(r))});return true}
function authGate(){if(!SB.on)return;if(authHash())return;if(AU)return;let g=false;try{g=localStorage.getItem('alarm_guest')==='1'}catch(e){}if(SB.wajib||!g)authOpen('login')}
const acctHtml=()=>!SB.on?'':AU?`<div class="st" style="gap:10px"><div style="min-width:0"><b style="font-weight:400">${esc(AU.name||'Akun saya')}</b><div class="sub" style="text-align:left;margin:2px 0 0;overflow-wrap:anywhere">${esc(AU.email)}</div></div><button class="chip" id="acc-out">Keluar</button></div>${synHtml()}`:`<div class="st">Akun<button class="chip" id="acc-in">Masuk / Daftar</button></div>`;
