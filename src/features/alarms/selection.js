/* @berkas: src/features/alarms/selection.js | mode pilih dan hapus banyak alarm | asal: baris 276-287 alarm-pengingat.html */
/* ---------- mode pilih ---------- */
addEventListener('keydown',e=>{if(e.key==='Escape'){const o=[...document.querySelectorAll('.ov:not(.out)')].pop();if(o)o.close()}});
addEventListener('popstate',()=>{const cur=(history.state&&history.state.d)||0;while(HD>cur){const o=[...document.querySelectorAll('.ov:not(.out)')].pop();if(o){HD--;o.close(1)}else if(sm){HD--;exitSel(1)}else if(rg){HD=cur;toast('Ketuk Matikan atau Tunda untuk menghentikan alarm');rg.hp=hpush();break}else{HD=cur;break}}});
let sm=false,shp=0,sset=new Set(),lpt,lpf;const P0=()=>document.querySelectorAll('.pg')[0];
function selUi(){document.querySelectorAll('#ls .card').forEach(c=>c.classList.toggle('sel',sset.has(+c.dataset.id)));$('#sn').textContent=sset.size+' dipilih';$('#sd2').classList.toggle('off',!sset.size);$('#sd2').textContent=sset.size?`Hapus (${sset.size})`:'Hapus';
const all=[...document.querySelectorAll('#ls .card')].every(c=>sset.has(+c.dataset.id));$('#sa').textContent=all&&sset.size?'Kosongkan':'Semua'}
function enterSel(id){if(tab!==0)go(0);sm=true;shp=hpush();sset=new Set(id?[id]:[]);P0().classList.add('selmode');$('#sbar').classList.add('on');$('#fab').classList.add('hd');selUi();navigator.vibrate&&navigator.vibrate(15)}
function exitSel(p){if(!sm)return;sm=false;if(p!==1&&shp)hback();sset.clear();P0().classList.remove('selmode');$('#sbar').classList.remove('on');$('#fab').classList.toggle('hd',tab>1);selUi()}
$('#ls').addEventListener('pointerdown',e=>{const c=e.target.closest('.card');if(!c||sm)return;lpt=setTimeout(()=>{lpf=1;enterSel(+c.dataset.id)},500)});
['pointerup','pointerleave','pointercancel'].forEach(t=>$('#ls').addEventListener(t,()=>clearTimeout(lpt)));$('#ls').addEventListener('contextmenu',e=>e.preventDefault());
$('#sx').onclick=exitSel;$('#sa').onclick=()=>{const cs=[...document.querySelectorAll('#ls .card')].map(c=>+c.dataset.id);if(cs.every(i=>sset.has(i)))sset.clear();else cs.forEach(i=>sset.add(i));selUi()};
$('#sd2').onclick=async()=>{const n=sset.size;if(!n)return;if(await ask(`Hapus ${n} alarm?`,'Alarm yang dipilih akan dihapus permanen.',`Hapus ${n}`)){const ids=[...sset];ids.forEach((id,i)=>{const c=$(`.card[data-id="${id}"]`);c&&setTimeout(()=>c.classList.add('del'),i*60)});setTimeout(()=>{S.al=S.al.filter(a=>!ids.includes(a.id));save();exitSel();refresh();toast(`${n} alarm dihapus`)},450+ids.length*60)}};
