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
