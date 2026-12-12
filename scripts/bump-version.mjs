// Mengubah versi aplikasi Android.
// Pemakaian:  node scripts/bump-version.mjs 1.1.0 2     (nama versi, lalu nomor kode versi)
// Tanpa argumen: hanya menampilkan versi saat ini.
import fs from 'node:fs';
import path from 'node:path';

const p = path.join(process.cwd(), 'android', 'app', 'build.gradle');
if (!fs.existsSync(p)) { console.error('GAGAL: android/app/build.gradle tidak ditemukan'); process.exit(1); }
let g = fs.readFileSync(p, 'utf8');
const vc = /versionCode\s+(\d+)/.exec(g), vn = /versionName\s+"([^"]*)"/.exec(g);
if (!vc || !vn) { console.error('GAGAL: versionCode/versionName tidak ditemukan'); process.exit(1); }
console.log('Versi saat ini: ' + vn[1] + ' (kode ' + vc[1] + ')');
const [name, code] = process.argv.slice(2);
if (!name) process.exit(0);
if (!/^\d+(\.\d+){0,3}$/.test(name) || !/^\d+$/.test(code || '')) {
  console.error('GAGAL: pakai format  node scripts/bump-version.mjs 1.1.0 2'); process.exit(1);
}
if (+code <= +vc[1]) console.log('PERINGATAN: kode versi harus lebih besar dari sebelumnya agar bisa menimpa pemasangan lama.');
g = g.replace(/versionCode\s+\d+/, 'versionCode ' + code).replace(/versionName\s+"[^"]*"/, 'versionName "' + name + '"');
fs.writeFileSync(p, g);
console.log('Versi baru: ' + name + ' (kode ' + code + ')');
