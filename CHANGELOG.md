# Changelog

## 0.4.0
- Konfirmasi email: workflow GitHub Pages (`.github/workflows/pages.yml`) yang membuat `config.js` dari variabel repository, template email berbahasa Indonesia, dan panduan SMTP Gmail (`docs/EMAIL.md`).
- Rilis: `scripts/setup-signing.mjs` dan `scripts/bump-version.mjs`, panduan keystore dan APK bertanda tangan (`docs/RILIS.md`), aturan `.gitignore` untuk keystore.
- Splash screen berlogo (Android 12 ke atas dan versi lama).
- Tombol cepat di ikon aplikasi: Tambah alarm, Tambah acara, Timer, Stopwatch.
- Halaman konfirmasi di versi web menampilkan petunjuk kembali ke aplikasi.

## 0.3.0
- Mesin alarm native Android (Java): alarm dan timer diputar lewat foreground service dengan nada alarm bawaan HP, berulang sampai dimatikan. Suara tidak berhenti saat panel notifikasi dibuka.
- Notifikasi alarm interaktif: tombol Matikan dan Tunda langsung di notifikasi.
- Acara kalender dan pengingat memakai nada notifikasi bawaan HP.
- Notifikasi timer dan stopwatch berjalan (angka berjalan oleh sistem).
- Menu titik tiga berbeda untuk tiap tab. Menu Alarm menambah "Nyalakan semua alarm".
- Dihapus: tombol Aktifkan notifikasi, Ekspor data, dan Impor data.
- Halaman utama tidak lagi berkedip sebelum halaman login.
- Perbaikan kelancaran animasi (will-change, tanpa backdrop blur, pemanasan halaman).
- Logo baru dan ikon aplikasi (adaptif), ikon notifikasi, ikon web.

## 0.2.0
- Notifikasi alarm native Android (Capacitor Local Notifications): alarm dan acara berbunyi saat aplikasi tertutup atau layar mati.
- Suara per nada (Klasik, Lembut, Digital) lewat channel notifikasi, mengikuti pilihan nada di form alarm.
- Berkas baru: `src/services/native-alarms.js`, `scripts/vendor.mjs`, `scripts/setup-android.ps1`, `resources/android-sounds/*.wav`.
- Perubahan kecil di `core/storage.js` (save), `features/alarms/ring.js` (fire), `main.js`, dan `index.html`.

## 0.1.0
- Struktur proyek per fitur dari satu berkas `alarm-pengingat.html`. Isi kode tidak diubah, hanya dipecah.
- CSP: `script-src` kini `'self'` karena JavaScript sudah berkas terpisah.
- Menambah `sw.js` dan `manifest.webmanifest` minimal, konfigurasi Capacitor, dan dokumentasi.
