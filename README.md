# Alarm dan Pengingat Terjadwal

Aplikasi alarm, kalender, jam dunia, stopwatch, dan timer. Berbasis web (HTML, CSS, JavaScript), data tersinkron lewat Supabase, dibungkus Capacitor menjadi APK Android.

## Fitur
- Alarm (label, kategori, hari berulang, nada, tunda), mode pilih dan hapus banyak
- Kalender (tahun, bulan, minggu, hari) dengan acara berulang
- Jam analog, jam dunia, agenda hari ini
- Stopwatch dan timer
- Masuk/daftar (Supabase Auth), sinkronisasi data, tema gelap/terang, ekspor data

## Struktur singkat
```
src/
  index.html, main.js        pintu masuk
  core/                      data, penyimpanan, validasi, navigasi
  features/                  satu folder per fitur
  services/                  Supabase, audio, notifikasi
  ui/                        modal, toast, wheel picker
  styles/                    CSS bernomor (urutan penting)
  config/                    config.js (rahasia lokal) dan contohnya
supabase/migrations/         SQL database
docs/                        panduan
```
Panduan tambahan: [docs/EMAIL.md](docs/EMAIL.md) (konfirmasi email) dan [docs/RILIS.md](docs/RILIS.md) (APK rilis bertanda tangan).

Peta lengkap "mau ubah apa, buka file mana" ada di [docs/ARSITEKTUR.md](docs/ARSITEKTUR.md).

## Mulai
Ikuti [docs/SETUP.md](docs/SETUP.md). Untuk Supabase: [docs/SUPABASE.md](docs/SUPABASE.md).

## Keterbatasan saat ini
- Alarm native (v0.3) menjadwalkan alarm 14 hari ke depan setiap aplikasi dibuka atau data berubah. Jika aplikasi tidak dibuka lebih dari 14 hari, alarm berulang berhenti. Bunyi berhenti otomatis sesuai pengaturan 'Berhenti otomatis'.
- Tautan konfirmasi email Supabase memakai `location.hash` dan butuh deep link agar bisa kembali ke APK. Belum ditangani.
- Ikon aplikasi belum ada (`src/assets/icons/` masih kosong).
- Kode berjalan sebagai script biasa (bukan ES modules) agar perilakunya identik dengan file aslinya. Lihat catatan di ARSITEKTUR.md.
