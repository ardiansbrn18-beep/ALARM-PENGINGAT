/* @berkas: src/core/validators.js | validasi dan normalisasi data | asal: baris 195-207 alarm-pengingat.html */
const num=(x,lo,hi)=>{x=+x;return Number.isInteger(x)&&x>=lo&&x<=hi},str=(x,n)=>typeof x==='string'?x.slice(0,n):'',AR=x=>Array.isArray(x)?x:[],RD=/^\d{4}-\d\d-\d\d$/;
function okz(z){try{new Intl.DateTimeFormat('en',{timeZone:z});return true}catch(e){return false}}
const RC=/^\d{4}-\d\d-\d\d[T ][\d:.]+(Z|[+-]\d\d(:?\d\d)?)?$/;
function SYN0(y){y=y&&typeof y==='object'?y:{};const s={};if(y.s&&typeof y.s==='object'){let n=0;for(const k of Object.keys(y.s)){if(n>=1500)break;if(/^[ae]\d{1,16}$/.test(k)&&typeof y.s[k]==='string'&&y.s[k].length<=12){s[k]=y.s[k];n++}}}
return{pa:RC.test(y.pa)?y.pa:'',pe:RC.test(y.pe)?y.pe:'',cu:ts(y.cu),ss:str(y.ss,12),last:ts(y.last),s}}
function norm0(d){d=d&&typeof d==='object'?d:{};const c=d.cfg&&typeof d.cfg==='object'?d.cfg:{},rid=()=>Date.now()+Math.floor(Math.random()*1e4);
return{al:AR(d.al).filter(a=>a&&num(a.h,0,23)&&num(a.m,0,59)).map(a=>({id:+a.id||rid(),h:+a.h,m:+a.m,label:str(a.label,30)||'Alarm',note:str(a.note,120),cat:CATS.includes(a.cat)?a.cat:'Umum',days:[...new Set(AR(a.days).map(Number).filter(x=>Number.isInteger(x)&&x>=0&&x<=6))],date:okd(a.date)?a.date:'',tone:num(a.tone,0,2)?+a.tone:0,on:!!a.on,arm:+a.arm||0,u:+a.u||0,f:+a.f||0,sz:+a.sz||0})),
ev:AR(d.ev).filter(e=>e&&num(e.h,0,23)&&num(e.m,0,59)&&okd(e.date)).map(e=>({id:+e.id||rid(),ev:1,title:str(e.title,40)||'Acara',date:e.date,h:+e.h,m:+e.m,rep:['d','w','m','y'].includes(e.rep)?e.rep:'',ad:e.ad?1:0,u:+e.u||0,f:+e.f||0,sz:+e.sz||0})),
hi:AR(d.hi).filter(h=>h&&typeof h==='object').slice(0,50).map(h=>({t:+h.t||0,l:str(h.l,60),tm:str(h.tm,12)})),
wc:AR(d.wc).filter(z=>typeof z==='string'&&z.length<60&&okz(z)),
cfg:{f24:c.f24!==false,snz:[1,5,10,15,20].includes(+c.snz)?+c.snz:5,th:['dark','light','auto'].includes(c.th)?c.th:'dark',pre:[0,5,10,15,30].includes(+c.pre)?+c.pre:10,ring:[1,3,5,10].includes(+c.ring)?+c.ring:5},sy:SYN0(d.sy)}}
const okd=x=>RD.test(x)&&ymd(new Date(x+'T00:00'))===x,ts=x=>{x=+x;return Number.isFinite(x)&&x>=0&&x<4e12?x:0};
function norm(d){const o=norm0(d),seen=new Set(),u=a=>{while(seen.has(a.id))a.id+=1;seen.add(a.id);return a};o.al=o.al.slice(0,300).map(u);o.ev=o.ev.slice(0,1000).map(u);o.wc=[...new Set(o.wc)].slice(0,30);o.al.forEach(a=>{a.arm=ts(a.arm);a.u=ts(a.u);a.f=ts(a.f);a.sz=ts(a.sz)});o.ev.forEach(e=>{e.u=ts(e.u);e.f=ts(e.f);e.sz=ts(e.sz)});return o}
