# Authentication Architecture

Dokumen ini menjelaskan implementasi autentikasi yang benar-benar terdapat pada source repository. Source backend aktif berada di `Project 1/server/`, sedangkan source frontend Angular berada di `Project 1/frontend/`.

## 1. Komponen autentikasi

### Backend

| Komponen | Lokasi | Tanggung jawab |
|---|---|---|
| Express app | `Project 1/server/src/app.js` | Memasang Helmet, CORS, parser JSON, rate limit, dan route API. |
| Auth routes | `src/routes/authRoutes.js` | Memetakan endpoint register, login, refresh, logout, dan me. |
| Auth controller | `src/controllers/authController.js` | Validasi input, proses registrasi/login, dan pengelolaan token. |
| User model | `src/models/userModel.js` | Membaca dan membuat data pengguna di PostgreSQL. |
| Refresh-token model | `src/models/refreshTokenModel.js` | Menyimpan, mencari, dan menghapus refresh token di database. |
| JWT utility | `src/utils/jwt.js` | Membuat dan memverifikasi JWT. |
| Auth middleware | `src/middlewares/authMiddleware.js` | Memverifikasi Bearer access token dan mengisi `req.user`. |
| Authorization middleware | `authorize(...roles)` di auth middleware | Membatasi endpoint berdasarkan role pengguna. |

Backend menggunakan Express, `bcrypt`, `jsonwebtoken`, `pg`, Helmet, CORS, dan `express-rate-limit`. Rate limiter global pada prefix `/api/` membatasi 100 request per 15 menit.

### Frontend

| Komponen | Lokasi | Tanggung jawab |
|---|---|---|
| Login page | `src/app/pages/login/login.ts` | Validasi form dan memanggil `AuthService.login()`. |
| Register page | `src/app/pages/register/register.ts` | Validasi form dan memanggil `AuthService.register()`. |
| AuthService | `src/app/core/auth.service.ts` | Mengirim request login/register serta menyediakan logout dan status login. |
| TokenStorage | `src/app/core/token-storage.ts` | Membaca, menyimpan, dan menghapus token di browser `localStorage`. |
| AuthInterceptor | `src/app/core/auth.interceptor.ts` | Menambahkan header Bearer dan menghapus token lokal ketika menerima 401 saat token tersedia. |
| AuthGuard | `src/app/core/auth.guard.ts` | Mengarahkan pengguna tanpa token ke halaman login. |
| App configuration | `src/app/app.config.ts` | Mendaftarkan HTTP interceptor dan router. |

## 2. Request flow

### Registrasi

1. Pengguna mengisi nama, email, password, dan konfirmasi password pada halaman register.
2. Form Angular memeriksa field wajib, format email, panjang password, kekuatan password, dan kecocokan konfirmasi.
3. Frontend mengirim `POST /api/v1/auth/register`.
4. Backend memeriksa `email`, `password`, dan `fullName`; password minimal 8 karakter dan email harus valid.
5. Backend memeriksa apakah email sudah digunakan.
6. Password di-hash dengan `bcrypt.hash(password, 10)`; plaintext password tidak disimpan.
7. User model menyimpan email, password hash, nama lengkap, dan role default `EMPLOYEE`.
8. Backend mengembalikan HTTP 201 jika berhasil, HTTP 400 untuk input tidak valid, atau HTTP 409 jika email telah terdaftar.

### Login

1. Pengguna mengirim email dan password melalui halaman login.
2. Frontend mengirim `POST /api/v1/auth/login`.
3. Backend mencari pengguna berdasarkan email.
4. Backend membandingkan password masukan dengan `password_hash` menggunakan `bcrypt.compare()`.
5. Jika kredensial salah atau pengguna tidak ditemukan, backend mengembalikan HTTP 401 dengan pesan umum.
6. Jika valid, backend membuat payload JWT berisi `id`, `email`, dan `role`.
7. Backend membuat access token dan refresh token, menyimpan refresh token beserta waktu kedaluwarsanya di tabel `refresh_tokens`, lalu mengembalikan data pengguna dan kedua token.

### Request ke endpoint yang dilindungi

1. Frontend interceptor membaca token dari `TokenStorage`.
2. Jika ada, interceptor menambahkan `Authorization: Bearer <token>`.
3. Backend middleware `authenticate` memeriksa header, memverifikasi JWT, dan menyimpan payload hasil verifikasi ke `req.user`.
4. Middleware `authorize` (jika dipasang oleh route) memeriksa apakah role pengguna termasuk role yang diizinkan.
5. Token tidak ada/tidak valid/kedaluwarsa menghasilkan HTTP 401. Token valid tetapi role tidak diizinkan menghasilkan HTTP 403.

Saat ini `GET /api/v1/auth/me` memakai `authenticate`. Route laporan memakai `authenticate` dan `authorize('OWNER')`.

### Refresh dan logout

- `POST /api/v1/auth/refresh` menerima `refreshToken` di JSON body. Backend mencari token tersebut di tabel dan memeriksa waktu kedaluwarsa, lalu memverifikasi JWT dan mengeluarkan access token baru.
- `POST /api/v1/auth/logout` menerima `refreshToken` di JSON body dan menghapus token itu dari tabel. Endpoint ini tidak memerlukan access-token middleware.

## 3. Credential dan token

### Password

- Password diterima melalui HTTPS pada deployment yang menggunakan TLS; konfigurasi lokal menggunakan HTTP localhost.
- Backend menyimpan hash bcrypt, bukan password asli.
- Login menggunakan `bcrypt.compare()`; hash tidak dikembalikan dalam response API.
- Registrasi menetapkan role default `EMPLOYEE` melalui model. Migrasi `002_inventory_and_roles.sql` mengubah role lama dan menetapkan constraint `OWNER` / `EMPLOYEE`; jalankan kedua migrasi sesuai urutan.

### JWT

- Kedua token ditandatangani menggunakan `JWT_SECRET` yang sama.
- Access token: default `15m` melalui `JWT_EXPIRES_IN`.
- Refresh token: default `7d` melalui `REFRESH_TOKEN_EXPIRES_IN`.
- Secret disediakan melalui environment variable; contoh nama variabel tersedia di `Project 1/server/.env.example`. Jangan commit file `.env` atau secret sebenarnya.
- Access token memuat identitas dan role pengguna. Middleware memverifikasi signature dan masa berlaku sebelum meneruskan request.
- Refresh token juga disimpan di PostgreSQL pada tabel `refresh_tokens`, dengan `user_id`, token, dan `expires_at`.

### Penyimpanan browser saat ini

Frontend menyimpan nilai token di `localStorage` dengan key `token`. Interceptor membaca nilai tersebut untuk menyusun header Bearer. Logout frontend saat ini hanya menghapus token lokal melalui `TokenStorage.clear()`.

**Catatan keamanan:** `localStorage` dapat dibaca oleh JavaScript pada origin yang sama sehingga token berisiko terekspos jika terjadi XSS. OWASP menyarankan agar token sesi tidak disimpan di Web Storage; pertimbangkan pola cookie `HttpOnly; Secure; SameSite` atau Backend-for-Frontend setelah merancang perlindungan CSRF dan kebutuhan deployment. Referensi: [OWASP Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html).

## 4. Ketidaksesuaian integrasi frontend dan backend

Pemeriksaan source pada branch ini menemukan kontrak frontend yang belum sama dengan backend:

| Area | Frontend saat ini | Backend saat ini |
|---|---|---|
| Register name | Mengirim `name` | Membaca `fullName` |
| Login response | Mengambil `res.token` | Mengembalikan `data.accessToken` dan `data.refreshToken` |
| Register success | Navigasi ke login | Response backend tidak otomatis login |
| Refresh | Belum ada pemanggilan di AuthService | Endpoint refresh tersedia |
| Logout | Hanya menghapus localStorage | Endpoint logout menghapus refresh token di database |

Akibatnya, login frontend saat ini tidak akan menyimpan access token dari response backend tanpa penyesuaian mapping. Registrasi frontend juga perlu mengubah `name` menjadi `fullName`. Dokumentasi ini sengaja mencatat keadaan aktual dan tidak menyatakan integrasi end-to-end telah berhasil.

## 5. Catatan hardening yang perlu ditindaklanjuti

1. Selaraskan kontrak register dan login frontend dengan response backend, lalu tambahkan integration test yang menguji response nyata.
2. Hindari menyimpan access/refresh token di `localStorage`; pertimbangkan cookie HttpOnly Secure SameSite atau BFF.
3. Simpan refresh token dalam bentuk hash di database, bukan token mentah.
4. Terapkan refresh-token rotation dan deteksi penggunaan ulang token.
5. Pastikan logout juga membersihkan state frontend dan pertimbangkan strategi pencabutan access token jika diperlukan. Saat ini penghapusan refresh token tidak membatalkan access token yang sudah diterbitkan; access token tetap dapat berlaku sampai kedaluwarsa.
6. Pertimbangkan pemisahan secret access dan refresh token serta validasi algoritma/issuer/audience secara eksplisit.
7. Pertimbangkan batas panjang password yang sesuai dengan batas bcrypt (72 byte pada implementasi umum), dan evaluasi migrasi ke Argon2id untuk aplikasi baru.

## 6. Pengujian yang tersedia

- Backend: `Project 1/server/tests/auth.test.js` menguji validasi registrasi, email duplikat, hashing password, login, penerbitan token, refresh, logout, dan endpoint pengguna.
- Frontend: `auth.service.spec.ts` menguji request login, interceptor, logout, dan pesan error.
- Frontend: `token-storage.spec.ts` menguji simpan, baca, dan hapus token.

Pengujian backend menggunakan mock untuk model, bcrypt, dan JWT. Karena itu, test tersebut menguji perilaku controller dan kontrak route, bukan koneksi PostgreSQL atau integrasi penuh dengan frontend.

## 7. File source utama

- [Backend auth controller](../Project%201/server/src/controllers/authController.js)
- [Backend auth middleware](../Project%201/server/src/middlewares/authMiddleware.js)
- [Backend JWT utility](../Project%201/server/src/utils/jwt.js)
- [Backend auth routes](../Project%201/server/src/routes/authRoutes.js)
- [Frontend AuthService](../Project%201/frontend/src/app/core/auth.service.ts)
- [Frontend interceptor](../Project%201/frontend/src/app/core/auth.interceptor.ts)
- [Frontend token storage](../Project%201/frontend/src/app/core/token-storage.ts)
- [API specification](../Project%201/docs/api_specification.md)
