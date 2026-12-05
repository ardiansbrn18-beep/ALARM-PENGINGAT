/* @berkas: src/core/state.js | tema, format jam, state UI global | asal: baris 213-218 alarm-pengingat.html */
const mq=matchMedia('(prefers-color-scheme: light)');
const SU='<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',MO='<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>';
function applyTheme(a){const t=S.cfg.th||'dark',l=t==='light'||(t==='auto'&&mq.matches),r=document.documentElement;if(a){r.classList.add('tt');setTimeout(()=>r.classList.remove('tt'),600)}r.dataset.theme=l?'light':'dark';$('#tc').content=l?'#f2f3f7':'#000000';$('#tg').innerHTML=`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="animation:rot .5s var(--sp)">${l?MO:SU}</svg>`}
mq.addEventListener&&mq.addEventListener('change',()=>applyTheme(1));
const fmt=(h,m)=>S.cfg.f24?p(h)+':'+p(m):((h%12)||12)+':'+p(m)+' '+(h<12?'AM':'PM');
let tab=0,q='',cat='Semua',srt=2,cm=new Date(),sel=ymd(new Date()),ac,si,rg,rto,dtl=document.title;cm.setDate(1);
