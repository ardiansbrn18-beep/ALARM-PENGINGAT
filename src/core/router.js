/* @berkas: src/core/router.js | navigasi tab dan tombol + | asal: baris 563-568 alarm-pengingat.html */
/* ---------- navigasi & loop ---------- */
$('#nv').innerHTML=[['a','Alarm'],['c','Kalender'],['w','Jam'],['s','Stopwatch'],['t','Timer']].map(([k,t],i)=>`<button data-i="${i}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</svg>${t}</button>`).join('');
function go(n){if(n!==0)exitSel();tab=n;document.querySelectorAll('.pg').forEach((g,i)=>{g.classList.toggle('on',i===n);g.classList.toggle('lf',i<n)});document.querySelectorAll('#nv button').forEach((b,i)=>b.classList.toggle('on',i===n));$('#fab').classList.toggle('hd',n>1||sm);
if(n===0){renderAlarms(null,true);updNx()}if(n===1)rCal(0,1);if(n===2)rTa();if(n===3)swUi();if(n===4)drawTm();document.querySelectorAll('.pg')[n].scrollTop=0}
$('#nv').onclick=e=>{const b=e.target.closest('button');if(b&&+b.dataset.i!==tab)go(+b.dataset.i)};
$('#fab').onclick=()=>tab===0?openAl():openEv(null,sel);
