/* @berkas: src/features/clock/analog-clock.js | jam analog | asal: baris 387-391 alarm-pengingat.html */
/* ---------- jam analog ---------- */
(()=>{let s='<circle cx="100" cy="100" r="98" style="fill:var(--c);stroke:var(--ln)" stroke-width="3"/>';
for(let i=0;i<60;i++){const b=i%5==0,a=i*Math.PI/30,r1=b?86:90,sn=Math.sin(a),cs=-Math.cos(a);s+=`<line x1="${100+r1*sn}" y1="${100+r1*cs}" x2="${100+95*sn}" y2="${100+95*cs}" style="stroke:var(${b?'--tx':'--m2'})" stroke-width="${b?2:1}" stroke-linecap="round"/>`}
for(let i=1;i<=12;i++){const a=i*Math.PI/6;s+=`<text x="${100+68*Math.sin(a)}" y="${100-68*Math.cos(a)+6}" style="fill:var(--tx)" font-size="17" text-anchor="middle">${i}</text>`}
s+='<g id="hh"><line x1="100" y1="100" x2="100" y2="56" style="stroke:var(--tx)" stroke-width="4" stroke-linecap="round"/></g><g id="hm"><line x1="100" y1="100" x2="100" y2="36" style="stroke:var(--tx)" stroke-width="4" stroke-linecap="round"/></g><g id="hs"><line x1="100" y1="114" x2="100" y2="30" stroke="#2b7cff" stroke-width="2" stroke-linecap="round"/></g><circle cx="100" cy="100" r="4" style="fill:var(--c)" stroke="#2b7cff" stroke-width="2"/>';$('#ck').innerHTML=s})();
