/* @berkas: src/features/alarms/alarms.js | logika, daftar, dan form alarm | asal: baris 231-275 alarm-pengingat.html */
/* ---------- logika alarm ---------- */
const match=(a,d)=>a.h===d.getHours()&&a.m===d.getMinutes()&&(a.date?a.date===ymd(d):(!a.days.length||a.days.includes(d.getDay())));
function nxt(a,now=new Date()){if(a.date){const d=new Date(a.date+'T'+p(a.h)+':'+p(a.m));return d>now?d:null}
for(let i=0;i<8;i++){const d=new Date(now);d.setDate(d.getDate()+i);d.setHours(a.h,a.m,0,0);if(d>now&&(!a.days.length||a.days.includes(d.getDay())))return d}return null}
function until(d){const m=Math.floor((d-new Date())/6e4),dd=Math.floor(m/1440),h=Math.floor(m%1440/60),mm=m%60;return m<1?'kurang dari 1 menit':[dd&&dd+' hari',h&&h+' jam',mm&&mm+' menit'].filter(Boolean).join(' ')}
function nextA(){let b=null;S.al.forEach(a=>{if(!a.on)return;const d=nxt(a);if(d&&(!b||d<b.d))b={a,d}});return b}
function updNx(){const b=nextA(),t=b?'Alarm dalam '+until(b.d):'Tidak ada alarm aktif';[$('#nx'),$('#cn')].forEach(x=>{if(x.textContent!==t)x.textContent=t})}
const dow=s=>new Date(s+'T00:00').getDay();
const clash=(a,b)=>a.h==b.h&&a.m==b.m&&(a.date&&b.date?a.date==b.date:a.date?!b.days.length||b.days.includes(dow(a.date)):b.date?!a.days.length||a.days.includes(dow(b.date)):!a.days.length||!b.days.length||a.days.some(d=>b.days.includes(d)));
const sched=a=>[a.label,a.date?new Date(a.date+'T00:00').toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'}):a.days.length==7?'Setiap hari':a.days.length?a.days.map(d=>DY[d]).join(', '):'Sekali',a.cat!=='Umum'?a.cat:''].filter(Boolean).join(' · ');
function renderAlarms(nid,stg){
$('#fl').innerHTML=['Semua',...CATS].map(c=>`<button class="chip${c===cat?' on':''}">${c}</button>`).join('');
const L=S.al.filter(a=>(cat==='Semua'||a.cat===cat)&&a.label.toLowerCase().includes(q.toLowerCase())).sort((x,y)=>srt==2?(x.h*60+x.m)-(y.h*60+y.m):srt?x.id-y.id:y.id-x.id);
$('#ls').innerHTML=L.length?L.map((a,i)=>`<div class="card${a.on?'':' off'}${sset.has(a.id)?' sel':''}${stg||a.id===nid?' in':''}" data-id="${a.id}" tabindex="0" role="button" style="--i:${stg?Math.min(i,8):0}"><div class="ck"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg></div><div class="l"><div class="tm">${fmt(a.h,a.m)}</div><div class="sb">${esc(sched(a))}</div>${a.note?`<div class="sb">${esc(a.note)}</div>`:''}</div><div class="sw${a.on?' on':''}" role="switch" tabindex="0" aria-checked="${a.on}" aria-label="Aktifkan alarm ${esc(a.label)}"></div></div>`).join(''):`<div class="em">${S.al.length?'Tidak ada alarm yang cocok':'Belum ada alarm<br>Ketuk + untuk menambah'}</div>`}
function sync(a){const c=$(`.card[data-id="${a.id}"]`);if(c){c.classList.toggle('off',!a.on);c.querySelector('.sw').classList.toggle('on',a.on);c.querySelector('.sw').setAttribute('aria-checked',a.on)}updNx()}
function refresh(n){renderAlarms(n);rCal();rTa();updNx()}
$('#ls').onclick=e=>{const c=e.target.closest('.card');if(!c)return;if(lpf){lpf=0;return}const a=S.al.find(x=>x.id==c.dataset.id);if(sm){sset.has(a.id)?sset.delete(a.id):sset.add(a.id);return selUi()}if(e.target.closest('.sw')){a.on=!a.on;a.u=Date.now();if(a.on)a.arm=Date.now();a.sz=0;save();sync(a)}else openAl(a.id)};
$('#ls').addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const t=e.target.closest('.sw,.card');if(t&&t===e.target){e.preventDefault();t.click()}});
$('#fl').onclick=e=>{const b=e.target.closest('.chip');if(b){cat=b.textContent;renderAlarms(null,true)}};
$('#q').oninput=e=>{q=e.target.value;renderAlarms()};
$('#so').onclick=e=>{srt=(srt+1)%3;e.target.textContent=['Terbaru','Terlama','Jam'][srt];renderAlarms(null,true)};
function openAl(id){const ed=S.al.find(x=>x.id===id),n=new Date(),a=ed||{h:n.getHours(),m:n.getMinutes(),label:'',note:'',cat:'Umum',days:[],date:'',tone:0};let dy=[...a.days];
const o=modal(`<h2>${ed?'Ubah alarm':'Tambah alarm'}</h2><p class="sub" id="cd"></p><div class="wr" id="wr"></div>
<div class="ex" id="ex"><div><input id="lb" maxlength="30" placeholder="Label alarm" aria-label="Label alarm" value="${esc(ed?a.label:'')}"><input id="nt" maxlength="120" placeholder="Catatan (opsional)" aria-label="Catatan alarm" value="${esc(a.note)}">
<div class="row"><select id="ct" aria-label="Kategori alarm">${CATS.map(c=>`<option${c==a.cat?' selected':''}>${c}</option>`).join('')}</select><select id="tn" aria-label="Nada alarm">${TN.map((t,i)=>`<option value="${i}"${i==a.tone?' selected':''}>Nada: ${t}</option>`).join('')}</select></div>
<div class="dys" id="dys">${DY.map((d,i)=>`<button class="chip${dy.includes(i)?' on':''}" data-d="${i}">${d}</button>`).join('')}</div>
<label class="dl">Tanggal tertentu<input type="date" id="dt2" value="${a.date}"></label></div></div>
<div class="err" id="er"></div><div class="btns"><button class="b2" id="mr">Opsi lain</button><button class="b1" id="ok">Selesai</button></div>${ed?'<button class="del2" id="rm">Hapus alarm</button>':''}`);
const wh=wheel(24,a.h,S.cfg.f24?null:i=>((i%12)||12)+' '+(i<12?'AM':'PM')),wm=wheel(60,a.m),col=(t,w)=>{const d=el('div');d.style.flex=1;d.innerHTML=`<b class="wl">${t}</b>`;w.setAttribute('aria-label',t==='J'?'Jam':'Menit');d.append(w);return d};
$('#wr').append(col('J',wh),col('M',wm));
const upd=()=>{$('#cd').textContent='Alarm dalam '+until(nxt({h:wh.get(),m:wm.get(),days:[]}))};
wh.addEventListener('scroll',upd);wm.addEventListener('scroll',upd);requestAnimationFrame(()=>{wh.set(a.h);wm.set(a.m);upd()});
$('#mr').onclick=()=>{const x=$('#ex').classList.toggle('open');$('#mr').textContent=x?'Sembunyikan':'Opsi lain'};
$('#dys').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;const d=+b.dataset.d;dy=dy.includes(d)?dy.filter(x=>x!==d):[...dy,d];b.classList.toggle('on')};
$('#tn').onchange=e=>beep(+e.target.value);
if(ed)$('#rm').onclick=async()=>{if(await ask('Hapus alarm?',`Alarm "${esc(a.label)}" pukul ${fmt(a.h,a.m)} akan dihapus.`)){o.close();delAl(id)}};
$('#ok').onclick=async()=>{const h=wh.get(),m=wm.get(),date=$('#dt2').value;if(!ed&&S.al.length>=300)return err('Batas 300 alarm tercapai');
if(date&&dy.length){$('#ex').classList.add('open');return err('Pilih tanggal ATAU hari ulang, jangan keduanya')}
if(date&&(!ed||ed.date!==date||ed.h!==h||ed.m!==m)&&new Date(date+'T'+p(h)+':'+p(m))<=new Date()){$('#ex').classList.add('open');return err('Tanggal dan jam sudah lewat')}
const n2={id:ed?ed.id:Date.now(),h,m,label:$('#lb').value.trim()||'Alarm',note:$('#nt').value.trim(),cat:$('#ct').value,days:date?[]:[...dy].sort(),date,tone:+$('#tn').value,on:true,arm:Date.now(),u:Date.now(),f:0,sz:0};
const b=S.al.find(x=>x.id!==n2.id&&x.on&&clash(n2,x));
if(b&&!await ask('Alarm bentrok',`Waktunya sama dengan alarm "${esc(b.label)}" (${fmt(b.h,b.m)}). Tetap simpan?`,'Tetap simpan'))return;
if(ed)Object.assign(ed,n2);else S.al.push(n2);
save();o.close();refresh(n2.id);toast('Alarm dalam '+until(nxt(n2)||new Date()));try{Notification.permission==='default'&&Notification.requestPermission()}catch(e){}}}
function delAl(id){const c=$(`.card[data-id="${id}"]`);c&&c.classList.add('del');setTimeout(()=>{S.al=S.al.filter(x=>x.id!==id);save();refresh()},c?450:0)}
