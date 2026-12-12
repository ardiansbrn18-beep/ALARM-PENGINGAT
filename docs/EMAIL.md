# Konfirmasi email (SMTP + GitHub Pages)

Alur untuk pengguna: daftar di aplikasi, lalu email konfirmasi masuk, klik tautan (terbuka di browser, di halaman web aplikasi di GitHub Pages), lalu kembali ke aplikasi dan masuk dengan email dan sandi.

Belum ada deep link yang membuka aplikasi otomatis dari tautan email. Pengguna kembali ke aplikasi secara manual.

## 1. Jadikan repository Public
GitHub Pages gratis hanya untuk repository Public. Settings > General > paling bawah **Danger Zone** > **Change visibility** > **Make public**.

Periksa dulu bahwa tidak ada rahasia yang terunggah (PowerShell, di folder proyek):
```powershell
git ls-files | Select-String "config.js|keystore|\.jks|\.env"
```
Yang boleh muncul hanya `src/config/config.example.js`. Kalau ada yang lain, jangan ubah ke Public dan kabari Claude.

## 2. Isi variabel repository
GitHub > repository > Settings > Secrets and variables > Actions > tab **Variables** > **New repository variable**:
- `SUPABASE_URL` = `https://xxxx.supabase.co`
- `SUPABASE_KEY` = key `sb_publishable_...` (aman publik, bukan `sb_secret_`)

## 3. Aktifkan Pages
Settings > **Pages** > **Source** = **GitHub Actions**.

## 4. Deploy
```powershell
git add .
git commit -m "feat: deploy web ke GitHub Pages"
git push
```
Buka tab **Actions**, tunggu workflow **Deploy Pages** berwarna hijau. Alamatnya: `https://USERNAME.github.io/alarm-pengingat/` (huruf kecil semua).

## 5. Atur Supabase
Authentication > **URL Configuration**:
- **Site URL**: alamat Pages di atas
- **Redirect URLs**: tambah `https://USERNAME.github.io/alarm-pengingat/**`

## 6. SMTP sendiri (Gmail)
Layanan email bawaan Supabase hanya mengirim ke anggota tim project dan dibatasi 2 email per jam. Agar email terkirim ke siapa saja, pasang SMTP sendiri.

1. Akun Google > Keamanan > aktifkan **Verifikasi 2 langkah**.
2. Buka https://myaccount.google.com/apppasswords, buat sandi aplikasi (16 karakter). Kalau halaman tidak tersedia, akunmu tidak mendukung sandi aplikasi (misalnya Advanced Protection aktif).
3. Supabase > Authentication > **Emails** > **SMTP Settings** > **Enable custom SMTP**:
   - Sender email: Gmail-mu
   - Sender name: `Alarm`
   - Host: `smtp.gmail.com`
   - Port: `465`
   - Username: Gmail-mu (lengkap)
   - Password: sandi aplikasi tadi
4. Save.

## 7. Template email berbahasa Indonesia
Supabase > Authentication > **Emails** > **Templates**. Untuk tiap template, isi **Subject** dan tempel isi berkas HTML-nya:

| Template | Subject | Berkas |
|---|---|---|
| Confirm signup | Konfirmasi email akun Alarm kamu | `docs/email-templates/confirm-signup.html` |
| Reset password | Atur ulang sandi akun Alarm kamu | `docs/email-templates/reset-password.html` |

Jangan hapus `{{ .ConfirmationURL }}` di dalamnya.

## 8. Aktifkan lagi Confirm email
Authentication > **Providers** > **Email** > nyalakan **Confirm email** > Save.

## 9. Arahkan aplikasi ke alamat Pages
Di `src/config/config.js` (lokal), isi `redirect` dengan alamat Pages:
```js
window.ALARM_CONFIG = { url: '...', key: '...', wajib: false, redirect: 'https://USERNAME.github.io/alarm-pengingat/' };
```
Lalu:
```powershell
npx cap sync android
```
dan buat APK ulang.

## 10. Uji
1. Di aplikasi, daftar dengan email lain (bukan email akun Supabase-mu).
2. Cek kotak masuk dan folder spam, lalu klik **Konfirmasi email**.
3. Halaman web terbuka dan menampilkan "Email terkonfirmasi".
4. Kembali ke aplikasi, masuk dengan email dan sandi.
5. Uji juga **Lupa sandi**.

## Risiko dan batasan
- Gmail membatasi pengiriman harian (sekitar 500 email untuk akun biasa), dan email dari `@gmail.com` bisa masuk spam. Cukup untuk skala kecil. Untuk pengguna banyak, pakai domain sendiri dengan Brevo atau Resend.
- Versi web aplikasi di Pages terbuka untuk umum, termasuk pendaftaran. Datanya tetap dilindungi aturan keamanan database (RLS) dari SQL-mu.
- Tautan konfirmasi punya masa berlaku terbatas. Kalau kedaluwarsa, daftar ulang atau minta kirim ulang.
