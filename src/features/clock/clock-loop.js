/* @berkas: src/features/clock/clock-loop.js | loop animasi jam, stopwatch, timer | asal: baris 569-572 alarm-pengingat.html */
function loop(){const n=new Date();
if(tab===2){const ms=n.getSeconds()+n.getMilliseconds()/1e3,mi=n.getMinutes()+ms/60,h=n.getHours()%12+mi/60,H=n.getHours(),r=(i,d)=>$(i).setAttribute('transform',`rotate(${d} 100 100)`);r('#hh',h*30);r('#hm',mi*6);r('#hs',ms*6);
$('#dg').textContent=S.cfg.f24?`${p(H)}:${p(n.getMinutes())}:${p(n.getSeconds())}`:`${(H%12)||12}:${p(n.getMinutes())}:${p(n.getSeconds())} ${H<12?'AM':'PM'}`}
if(tab===2)document.querySelectorAll('.wt').forEach(e=>{const t=wtm(e.dataset.z);if(e.textContent!==t)e.textContent=t});if(tab===3&&SW.on)$('#sd').textContent=swTxt();if(TM.st===1&&tab===4)drawTm();(tab===2||(tab===3&&SW.on)||(tab===4&&TM.st===1))?requestAnimationFrame(loop):setTimeout(()=>requestAnimationFrame(loop),120)}
