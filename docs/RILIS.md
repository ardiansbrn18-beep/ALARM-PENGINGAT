# Rilis: APK bertanda tangan

APK yang kamu buat sekarang adalah APK **debug**. Untuk dibagikan ke orang lain atau untuk Play Store, buat APK **rilis** yang ditandatangani dengan keystore milikmu.

## Peringatan penting tentang keystore
- Keystore adalah "kunci" identitas aplikasimu. **Kalau hilang atau lupa sandinya, pembaruan aplikasi tidak bisa dibuat** (pengguna harus menghapus dan memasang ulang aplikasi baru).
- Simpan berkas `.jks` dan kedua sandinya di minimal dua tempat aman (password manager, flashdisk, penyimpanan cloud pribadi).
- Jangan pernah mengunggahnya ke GitHub. `.gitignore` sudah mengabaikannya.
- `appId` di `capacitor.config.json` sebaiknya sudah final sebelum rilis, karena tidak bisa diganti setelah dipublikasikan.

## 1. Buat keystore (sekali saja)
```powershell
New-Item -ItemType Directory -Force "$HOME\keystore" | Out-Null
& "C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe" -genkeypair -v -keystore "$HOME\keystore\alarm-pengingat.jks" -alias alarm -keyalg RSA -keysize 2048 -validity 10000
```
Kamu akan ditanya sandi keystore, sandi key, dan nama/organisasi. Isi bebas, catat sandinya. Kalau `keytool.exe` tidak ditemukan:
```powershell
Get-ChildItem "C:\Program Files\Android" -Recurse -Filter keytool.exe -ErrorAction SilentlyContinue | Select-Object -First 3 FullName
```

## 2. Pasang penandatanganan di proyek
```powershell
node scripts/setup-signing.mjs
Copy-Item android\keystore.properties.example android\keystore.properties
code android\keystore.properties
```
Isi `keystore.properties` (pakai garis miring biasa pada path):
```
storeFile=C:/Users/NAMAKAMU/keystore/alarm-pengingat.jks
storePassword=SANDI_KEYSTORE
keyAlias=alarm
keyPassword=SANDI_KEY
```

## 3. Atur versi
```powershell
node scripts/bump-version.mjs 1.0.0 1
```
Tiap rilis baru, naikkan nama versi dan **nomor kode** (kode harus selalu lebih besar dari sebelumnya), misalnya `node scripts/bump-version.mjs 1.1.0 2`.

## 4. Buat APK rilis
```powershell
npx cap sync android
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
cd android
.\gradlew.bat assembleRelease
cd ..
```
Hasil: `android\app\build\outputs\apk\release\app-release.apk` (sudah bertanda tangan). Cara lain lewat Android Studio: **Build > Generate Signed App Bundle or APK**, pilih **APK**, pilih keystore-mu, pilih varian **release**.

Cek tanda tangan (ganti nomor versi build-tools sesuai folder yang ada):
```powershell
Get-ChildItem "$env:LOCALAPPDATA\Android\Sdk\build-tools" | Select-Object Name
& "$env:LOCALAPPDATA\Android\Sdk\build-tools\NOMOR_VERSI\apksigner.bat" verify --print-certs android\app\build\outputs\apk\release\app-release.apk
```

## 5. Bagikan atau pasang
Kirim `app-release.apk` ke HP lain. Penerima perlu mengizinkan pemasangan dari sumber tidak dikenal. Pemasangan baru di atas aplikasi lama hanya berhasil kalau tanda tangannya sama, jadi hapus dulu versi debug yang lama.

## Play Store (kalau mau)
- Play Store menerima **AAB**, bukan APK: Android Studio > **Build > Generate Signed App Bundle or APK > Android App Bundle**.
- Butuh akun Google Play Developer (biaya pendaftaran sekali bayar), halaman kebijakan privasi (aplikasi menyimpan data akun), dan formulir keamanan data.
- Aplikasi memakai izin alarm tepat waktu dan layanan latar depan untuk bunyi alarm. Play Console akan meminta penjelasan penggunaannya.
- Syarat akun baru (misalnya uji tertutup sebelum produksi) bisa berubah, cek di Play Console.
