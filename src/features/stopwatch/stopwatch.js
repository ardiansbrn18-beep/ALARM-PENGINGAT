/* @berkas: src/features/stopwatch/stopwatch.js | stopwatch | asal: baris 403-412 alarm-pengingat.html */
/* ---------- stopwatch ---------- */
const FL='<svg viewBox="0 0 24 24" width="28" fill="none" stroke="#4a86ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>',SW={on:0,t0:0,ac:0,lp:[]},swMs=()=>SW.ac+(SW.on?Date.now()-SW.t0:0);
function swTxt(m){const t=Math.floor((m==null?swMs():m)/10);return p(Math.floor(t/6000))+':'+p(Math.floor(t/100)%60)+'.'+p(t%100)}
function swUi(){$('#sp').innerHTML=SW.on?PS:PL;$('#sp').setAttribute('aria-label',SW.on?'Jeda':'Mulai');$('#sd').textContent=swTxt();const b=$('#sl');b.style.opacity=SW.on?1:.35;b.style.pointerEvents=SW.on?'':'none';
const h=SW.lp.map((t,i)=>`<div class="lr"><span>Lap ${SW.lp.length-i}</span><span>+${swTxt(t-(SW.lp[i+1]||0))}</span><span>${swTxt(t)}</span></div>`).join('');if($('#lp').dataset.h!==h){$('#lp').dataset.h=h;$('#lp').innerHTML=h}}
const saveSw=()=>{try{localStorage.setItem(KU('alarm_sw'),JSON.stringify(SW))}catch(e){}if(typeof naSync==='function')naSync()};
try{const w=JSON.parse(localStorage.getItem(KU('alarm_sw'))||'null');if(w&&Number.isFinite(w.ac)&&Number.isFinite(w.t0)&&Array.isArray(w.lp)){SW.on=w.on?1:0;SW.t0=w.t0;SW.ac=w.ac;SW.lp=w.lp.filter(Number.isFinite).slice(0,200)}}catch(e){}
$('#sl').innerHTML=FL;$('#sl').onclick=()=>{if(SW.on){SW.lp.unshift(swMs());saveSw();swUi()}};
$('#sr').innerHTML=ST;$('#sr').onclick=()=>{SW.on=0;SW.ac=0;SW.lp=[];saveSw();swUi()};
$('#sp').onclick=()=>{if(SW.on){SW.ac+=Date.now()-SW.t0;SW.on=0}else{SW.t0=Date.now();SW.on=1}saveSw();swUi()};swUi();
