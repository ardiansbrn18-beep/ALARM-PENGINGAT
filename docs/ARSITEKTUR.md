# Arsitektur

## Cara kerja singkat
Kode asli satu berkas dipecah per fitur **tanpa mengubah isinya**. Semua berkas JavaScript dimuat sebagai script biasa lewat `<script src>` di `src/index.html`, berurutan, dan berbagi satu ruang nama yang sama seperti file aslinya. Karena itu **urutan script di index.html adalah urutan eksekusi dan tidak boleh diubah**. Berkas baru ditaruh sebelum `main.js`.

Setiap berkas diawali komentar `@berkas` yang menyebut asalnya (nomor baris di `alarm-pengingat.html` asli).

## Mau ubah apa, buka file mana
| Mau ubah | Buka |
|---|---|
| Daftar alarm, form alarm, tombol tunda | `features/alarms/alarms.js` |
| Mode pilih dan hapus banyak alarm | `features/alarms/selection.js` |
| Alarm berbunyi, pengecekan jadwal, alarm terlewat | `features/alarms/ring.js` |
| Kalender dan form acara | `features/calendar/calendar.js` |
| Agenda hari ini | `features/clock/agenda.js` |
| Jam analog | `features/clock/analog-clock.js` |
| Jam dunia | `features/clock/world-clock.js` |
| Animasi jam, stopwatch, timer berjalan | `features/clock/clock-loop.js` |
| Stopwatch | `features/stopwatch/stopwatch.js` |
| Timer | `features/timer/timer.js` |
| Masuk, daftar, lupa sandi | `features/auth/auth.js` |
| Sinkronisasi ke Supabase | `features/sync/sync.js` |
| Menu, pengaturan, riwayat, ekspor | `features/settings/settings.js` |
| URL/key Supabase (lokal) | `config/config.js` |
| Konfigurasi Supabase dan sesi awal | `services/supabase.client.js` |
| Nada alarm | `services/audio.js` |
| Notifikasi | `services/notifications.js` |
| Jembatan JS ke alarm native (jadwal 14 hari, ring, timer/stopwatch live) | `services/native-alarms.js` |
| Kode alarm native Android (Java) | `resources/android-src/*.java` |
| Ikon aplikasi dan ikon notifikasi | `resources/android-res/`, `resources/logo/logo.svg` |
| Tombol cepat ikon aplikasi (Java: `MainActivity`, `AlarmEnginePlugin.launch`; JS: `naQuick`) | `resources/android-src/`, `resources/android-res/xml/shortcuts.xml`, `services/native-alarms.js` |
| Splash screen | `resources/android-splash/splash.xml`, `scripts/setup-android.mjs` |
| Deploy web ke GitHub Pages | `.github/workflows/pages.yml` |
| Penandatanganan APK rilis dan versi | `scripts/setup-signing.mjs`, `scripts/bump-version.mjs` |
| Menu titik tiga per tab | `features/settings/settings.js` (`tabMenu`) |
| Perbaikan animasi dan layar boot | `styles/12-perf.css`, `styles/00-boot.css` |
| Validasi dan normalisasi data | `core/validators.js` |
| Simpan/muat data lokal | `core/storage.js` |
| Tema, format jam, state UI | `core/state.js` |
| Helper dasar dan ikon | `core/helpers.js` |
| Navigasi antar tab | `core/router.js` |
| Modal, toast, dialog konfirmasi | `ui/overlay.js` |
| Wheel picker | `ui/wheel-picker.js` |
| Warna dan tema | `styles/01-tokens-base.css` |
| Start-up aplikasi | `main.js` |

CSS bernomor mengikuti urutan aslinya karena beberapa aturan saling menimpa. Jangan ubah urutan nomornya.

## Mengapa script biasa, bukan ES modules?
Kode asli memakai banyak variabel yang dipakai bersama lintas bagian (data alarm, tab aktif, sesi login, dll). Mengubahnya ke ES modules berarti menulis ulang ribuan referensi dan berisiko merusak perilaku. Dengan script biasa, isi kode **identik** dengan aslinya (terbukti: gabungan semua berkas sama persis dengan file asli). Migrasi ke ES modules bisa dilakukan bertahap nanti, satu fitur per langkah.

## Pemeriksaan
`npm run check` memastikan semua script terdaftar, ada, dan sintaksnya valid.
