// Menyiapkan folder android untuk mesin alarm native, notifikasi interaktif, dan logo.
// Jalankan dari folder proyek:  node scripts/setup-android.mjs
// Aman dijalankan berulang kali.
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const androidMain = path.join(root, 'android', 'app', 'src', 'main');
const fail = (m) => { console.error('GAGAL: ' + m); process.exit(1); };
if (!fs.existsSync(androidMain)) fail('folder android belum ada. Jalankan dulu: npx cap add android');

// ---- 1. cari package dari MainActivity ----
const walk = (d) => fs.readdirSync(d, { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const javaDir = path.join(androidMain, 'java');
if (!fs.existsSync(javaDir)) fail('folder android/app/src/main/java tidak ditemukan');
const files = walk(javaDir);
const mainJava = files.find((f) => path.basename(f) === 'MainActivity.java');
if (!mainJava) fail('MainActivity.java tidak ditemukan (proyek memakai Kotlin? kirim isi folder java ke Claude)');
const m = /^\s*package\s+([\w.]+)\s*;/m.exec(fs.readFileSync(mainJava, 'utf8'));
if (!m) fail('baris package tidak ditemukan di MainActivity.java');
const pkg = m[1];
const pkgDir = path.dirname(mainJava);
console.log('Package aplikasi: ' + pkg);

// ---- 2. salin kode Java (ganti __PACKAGE__) ----
const srcDir = path.join(root, 'resources', 'android-src');
if (!fs.existsSync(srcDir)) fail('resources/android-src tidak ada');
const bak = mainJava + '.bak';
if (!fs.existsSync(bak)) fs.copyFileSync(mainJava, bak);
for (const f of fs.readdirSync(srcDir).filter((x) => x.endsWith('.java'))) {
  const txt = fs.readFileSync(path.join(srcDir, f), 'utf8').split('__PACKAGE__').join(pkg);
  fs.writeFileSync(path.join(pkgDir, f), txt);
  console.log('Java: ' + f);
}

// ---- 3. salin resource (ikon, drawable) ----
const resSrc = path.join(root, 'resources', 'android-res');
const resDst = path.join(androidMain, 'res');
let nres = 0;
if (fs.existsSync(resSrc)) {
  for (const f of walk(resSrc)) {
    const rel = path.relative(resSrc, f);
    const to = path.join(resDst, rel);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    if (f.endsWith('.xml')) fs.writeFileSync(to, fs.readFileSync(f, 'utf8').split('__PACKAGE__').join(pkg));
    else fs.copyFileSync(f, to);
    nres++;
  }
}
console.log('Resource disalin: ' + nres + ' berkas (ikon aplikasi dan ikon notifikasi)');

// ---- 4. hapus suara versi 0.2 (tidak dipakai lagi) ----
const raw = path.join(resDst, 'raw');
if (fs.existsSync(raw)) {
  for (const f of fs.readdirSync(raw).filter((x) => /^alarm_(klasik|lembut|digital)\.wav$/.test(x))) {
    fs.unlinkSync(path.join(raw, f));
    console.log('Dihapus (tidak dipakai): res/raw/' + f);
  }
}

// ---- 4b. splash screen ----
const stylesPath = path.join(resDst, 'values', 'styles.xml');
let splashMsg = 'styles.xml tidak ditemukan, splash tidak diubah';
if (fs.existsSync(stylesPath)) {
  let st = fs.readFileSync(stylesPath, 'utf8');
  if (st.includes('windowSplashScreenBackground')) {
    splashMsg = 'sudah diatur';
  } else {
    const re = /<style\s+name="AppTheme\.NoActionBarLaunch"[^>]*>[\s\S]*?<\/style>/;
    const mm = re.exec(st);
    if (mm && /Theme\.SplashScreen/.test(mm[0])) {
      const NLs = st.includes('\r\n') ? '\r\n' : '\n';
      const block = mm[0].replace(/<\/style>/, '    <item name="windowSplashScreenBackground">#4A32C9</item>' + NLs +
        '        <item name="windowSplashScreenAnimatedIcon">@mipmap/ic_launcher_foreground</item>' + NLs + '    </style>');
      st = st.replace(mm[0], block);
      fs.writeFileSync(stylesPath, st);
      let removed = 0;
      for (const d of fs.readdirSync(resDst).filter((x) => x.startsWith('drawable'))) {
        const f = path.join(resDst, d, 'splash.png');
        if (fs.existsSync(f)) { fs.unlinkSync(f); removed++; }
      }
      fs.mkdirSync(path.join(resDst, 'drawable'), { recursive: true });
      fs.copyFileSync(path.join(root, 'resources', 'android-splash', 'splash.xml'), path.join(resDst, 'drawable', 'splash.xml'));
      splashMsg = 'diatur (' + removed + ' berkas splash.png lama dihapus)';
    } else {
      splashMsg = 'styles.xml berbeda dari dugaan, splash TIDAK diubah (kirim isi styles.xml ke Claude)';
    }
  }
}
console.log('Splash: ' + splashMsg);

// ---- 5. AndroidManifest ----
const mfPath = path.join(androidMain, 'AndroidManifest.xml');
let mf = fs.readFileSync(mfPath, 'utf8');
const NL = mf.includes('\r\n') ? '\r\n' : '\n';
const perms = [
  ['android.permission.POST_NOTIFICATIONS', '<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />'],
  ['android.permission.SCHEDULE_EXACT_ALARM', '<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" android:maxSdkVersion="32" />'],
  ['android.permission.USE_EXACT_ALARM', '<uses-permission android:name="android.permission.USE_EXACT_ALARM" />'],
  ['android.permission.RECEIVE_BOOT_COMPLETED', '<uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />'],
  ['android.permission.VIBRATE', '<uses-permission android:name="android.permission.VIBRATE" />'],
  ['android.permission.FOREGROUND_SERVICE', '<uses-permission android:name="android.permission.FOREGROUND_SERVICE" />'],
  ['android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK', '<uses-permission android:name="android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK" />'],
];
const addPerm = perms.filter(([n]) => !mf.includes(n)).map(([, x]) => '    ' + x);
if (addPerm.length) {
  const idx = mf.search(/^[ \t]*<application/m);
  if (idx < 0) fail('tag <application> tidak ditemukan di AndroidManifest.xml');
  mf = mf.slice(0, idx) + addPerm.join(NL) + NL + NL + mf.slice(idx);
}
let addedComp = false;
if (!mf.includes('AlarmRingService')) {
  const comp = [
    `        <receiver android:name="${pkg}.AlarmReceiver" android:exported="false" />`,
    `        <receiver android:name="${pkg}.BootReceiver" android:exported="true">`,
    '            <intent-filter>',
    '                <action android:name="android.intent.action.BOOT_COMPLETED" />',
    '                <action android:name="android.intent.action.MY_PACKAGE_REPLACED" />',
    '            </intent-filter>',
    '        </receiver>',
    `        <service android:name="${pkg}.AlarmRingService" android:exported="false" android:foregroundServiceType="mediaPlayback" />`,
  ].join(NL);
  const end = mf.lastIndexOf('</application>');
  if (end < 0) fail('tag </application> tidak ditemukan di AndroidManifest.xml');
  mf = mf.slice(0, end).replace(/[ \t]*$/, '') + comp + NL + '    ' + mf.slice(end);
  addedComp = true;
}
let addedShort = false;
if (!mf.includes('android.app.shortcuts')) {
  const am = /<activity\b[^>]*MainActivity[^>]*>[\s\S]*?<\/activity>/.exec(mf);
  if (am) {
    const endIdx = am.index + am[0].lastIndexOf('</activity>');
    const ins = '    <meta-data android:name="android.app.shortcuts" android:resource="@xml/shortcuts" />' + NL + '        ';
    mf = mf.slice(0, endIdx).replace(/[ \t]*$/, '') + '    ' + ins.trimStart().replace(/^/, '') + mf.slice(endIdx);
    addedShort = true;
  } else {
    console.log('PERINGATAN: <activity> MainActivity tidak ditemukan, tombol cepat tidak dipasang');
  }
}
fs.writeFileSync(mfPath, mf);
console.log('Manifest: ' + addPerm.length + ' izin ditambah, komponen alarm ' + (addedComp ? 'ditambah' : 'sudah ada') + ', tombol cepat ' + (addedShort ? 'dipasang' : 'sudah ada'));
console.log('Selesai. Lanjut: npx cap sync android');
