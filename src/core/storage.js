/* @berkas: src/core/storage.js | memuat dan menyimpan data lokal | asal: baris 208-212 alarm-pengingat.html */
const def=()=>norm({});let S,LS='',sfw=0;
function stFail(){if(!sfw){sfw=1;setTimeout(()=>{sfw=0},6e4);setTimeout(()=>toast('Penyimpanan penuh atau diblokir browser, perubahan tidak tersimpan.'),1500)}}
function load(){try{LS=localStorage.getItem(KU('alarm_app'))||'';return norm(JSON.parse(LS))}catch(e){return def()}}
S=load();
const save=q=>{try{const j=JSON.stringify(S);if(j!==LS){localStorage.setItem(KU('alarm_app'),j);LS=j;if(!q)schedSync();if(typeof naSync==='function')naSync()}}catch(e){stFail()}};
