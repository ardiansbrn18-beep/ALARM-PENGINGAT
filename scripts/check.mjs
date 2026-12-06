// Pemeriksaan cepat: npm run check
// 1) semua <script src> di index.html ada berkasnya, 2) sintaksnya valid,
// 3) semua berkas .js di src (selain config) terdaftar di index.html.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const src = path.resolve('src');
const html = fs.readFileSync(path.join(src, 'index.html'), 'utf8');
const listed = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
let bad = 0;
const fail = (m) => { console.error('GAGAL:', m); bad++; };

for (const f of listed) {
  const p = path.join(src, f);
  if (!fs.existsSync(p)) { fail('berkas tidak ada: ' + f); continue; }
  try { new vm.Script(fs.readFileSync(p, 'utf8'), { filename: f }); }
  catch (e) { fail('sintaks ' + f + ': ' + e.message); }
}
const walk = (d) => fs.readdirSync(d, { withFileTypes: true })
  .flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
for (const p of walk(src)) {
  const rel = path.relative(src, p).split(path.sep).join('/');
  if (rel.endsWith('.js') && rel !== 'sw.js' && !rel.startsWith('vendor/') && rel !== 'config/config.example.js' && !listed.includes(rel)) {
    fail('berkas .js belum terdaftar di index.html: ' + rel);
  }
}
if (!listed.length) fail('tidak ada <script src> di index.html');
console.log(bad ? bad + ' masalah ditemukan.' : 'OK: ' + listed.length + ' script terdaftar dan sintaksnya valid.');
process.exit(bad ? 1 : 0);
