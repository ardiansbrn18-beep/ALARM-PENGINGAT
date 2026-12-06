/* @berkas: src/features/settings/settings.js | menu per tab, pengaturan, riwayat | asal: baris 367-386 alarm-pengingat.html */
/* ---------- menu, pengaturan, riwayat ---------- */
const closeMn=()=>{const m=$('.mn');if(m){m.classList.remove('in');setTimeout(()=>m.remove(),250)}};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.mn,#mb'))closeMn()});
const tabMenu=()=>{const st=[['set','Pengaturan']];
if(tab===0)return[['sel','Pilih alarm'],['on','Nyalakan semua alarm'],['off','Matikan semua alarm'],['del','Hapus semua alarm'],['his','Riwayat alarm'],...st];
if(tab===1)return[['today','Ke hari ini'],['addev','Tambah acara'],['clrev','Hapus acara yang sudah lewat'],['delev','Hapus semua acara'],...st];
if(tab===2)return[['addwc','Tambah jam dunia'],['delwc','Hapus semua jam dunia'],['f24',S.cfg.f24?'Ubah ke format 12 jam':'Ubah ke format 24 jam'],...st];
if(tab===3)return[['swr','Reset stopwatch'],['swc','Hapus semua lap'],['swcopy','Salin hasil lap'],...st];
return TM.st?[['tmx','Hentikan timer'],...st]:[['p1','Atur 1 menit'],['p5','Atur 5 menit'],['p10','Atur 10 menit'],['p15','Atur 15 menit'],['p30','Atur 30 menit'],...st]};
$('#mb').onclick=()=>{if($('.mn'))return closeMn();const m=el('div','mn');m.innerHTML=tabMenu().map(([k,t])=>`<button data-k="${k}">${t}</button>`).join('');app.append(m);requestAnimationFrame(()=>m.classList.add('in'));
m.onclick=async e=>{const k=e.target.dataset.k;if(!k)return;closeMn();
if(k==='sel'){S.al.length?enterSel():toast('Belum ada alarm')}
if(k==='on'){if(!S.al.length)return toast('Belum ada alarm');S.al.forEach(a=>{if(!a.on){a.on=true;a.arm=Date.now()}a.sz=0;a.u=Date.now();sync(a)});save();refresh();toast('Semua alarm dinyalakan')}
if(k==='off'){S.al.forEach(a=>{a.on=false;a.u=Date.now();sync(a)});save();refresh();toast('Semua alarm dimatikan')}
if(k==='del'){if(!S.al.length)return toast('Tidak ada alarm untuk dihapus');if(await ask('Hapus semua alarm?',`${S.al.length} alarm akan dihapus permanen.`,'Hapus semua')){document.querySelectorAll('.card').forEach((c,i)=>setTimeout(()=>c.classList.add('del'),i*60));setTimeout(()=>{S.al=[];save();refresh()},500+S.al.length*60)}}
if(k==='his')openHi();
if(k==='today'){sel=ymd(new Date());cm=new Date();cm.setDate(1);rCal(0,1)}
if(k==='addev')openEv(null,sel);
if(k==='clrev'){const t=ymd(new Date()),n=S.ev.filter(x=>!x.rep&&x.date<t).length;if(!n)return toast('Tidak ada acara yang sudah lewat');if(await ask('Hapus acara yang sudah lewat?',`${n} acara akan dihapus.`,'Hapus')){S.ev=S.ev.filter(x=>x.rep||x.date>=t);save();refresh()}}
if(k==='delev'){if(!S.ev.length)return toast('Belum ada acara');if(await ask('Hapus semua acara?',`${S.ev.length} acara akan dihapus permanen.`,'Hapus semua')){S.ev=[];save();refresh()}}
if(k==='addwc')$('#wa').click();
if(k==='delwc'){if(!S.wc.length)return toast('Belum ada jam dunia');if(await ask('Hapus semua jam dunia?',`${S.wc.length} jam dunia akan dihapus.`,'Hapus semua')){S.wc=[];save();rW()}}
if(k==='f24'){S.cfg.f24=!S.cfg.f24;save();refresh();toast(S.cfg.f24?'Format 24 jam':'Format 12 jam')}
if(k==='swr')$('#sr').click();
if(k==='swc'){if(!SW.lp.length)return toast('Belum ada lap');SW.lp=[];saveSw();swUi()}
if(k==='swcopy'){if(!SW.lp.length)return toast('Belum ada lap');const tx=SW.lp.map((t,i)=>`Lap ${SW.lp.length-i}  +${swTxt(t-(SW.lp[i+1]||0))}  ${swTxt(t)}`).reverse().join('\n');try{await navigator.clipboard.writeText(tx);toast('Hasil lap disalin')}catch(x){toast('Gagal menyalin')}}
if(k==='tmx'){const b=document.querySelector('#tb [data-a="x"]');b&&b.click()}
if(/^p\d+$/.test(k)){const mn=+k.slice(1);tw[0].set(0);tw[1].set(mn);tw[2].set(0);$('#tch').textContent=tmS(tot());toast('Timer diatur '+mn+' menit')}
if(k==='set')openSt()}};
function openHi(){const o=modal(`<h2>Riwayat alarm</h2><div style="margin-top:10px">${S.hi.length?S.hi.map(h=>`<div class="hi"><div>${esc(h.l)}<br><small>${h.tm}</small></div><small>${new Date(h.t).toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</small></div>`).join(''):'<div class="em" style="padding:30px 0">Belum ada alarm yang berbunyi</div>'}</div><div class="btns"><button class="b2" id="c1">Tutup</button>${S.hi.length?'<button class="b1 rd" id="c2">Hapus riwayat</button>':''}</div>`);
$('#c1').onclick=()=>o.close();if(S.hi.length)$('#c2').onclick=()=>{S.hi=[];save();o.close();toast('Riwayat dihapus')}}
function openSt(){const o=modal(`<h2>Pengaturan</h2>${acctHtml()}<div class="st">Format 24 jam<div class="sw${S.cfg.f24?' on':''}" id="s24" role="switch" tabindex="0" aria-label="Format 24 jam" aria-checked="${S.cfg.f24}"></div></div><div class="st" style="flex-wrap:wrap;gap:8px">Tema<div class="seg" id="thm">${[['dark','Gelap'],['light','Terang'],['auto','Otomatis']].map(([k,t])=>`<button class="chip${(S.cfg.th||'dark')===k?' on':''}" data-t="${k}">${t}</button>`).join('')}</div></div><div class="st">Durasi tunda<select id="sz" aria-label="Durasi tunda" style="width:120px;margin:0">${[1,5,10,15,20].map(v=>`<option value="${v}"${v==S.cfg.snz?' selected':''}>${v} menit</option>`).join('')}</select></div><div class="st">Pengingat sebelum alarm<select id="pr" aria-label="Pengingat sebelum alarm" style="width:120px;margin:0">${[[0,'Mati'],[5,'5 menit'],[10,'10 menit'],[15,'15 menit'],[30,'30 menit']].map(([v,t])=>`<option value="${v}"${v==S.cfg.pre?' selected':''}>${t}</option>`).join('')}</select></div><div class="st">Berhenti otomatis<select id="rn" aria-label="Berhenti otomatis" style="width:120px;margin:0">${[1,3,5,10].map(v=>`<option value="${v}"${v==S.cfg.ring?' selected':''}>${v} menit</option>`).join('')}</select></div>${NA.ok?'<button class="b2" id="nt" style="width:100%;margin-top:8px">Tes bunyi alarm (10 detik)</button>':''}<div class="btns"><button class="b1" id="c1">Selesai</button></div>`);
$('#s24').onkeydown=k=>{if(k.key==='Enter'||k.key===' '){k.preventDefault();$('#s24').click()}};$('#s24').onclick=e=>{S.cfg.f24=!S.cfg.f24;e.currentTarget.setAttribute('aria-checked',S.cfg.f24);e.currentTarget.classList.toggle('on',S.cfg.f24);save();refresh()};
$('#thm').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;S.cfg.th=b.dataset.t;save();applyTheme(1);[...$('#thm').children].forEach(c=>c.classList.toggle('on',c===b))};const ao=$('#acc-out');if(ao)ao.onclick=async()=>{if(await ask('Keluar dari akun?','Data akun ini tetap tersimpan di perangkat dan muncul lagi saat kamu masuk.','Keluar'))logout()};const sg=$('#sy-go');if(sg){synUi();sg.onclick=()=>{syncNow(1)}}const ai=$('#acc-in');if(ai)ai.onclick=()=>{o.close();authOpen('login')};
$('#pr').onchange=e=>{S.cfg.pre=+e.target.value;save()};$('#rn').onchange=e=>{S.cfg.ring=+e.target.value;save()};
$('#sz').onchange=e=>{S.cfg.snz=+e.target.value;save()};$('#c1').onclick=()=>o.close();
const nt=$('#nt');if(nt)nt.onclick=()=>{o.close();naTest()}}
