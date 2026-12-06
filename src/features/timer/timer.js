/* @berkas: src/features/timer/timer.js | timer | asal: baris 413-426 alarm-pengingat.html */
/* ---------- timer ---------- */
const TM={st:0,end:0,left:0,tot:0},tw=[wheel(24,0),wheel(60,5),wheel(60,0)],tmS=s=>p(Math.floor(s/3600))+':'+p(Math.floor(s%3600/60))+':'+p(s%60),tot=()=>tw[0].get()*3600+tw[1].get()*60+tw[2].get();
['Jam','Menit','Detik'].forEach((n,i)=>tw[i].setAttribute('aria-label',n));$('#tw').append(tw[0],Object.assign(el('div','cl'),{textContent:':'}),tw[1],Object.assign(el('div','cl'),{textContent:':'}),tw[2]);
tw.forEach(w=>w.addEventListener('scroll',()=>{$('#tch').textContent=tmS(tot())}));requestAnimationFrame(()=>tw.forEach(w=>w.set(w.v)));
function rTm(){$('#tse').classList.toggle('hid',TM.st>0);$('#trn').classList.toggle('hid',TM.st===0);
$('#tb').innerHTML=TM.st?`<button class="rb" data-a="x" aria-label="Berhenti">${ST}</button><button class="rb" data-a="${TM.st==1?'p':'r'}" aria-label="${TM.st==1?'Jeda':'Lanjut'}">${TM.st==1?PS:PL}</button>`:`<button class="rb pill" data-a="s" aria-label="Mulai timer">${PL}</button>`;
if(TM.st===1||TM.st===2){const h=Math.floor(TM.tot/3600),m=Math.floor(TM.tot%3600/60),s=TM.tot%60;$('#tl').textContent='Total '+[h&&h+' jam',m&&m+' menit',s&&s+' detik'].filter(Boolean).join(' ')}}
$('#tb').onclick=e=>{const bt=e.target.closest('button');if(!bt)return;const a=bt.dataset.a;
if(a==='s'){const t=tot();if(!t)return toast('Atur durasi dulu');TM.tot=t;TM.end=Date.now()+t*1e3;TM.st=1}
if(a==='p'){TM.left=TM.end-Date.now();TM.st=2}if(a==='r'){TM.end=Date.now()+TM.left;TM.st=1}if(a==='x')TM.st=0;saveTm();rTm();drawTm()};
const saveTm=()=>{try{localStorage.setItem(KU('alarm_tm'),JSON.stringify(TM))}catch(e){}if(typeof naSync==='function')naSync()};
try{const t=JSON.parse(localStorage.getItem(KU('alarm_tm'))||'null');if(t&&[0,1,2].includes(t.st)&&Number.isFinite(t.end)&&Number.isFinite(t.left)&&Number.isFinite(t.tot)){Object.assign(TM,{st:t.st,end:t.end,left:t.left,tot:t.tot});if(TM.st===1&&TM.end<=Date.now()){TM.st=0;saveTm();setTimeout(()=>toast('Timer selesai saat aplikasi tertutup'),700)}}}catch(e){}
function drawTm(){const l=TM.st===1?Math.max(0,TM.end-Date.now()):TM.st===2?TM.left:TM.tot*1e3;$('#tt').textContent=tmS(Math.ceil(l/1e3));$('#tpg').style.strokeDashoffset=766.5*(1-(TM.tot?l/(TM.tot*1e3):1))}
function tickTm(){if(TM.st===1&&TM.end-Date.now()<=0){TM.st=0;saveTm();rTm();if(!(typeof naActive==='function'&&naActive()))showRing({time:tmS(TM.tot),title:'Timer selesai',tone:0})}}
