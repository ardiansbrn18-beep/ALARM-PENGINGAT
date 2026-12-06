// Menyalin berkas JS Capacitor dari node_modules ke src/vendor (agar bisa dipakai tanpa bundler).
// Jalankan: node scripts/vendor.mjs
import fs from 'node:fs';
import path from 'node:path';

const jobs = [
  ['@capacitor/core', 'dist/capacitor.js', 'capacitor.js'],
  ['@capacitor/local-notifications', 'dist/plugin.js', 'local-notifications.js'],
];
fs.mkdirSync('src/vendor', { recursive: true });
let bad = 0;
for (const [pkg, rel, out] of jobs) {
  const from = path.join('node_modules', pkg, rel);
  if (!fs.existsSync(from)) {
    console.error('GAGAL: ' + from + ' tidak ada. Pastikan sudah: npm install ' + pkg);
    const d = path.join('node_modules', pkg, 'dist');
    if (fs.existsSync(d)) console.error('Isi folder dist: ' + fs.readdirSync(d).join(', '));
    bad++;
    continue;
  }
  fs.copyFileSync(from, path.join('src/vendor', out));
  console.log('OK: src/vendor/' + out + '  <-  ' + from);
}
process.exit(bad ? 1 : 0);
