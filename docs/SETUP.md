# Panduan Setup (Windows PowerShell)

## 1. Prasyarat (pasang dulu, sekali saja)
1. **Node.js LTS**: https://nodejs.org (cek: `node -v`)
2. **Git**: https://git-scm.com (cek: `git --version`)
3. **VS Code**: https://code.visualstudio.com
4. **Android Studio**: https://developer.android.com/studio (sudah termasuk Java dan Android SDK; buka sekali dan biarkan selesai mengunduh komponen)

## 2. Buka proyek
Ekstrak zip, lalu di VS Code: File > Open Folder > pilih folder `alarm-pengingat`. Buka terminal: Terminal > New Terminal (PowerShell).

## 3. Jalankan di browser
```powershell
Copy-Item src\config\config.example.js src\config\config.js   # hanya jika config.js belum ada
npm run check
npm run dev
```
Buka http://localhost:5173. Tanpa mengisi Supabase, aplikasi tetap jalan (data tersimpan di perangkat).

## 4. Uji manual
Buka Console (F12): harus **0 error**. Lalu coba:
- buat, ubah, hapus alarm; nyalakan/matikan saklar
- kalender: tahun, bulan, minggu, hari; tambah acara
- tab Jam: jam dunia, agenda
- stopwatch dan timer
- menu titik tiga: pengaturan (tema, 24 jam), riwayat
- login dan sinkronisasi (setelah Supabase diisi, lihat SUPABASE.md)

## 5. Jadikan APK Android
Jalankan dari folder proyek:
```powershell
npm install @capacitor/core @capacitor/android
npm install -D @capacitor/cli
npx cap add android
npx cap sync android
npx cap open android
```
Di Android Studio: tunggu Gradle selesai, lalu **Build > Build Bundle(s) / APK(s) > Build APK(s)**. Ganti `appId` di `capacitor.config.json` (contoh: `com.namamu.alarmpengingat`) **sebelum** `npx cap add android`.

Setiap kali kode di `src/` berubah: `npx cap sync android` (atau `npm run sync`), lalu build ulang.

## 6. Hubungkan ke GitHub
Buat repository kosong di github.com (tanpa README), lalu:
```powershell
git init
git add .
git status        # pastikan src/config/config.js TIDAK ada di daftar
git commit -m "feat: struktur awal proyek"
git branch -M main
git remote add origin https://github.com/USERNAME/alarm-pengingat.git
git push -u origin main
```
Setelah clone di komputer lain, buat ulang config.js dari config.example.js.

## 7. Alarm native, notifikasi interaktif, dan logo (v0.3)
Jalankan dari folder proyek (PowerShell). Semua paket Capacitor harus versi mayor yang sama (misalnya 7.x):
```powershell
npm ls @capacitor/core @capacitor/cli @capacitor/android @capacitor/local-notifications
```
Lalu:
```powershell
node scripts/vendor.mjs
node scripts/setup-android.mjs
npx cap sync android
```
- `vendor.mjs`: menyalin berkas JS Capacitor ke `src/vendor`.
- `setup-android.mjs`: menambah kode alarm native (Java), izin, komponen di AndroidManifest, ikon aplikasi, dan ikon notifikasi. Aman diulang.

Di Android Studio: **File > Sync Project with Gradle Files**, lalu **Build > Clean Project**, lalu buat APK ulang. **Hapus aplikasi lama dari HP**, lalu pasang APK baru.

Uji:
1. Buka aplikasi, izinkan notifikasi.
2. Menu titik tiga > **Pengaturan** > **Tes bunyi alarm (10 detik)**. Keluar dari aplikasi dan kunci layar.
3. Nada alarm bawaan HP berbunyi berulang. Buka panel notifikasi: suara harus tetap berbunyi.
4. Tombol **Matikan** dan **Tunda** di notifikasi bekerja tanpa membuka aplikasi.
5. Jalankan timer atau stopwatch lalu keluar aplikasi: notifikasi dengan angka berjalan muncul.
6. Buat acara kalender 2 menit lagi: notifikasi acara muncul dengan nada notifikasi HP.

Agar alarm tidak dimatikan sistem:
- Pengaturan HP > Aplikasi > Alarm > Baterai > **Tanpa batasan**.
- Xiaomi, Oppo, Vivo, Realme: aktifkan juga **Mulai otomatis (Autostart)**.

Mengganti suara: alarm dan timer memakai **nada alarm** HP (Jam/Alarm di pengaturan Android). Acara dan pengingat memakai **nada notifikasi** HP, bisa diubah per jenis di Pengaturan HP > Aplikasi > Alarm > Notifikasi.

## 8. Splash screen dan tombol cepat (v0.4)
`node scripts/setup-android.mjs` (langkah yang sama dengan bagian 7) juga memasang splash screen berlogo dan tombol cepat. Jalankan ulang, lalu `npx cap sync android`, buat APK ulang, dan pasang.
- **Tombol cepat**: tekan lama ikon aplikasi di layar utama, muncul Tambah alarm, Tambah acara, Timer, dan Stopwatch.
- **Splash screen**: layar pembuka berlatar ungu dengan logo. Di Android 12 ke atas yang tampil adalah logo di tengah layar. Kalau hasil skrip menulis "splash TIDAK diubah", kirim isi `android/app/src/main/res/values/styles.xml` ke Claude.

## 9. Konfirmasi email dan rilis
- Konfirmasi email lewat SMTP dan GitHub Pages: lihat `docs/EMAIL.md`.
- APK rilis bertanda tangan dan Play Store: lihat `docs/RILIS.md`.
