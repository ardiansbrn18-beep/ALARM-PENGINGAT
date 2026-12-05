/* @berkas: src/core/helpers.js | helper dasar: $, p, ymd, esc, el, ikon | asal: baris 179-184 alarm-pengingat.html */
const $=s=>document.querySelector(s),p=n=>String(n).padStart(2,'0'),ymd=d=>d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const el=(t,c)=>{const e=document.createElement(t);if(c)e.className=c;return e};
const CATS=['Umum','Kerja','Kuliah','Pribadi'],TN=['Klasik','Lembut','Digital'],DY=['Min','Sen','Sel','Rab','Kam','Jum','Sab'],IH=48,app=$('#app');
const IC={a:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M4 5l3-2M20 5l-3-2"/>',c:'<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 10h18M8 2v4M16 2v4"/>',w:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',s:'<circle cx="12" cy="14" r="8"/><path d="M12 14V9M9 3h6"/>',t:'<path d="M6 3h12M6 21h12M7 3c0 6 5 6 5 9s-5 3-5 9M17 3c0 6-5 6-5 9s5 3 5 9"/>'};
const PL='<svg viewBox="0 0 24 24" width="30" fill="#4a86ff"><path d="M7 4l13 8-13 8z"/></svg>',PS='<svg viewBox="0 0 24 24" width="30" fill="#4a86ff"><rect x="6" y="4" width="4" height="16" rx="1.5"/><rect x="14" y="4" width="4" height="16" rx="1.5"/></svg>',ST='<svg viewBox="0 0 24 24" width="28" fill="#4a86ff"><rect x="4" y="4" width="16" height="16" rx="3"/></svg>';
