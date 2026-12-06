/* @berkas: src/features/alarms/ring.js | alarm berbunyi, pengecekan jadwal, alarm terlewat | asal: baris 340-366 alarm-pengingat.html */
/* ---------- alarm berbunyi ---------- */
let RQ=[];function ringMore(){const e=$('#rmore');if(e){e.textContent=RQ.length?`+${RQ.length} alarm lain menunggu`:'';e.style.opacity=RQ.length?1:0}}
function showRing(o){if(rg){RQ.push(o);ringMore();return}const v=el('div','rg2');v.setAttribute('role','alertdialog');v.setAttribute('aria-modal','true');v.innerHTML=`<div class="pl"><i></i><i></i><i></i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">${IC.a}</svg></div><div class="rt">${o.time}</div><div class="rl">${esc(o.title)}</div><div class="sub" id="rmore" style="opacity:0;margin-top:10px"></div>${o.note?`<p>${esc(o.note)}</p>`:''}<div class="btns">${o.snz?`<button class="b2" id="zz">Tunda ${S.cfg.snz} menit</button>`:''}<button class="b1" id="off">Matikan</button></div>`;
app.append(v);rg=v;v.nat=!!o.native;ringMore();v.hp=hpush();requestAnimationFrame(()=>requestAnimationFrame(()=>v.classList.add('in')));let k=0;const rr=()=>{const g=Math.min(1,.25+k++*.04);if(o.native)return;beep(o.tone,g);navigator.vibrate&&k%3==1&&navigator.vibrate([400,200,400])};rr();si=setInterval(rr,1000);rto=setTimeout(()=>{hideRing();toast('Alarm berhenti otomatis')},S.cfg.ring*6e4);document.title='⏰ '+o.title;try{ac&&ac.state==='suspended'&&toast('Suara diblokir browser. Ketuk layar untuk mengaktifkan.')}catch(x){}
v.querySelector('#off').onclick=()=>{hideRing();if(o.native){RQ=[];naStopRing()}};if(o.snz)v.querySelector('#zz').onclick=()=>{hideRing();o.snz();toast(`Ditunda ${S.cfg.snz} menit`)}}
function hideRing(){clearInterval(si);clearTimeout(rto);document.title=dtl;navigator.vibrate&&navigator.vibrate(0);if(rg){const r=rg;if(r.hp)hback();r.classList.remove('in');setTimeout(()=>r.remove(),500);rg=null;if(RQ.length){const nx=RQ.shift();setTimeout(()=>showRing(nx),550)}}}
function occ(a,from,to){const lo=Math.max(from,a.arm||0),d0=new Date(lo);d0.setHours(0,0,0,0);let best=null;
for(const d=new Date(d0);d.getTime()<=to&&d-d0<9*864e5;d.setDate(d.getDate()+1)){const t=new Date(d);t.setHours(a.h,a.m,0,0);const x=t.getTime();
if(x>lo&&x<=to&&(a.ev?evOn(a,ymd(t)):a.date?a.date===ymd(t):(!a.days.length||a.days.includes(t.getDay()))))best=x}return best}
function fire(a,z,x){const t=a.ev?a.title:a.label;
if(!z){S.hi.unshift({t:x||Date.now(),l:t,tm:fmt(a.h,a.m)});S.hi=S.hi.slice(0,50);if(!a.ev&&!a.days.length){a.on=false;a.u=Date.now();sync(a)}}
save();if(typeof naActive==='function'&&naActive()){if(a.ev)toast('Acara: '+t);return}showRing({time:fmt(a.h,a.m),title:t,note:a.note,tone:a.tone,snz:()=>{a.sz=Date.now()+S.cfg.snz*6e4;save()}});note('⏰ '+t,fmt(a.h,a.m))}
let LC=0,MS=[];try{LC=+(localStorage.getItem(KU('alarm_lc'))||0)}catch(e){}
function chk(){if(typeof NA!=='undefined'&&NA.hold)return;const now=Date.now(),last=LC&&now-LC<864e5&&LC<=now?LC:now-1500,pre=S.cfg.pre*6e4;LC=now;
[...S.al,...S.ev].forEach(a=>{
if(a.sz&&now>=a.sz){a.sz=0;fire(a,1);return}
if(!(a.ev||a.on))return;
const x=occ(a,Math.max(last,a.f||0),now);
if(x){a.f=x;if(now-x<=6e5)fire(a,0,x);else{MS.push([a,x]);if(!a.ev&&!a.days.length){a.on=false;a.u=Date.now();sync(a)}S.hi.unshift({t:x,l:(a.ev?a.title:a.label)+' (terlewat)',tm:fmt(a.h,a.m)});S.hi=S.hi.slice(0,50);save()}}
if(pre){const y=occ(a,last+pre,now+pre);if(y&&y>now&&a.pf!==y){a.pf=y;const t=a.ev?a.title:a.label;toast(`Pengingat: "${t}" berbunyi pukul ${fmt(a.h,a.m)}`);note('Pengingat alarm',t+' · '+fmt(a.h,a.m))}}});
if(MS.length)showMissed()}
function showMissed(){const L=MS.splice(0);const o=modal(`<h2>Alarm terlewat</h2><p class="sub">Aplikasi sedang tidak aktif saat ${L.length>1?'alarm-alarm ini':'alarm ini'} seharusnya berbunyi.</p><div style="margin-top:8px">${L.slice(0,15).map(([a,x])=>`<div class="hi"><div>${esc(a.ev?a.title:a.label)}</div><small>${new Date(x).toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</small></div>`).join('')}${L.length>15?`<div class="hi"><small>+${L.length-15} lainnya (lihat Riwayat)</small></div>`:''}</div><div class="btns"><button class="b1" id="c1">Mengerti</button></div>`);o.querySelector('#c1').onclick=()=>o.close();note('Alarm terlewat',L.length+' alarm tidak sempat berbunyi')}
function syncS(){try{const raw=localStorage.getItem(KU('alarm_app'))||'';if(raw&&raw!==LS){LS=raw;const n2=norm(JSON.parse(raw)),same=JSON.stringify({...n2,sy:0})===JSON.stringify({...S,sy:0});S=n2;if(!same){applyTheme();refresh()}}}catch(e){}}
const stLC=()=>{try{localStorage.setItem(KU('alarm_lc'),String(LC))}catch(e){}};let tk=0;
let dayK=ymd(new Date());setInterval(()=>{const dn=ymd(new Date());if(dn!==dayK){if(sel===dayK){sel=dn;cm=new Date();cm.setDate(1)}dayK=dn;refresh()}syncS();chk();if(typeof naPoll==='function')naPoll();updNx();tickTm();nowLine();if(++tk%5==0)stLC()},1000);
addEventListener('pagehide',stLC);addEventListener('storage',e=>{if(e.key===KU('alarm_app'))syncS()});
addEventListener('visibilitychange',()=>{if(!document.hidden){syncS();chk()}});
