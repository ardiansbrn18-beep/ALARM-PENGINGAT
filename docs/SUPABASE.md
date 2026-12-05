# Panduan Supabase

## 1. Jalankan SQL
1. Buka Supabase Dashboard > **SQL Editor** > **New query**.
2. Tempel seluruh isi `supabase/migrations/20261205000000_init_schema.sql`, klik **Run**. Aman dijalankan berulang.
3. Cek hasil (jalankan terpisah): ketiga tabel `alarms`, `events`, `user_settings` harus tampil dengan `rowsecurity = true`.

## 2. Isi config.js
Salin `src/config/config.example.js` menjadi `src/config/config.js`, lalu isi:
- `url`: dari Project Settings > API (bentuk `https://<project-ref>.supabase.co`)
- `key`: **anon/public key**. JANGAN memakai `service_role` key.
- `wajib`: `true` jika semua pengguna harus login
- `redirect`: alamat halaman di hosting HTTPS yang didaftarkan di Authentication > URL Configuration > Redirect URLs

`config.js` masuk `.gitignore`, jadi tidak ikut ke GitHub.

## 3. Catatan CSP (aturan keamanan di index.html)
- `connect-src` sudah mengizinkan `https://*.supabase.co`, tidak perlu diubah untuk domain Supabase standar. Domain kustom perlu ditambahkan di sana.
- `script-src` diubah dari `'unsafe-inline'` menjadi `'self'` karena JavaScript kini berkas terpisah.
- `style-src` tetap memakai `'unsafe-inline'` karena kode membuat atribut `style` secara dinamis.

## 4. Keterbatasan di APK
Tautan konfirmasi email dan reset sandi kembali ke alamat web, bukan ke aplikasi. Agar kembali ke APK perlu deep link (belum dikerjakan).
