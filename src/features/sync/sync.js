/* @berkas: src/features/sync/sync.js | sinkronisasi data ke Supabase | asal: baris 507-562 alarm-pengingat.html */
/* ---------- sinkron data ke Supabase (REST /rest/v1, RLS per pengguna) ---------- */
const hs=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return(h>>>0).toString(36)};
const serA=a=>JSON.stringify([a.h,a.m,a.label,a.note,a.cat,a.days,a.date,a.tone,a.on?1:0]),serE=e=>JSON.stringify([e.title,e.date,e.h,e.m,e.rep,e.ad?1:0]);
const cfgS=()=>{const c={...S.cfg};delete c.th;return c},cfgSig=()=>hs(JSON.stringify([cfgS(),S.wc]));
const SYN={run:0,again:0,t:null,msg:''};
function schedSync(){if(!AU||!SB.on)return;clearTimeout(SYN.t);SYN.t=setTimeout(()=>syncNow(),1500)}
async function rest(path,o){o=o||{};if(!AU)return{ok:false,st:401,j:null,auth:1};if(AU.exp-Date.now()<6e4)await refreshSess();
for(let k=0;k<2;k++){if(!AU)return{ok:false,st:401,j:null,auth:1};const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),20000);
try{const h={apikey:SB.key,Authorization:'Bearer '+AU.at,'Content-Type':'application/json'};if(o.prefer)h.Prefer=o.prefer;
const r=await fetch(SB.url.replace(/\/+$/,'')+'/rest/v1/'+path,{method:o.method||'GET',headers:h,body:o.body?JSON.stringify(o.body):undefined,signal:ctl.signal});
let j=null;try{j=await r.json()}catch(e){}
if(r.status===401&&k===0){await refreshSess();continue}
if(r.status===401)return{ok:false,st:401,j,auth:1};
return{ok:r.ok,st:r.status,j}}catch(e){return{ok:false,st:0,j:null,net:true}}finally{clearTimeout(tm)}}
return{ok:false,st:401,j:null,auth:1}}
const rowA=a=>({user_id:AU.id,id:a.id,h:a.h,m:a.m,label:a.label,note:a.note,cat:a.cat,days:a.days,on_date:a.date||null,tone:a.tone,enabled:!!a.on,deleted:false,u:a.u||0});
const rowE=e=>({user_id:AU.id,id:e.id,title:e.title,on_date:e.date,h:e.h,m:e.m,rep:e.rep||'',allday:!!e.ad,deleted:false,u:e.u||0});
const tombA=(id,u)=>({user_id:AU.id,id,h:0,m:0,label:'Alarm',note:'',cat:'Umum',days:[],on_date:null,tone:0,enabled:false,deleted:true,u});
const tombE=(id,u)=>({user_id:AU.id,id,title:'Acara',on_date:'2000-01-01',h:0,m:0,rep:'',allday:false,deleted:true,u});
const fromA=r=>({id:+r.id,h:+r.h,m:+r.m,label:r.label,note:r.note,cat:r.cat,days:Array.isArray(r.days)?r.days:[],date:r.on_date||'',tone:+r.tone,on:!!r.enabled,u:+r.u||0,arm:+r.u||0});
const fromE=r=>({id:+r.id,ev:1,title:r.title,date:r.on_date,h:+r.h,m:+r.m,rep:r.rep||'',ad:r.allday?1:0,u:+r.u||0});
async function pull(tb,cur){let rows=[],c=cur;for(let i=0;i<6;i++){const r=await rest(tb+'?select=*&user_id=eq.'+AU.id+'&order=updated_at.asc&limit=1000'+(c?'&updated_at=gte.'+encodeURIComponent(c):''));if(!r.ok||!Array.isArray(r.j))return{err:r};rows=rows.concat(r.j);if(r.j.length<1000)break;c=r.j[r.j.length-1].updated_at}return{rows}}
function applyRemote(k,rows){let ch=0;const L=k==='a'?S.al:S.ev,mk=k==='a'?fromA:fromE,ser=k==='a'?serA:serE;
rows.forEach(r=>{if(!r||typeof r!=='object')return;const id=+r.id;if(!Number.isFinite(id))return;const key=k+id,i=L.findIndex(x=>x.id===id),loc=i>=0?L[i]:null,ru=+r.u||0;
if(r.deleted){if(loc&&(loc.u||0)<=ru){L.splice(i,1);delete S.sy.s[key];ch=1}else if(loc){delete S.sy.s[key]}else delete S.sy.s[key];return}
if(!loc&&S.sy.s[key]!==undefined)return;
if(!loc||ru>(loc.u||0)){const v=(k==='a'?norm({al:[mk(r)]}).al:norm({ev:[mk(r)]}).ev)[0];if(!v)return;if(loc){v.f=loc.f;v.sz=loc.sz;L[i]=v}else L.push(v);S.sy.s[key]=hs(ser(v));ch=1}
else if(ru===(loc.u||0)&&hs(ser(loc))===hs(ser((k==='a'?norm({al:[mk(r)]}).al:norm({ev:[mk(r)]}).ev)[0]||loc)))S.sy.s[key]=hs(ser(loc))});
return ch}
function collect(){const now=Date.now(),o={a:{rows:[],keys:[]},e:{rows:[],keys:[]},st:null};
for(const [k,L,ser,row,tomb] of [['a',S.al,serA,rowA,tombA],['e',S.ev,serE,rowE,tombE]]){const ids=new Set(L.map(x=>x.id));
L.forEach(x=>{const key=k+x.id,sg=hs(ser(x));if(S.sy.s[key]===sg)return;if((x.u||0)<=S.sy.last)x.u=now;o[k].rows.push(row(x));o[k].keys.push([key,sg])});
Object.keys(S.sy.s).forEach(key=>{if(key[0]===k&&!ids.has(+key.slice(1))){o[k].rows.push(tomb(+key.slice(1),now));o[k].keys.push([key,null])}})}
const sg=cfgSig();if(sg!==S.sy.ss){if(S.sy.cu<=S.sy.last)S.sy.cu=now;o.st={sg,row:{user_id:AU.id,cfg:cfgS(),wc:S.wc,u:S.sy.cu}}}
return o}
async function pushRows(tb,rows){const badIdx=new Set(),P='resolution=merge-duplicates,return=minimal',Q=tb+'?on_conflict=user_id,id';let bad=0;
for(let i=0;i<rows.length;i+=100){const part=rows.slice(i,i+100),r=await rest(Q,{method:'POST',prefer:P,body:part});if(r.ok)continue;
if(r.net||r.auth||r.st===404||r.st===403||r.st>=500)return{fail:r};
for(let j=0;j<part.length;j++){const r2=await rest(Q,{method:'POST',prefer:P,body:[part[j]]});if(!r2.ok){if(r2.net||r2.auth||r2.st>=500)return{fail:r2};badIdx.add(i+j);bad++}}}
return{badIdx,bad}}
function synErr(r){if(r.net)return 'Offline. Akan dicoba lagi otomatis.';const c=r.j&&r.j.code;if(r.auth||r.st===401)return 'Sesi berakhir. Masuk lagi untuk menyinkronkan.';if(c==='PGRST205'||c==='42P01'||r.st===404)return 'Tabel database belum dibuat. Jalankan file SQL di Supabase SQL Editor.';if(r.st===403||c==='42501')return 'Akses ditolak. Pastikan RLS dan GRANT di file SQL sudah dijalankan.';return 'Sinkron gagal ('+(r.st||'jaringan')+(c?': '+c:'')+').'}
async function syncNow(manual){if(!AU||!SB.on)return;if(SYN.run){SYN.again=1;return}
if(!navigator.onLine&&!manual){SYN.msg='Offline. Akan dicoba lagi otomatis.';synUi();return}
SYN.run=1;synUi();let ch=0,fail=null,bad=0;
try{
for(const [k,tb,cur] of [['a','alarms','pa'],['e','events','pe']]){const g=await pull(tb,S.sy[cur]);if(g.err){fail=g.err;break}if(applyRemote(k,g.rows))ch=1;if(g.rows.length){const lu=g.rows[g.rows.length-1].updated_at;if(RC.test(lu))S.sy[cur]=lu}}
if(!fail){const r=await rest('user_settings?select=*&user_id=eq.'+AU.id);if(!r.ok||!Array.isArray(r.j))fail=r;else if(r.j[0]&&typeof r.j[0]==='object'&&(S.sy.ss===''||(+r.j[0].u||0)>S.sy.cu)){const n=norm({cfg:{...(r.j[0].cfg||{}),th:S.cfg.th},wc:r.j[0].wc});S.cfg=n.cfg;S.wc=n.wc;S.sy.cu=+r.j[0].u||0;S.sy.ss=cfgSig();ch=1}}
if(!fail){const c=collect();
for(const [tb,x] of [['alarms',c.a],['events',c.e]]){if(!x.rows.length)continue;const p=await pushRows(tb,x.rows);if(p.fail){fail=p.fail;break}bad+=p.bad;x.keys.forEach(([key,sg],i)=>{if(p.badIdx.has(i))return;if(sg===null)delete S.sy.s[key];else S.sy.s[key]=sg})}
if(!fail&&c.st){const r=await rest('user_settings?on_conflict=user_id',{method:'POST',prefer:'resolution=merge-duplicates,return=minimal',body:[c.st.row]});if(!r.ok)fail=r;else S.sy.ss=c.st.sg}}
if(fail)SYN.msg=synErr(fail);else{S.sy.last=Date.now();SYN.msg=bad?bad+' item tidak bisa disinkronkan.':''}
save(1);if(ch){refresh();rW()}
}catch(e){SYN.msg='Sinkron gagal. Coba lagi.'}
finally{SYN.run=0;synUi();if(SYN.again){SYN.again=0;schedSync()}}}
function synUi(){const e=$('#sy-st');if(!e)return;e.textContent=SYN.run?'Menyinkronkan…':SYN.msg||(S.sy.last?'Tersinkron '+new Date(S.sy.last).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}):'Belum pernah disinkronkan');const b=$('#sy-go');if(b)b.disabled=!!SYN.run}
const synHtml=()=>AU?`<div class="st" style="gap:10px"><div style="min-width:0"><div>Sinkronisasi</div><div class="sub" id="sy-st" style="text-align:left;margin:2px 0 0"></div></div><button class="chip" id="sy-go">Sinkronkan</button></div>`:'';
