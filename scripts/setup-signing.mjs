// Menyiapkan penandatanganan APK rilis di android/app/build.gradle.
// Jalankan dari folder proyek:  node scripts/setup-signing.mjs
// Aman dijalankan berulang kali. Panduan lengkap: docs/RILIS.md
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const gradlePath = path.join(root, 'android', 'app', 'build.gradle');
const fail = (m) => { console.error('GAGAL: ' + m); process.exit(1); };
if (!fs.existsSync(gradlePath)) fail('android/app/build.gradle tidak ditemukan. Jalankan dulu: npx cap add android');

let g = fs.readFileSync(gradlePath, 'utf8');
const NL = g.includes('\r\n') ? '\r\n' : '\n';
const lines = (a) => a.join(NL);

if (g.includes('keystore.properties')) {
  console.log('build.gradle: penandatanganan sudah dipasang');
} else {
  // 1. baca keystore.properties (setelah baris apply plugin application)
  const ap = /^apply plugin:\s*['"]com\.android\.application['"]\s*$/m.exec(g);
  if (!ap) fail('baris "apply plugin: \'com.android.application\'" tidak ditemukan');
  const head = lines([
    '',
    '// Penandatanganan rilis: nilai dibaca dari android/keystore.properties (tidak ikut ke GitHub)',
    'def keystorePropsFile = rootProject.file("keystore.properties")',
    'def keystoreProps = new Properties()',
    'if (keystorePropsFile.exists()) {',
    '    keystorePropsFile.withInputStream { keystoreProps.load(it) }',
    '}',
  ]);
  const apEnd = ap.index + ap[0].length;
  g = g.slice(0, apEnd) + NL + head + g.slice(apEnd);

  // 2. signingConfigs sebelum buildTypes
  const bt = /^([ \t]*)buildTypes\s*\{/m.exec(g);
  if (!bt) fail('blok buildTypes tidak ditemukan di build.gradle (kirim isi file ke Claude)');
  const ind = bt[1];
  const sc = lines([
    ind + 'signingConfigs {',
    ind + '    release {',
    ind + '        if (keystorePropsFile.exists()) {',
    ind + "            storeFile file(keystoreProps['storeFile'])",
    ind + "            storePassword keystoreProps['storePassword']",
    ind + "            keyAlias keystoreProps['keyAlias']",
    ind + "            keyPassword keystoreProps['keyPassword']",
    ind + '        }',
    ind + '    }',
    ind + '}',
    '',
    '',
  ]);
  g = g.slice(0, bt.index) + sc + g.slice(bt.index);

  // 3. pakai di buildTypes.release
  const bt2 = /^([ \t]*)buildTypes\s*\{/m.exec(g);
  const rel = /^([ \t]*)release\s*\{[ \t]*\r?\n/m;
  const tail = g.slice(bt2.index);
  const rm = rel.exec(tail);
  if (!rm) fail('blok release di buildTypes tidak ditemukan');
  const at = bt2.index + rm.index + rm[0].length;
  const add = lines([
    rm[1] + '    if (keystorePropsFile.exists()) {',
    rm[1] + '        signingConfig signingConfigs.release',
    rm[1] + '    }',
    '',
  ]);
  g = g.slice(0, at) + add + g.slice(at);
  fs.writeFileSync(gradlePath, g);
  console.log('build.gradle: penandatanganan rilis dipasang');
}

// contoh keystore.properties
const ex = path.join(root, 'android', 'keystore.properties.example');
fs.writeFileSync(ex, [
  '# Salin menjadi android/keystore.properties lalu isi nilainya. JANGAN diunggah ke GitHub.',
  '# Gunakan garis miring biasa (/) pada path, bukan backslash.',
  'storeFile=C:/Users/NAMAKAMU/keystore/alarm-pengingat.jks',
  'storePassword=GANTI_DENGAN_SANDI_KEYSTORE',
  'keyAlias=alarm',
  'keyPassword=GANTI_DENGAN_SANDI_KEY',
  '',
].join(NL));
console.log('Dibuat: android/keystore.properties.example');

// .gitignore
const gi = path.join(root, '.gitignore');
let gt = fs.existsSync(gi) ? fs.readFileSync(gi, 'utf8') : '';
const need = ['android/keystore.properties', '*.jks', '*.keystore', 'keystore/'];
const miss = need.filter((x) => !gt.split(/\r?\n/).includes(x));
if (miss.length) {
  gt = gt.replace(/\s*$/, '') + NL + miss.join(NL) + NL;
  fs.writeFileSync(gi, gt);
}
console.log('.gitignore: ' + (miss.length ? miss.length + ' aturan keamanan ditambah' : 'sudah lengkap'));
console.log('Selesai. Lanjut baca docs/RILIS.md');
