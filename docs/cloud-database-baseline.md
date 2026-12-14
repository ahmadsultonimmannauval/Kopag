# Cloud Database Baseline — Kopag

**Repository:** https://github.com/ahmadsultonimmannauval/Kopag  
**Backend:** Node.js / Express.js  
**Database engine:** PostgreSQL  
**Tanggal pemeriksaan:** 14 Desember 2026

## 1. Kondisi yang dapat diverifikasi dari source

Backend menggunakan package `pg` dan membentuk `Pool` dari `process.env.DATABASE_URL` di `Project 1/server/src/config/database.js`. Saat startup, `Project 1/server/src/server.js` menjalankan `SELECT NOW()` sebelum menerima request.

Konfigurasi contoh server di `Project 1/server/.env.example` memuat:
- `PORT`
- `DATABASE_URL`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `REFRESH_TOKEN_EXPIRES_IN`
- `NODE_ENV`
- `CORS_ORIGIN`

Connection string contoh menggunakan placeholder `username:password@host` dan query `sslmode=require`. Tidak ada host, username, password, atau connection string produksi di file contoh.

## 2. Cloud provider dan baseline

Kode utama hanya membuktikan bahwa aplikasi menggunakan PostgreSQL melalui `DATABASE_URL`; kode tersebut tidak mengikat aplikasi ke satu penyedia cloud tertentu. Deskripsi PR pengembangan sebelumnya menyebut Supabase sebagai lingkungan PostgreSQL/cloud yang digunakan atau direncanakan untuk verifikasi. Namun, repository publik yang diperiksa tidak membuktikan bahwa proyek Supabase masih aktif, bahwa URL produksinya sudah dikonfigurasi pada hosting, atau bahwa koneksi live berhasil pada saat laporan dibuat.

Dengan demikian, laporan ini **tidak mengklaim koneksi Neon atau Supabase telah diuji**. Bukti baseline cloud yang masih diperlukan adalah screenshot dashboard provider, konfigurasi host/connection pooler yang disamarkan, dan hasil query konektivitas `SELECT NOW()` dari backend pada lingkungan cloud.

## 3. SSL dan koneksi

Pada `Project 1/server/src/config/database.js`, backend mengaktifkan konfigurasi SSL pada `NODE_ENV=production` dengan `rejectUnauthorized: false`. Ini berarti koneksi menggunakan TLS, tetapi validasi sertifikat server tidak ditegakkan oleh opsi tersebut. Sebelum produksi, tim sebaiknya meninjau kebutuhan provider dan menggunakan validasi sertifikat CA yang sesuai; jangan mengubah konfigurasi produksi tanpa menguji kompatibilitas provider.

Connection string cloud harus memakai opsi SSL yang disyaratkan provider. Kredensial tidak boleh ditaruh di source code, README, issue, maupun file workflow.

## 4. Pengujian database pada CI

GitHub Actions CI menjalankan backend tests dengan `NODE_ENV=test` dan `JWT_SECRET` khusus tes. Workflow tidak menyediakan `DATABASE_URL` cloud. Unit/integration tests yang ditinjau mem-mock model/service pada alur auth dan report; job test tersebut membuktikan perilaku API pada test suite, bukan koneksi ke PostgreSQL cloud.

Belum ditemukan variabel `TEST_DATABASE_URL` pada `.env.example`. Untuk menguji migrasi dan query database secara terisolasi, tim dapat menambahkan database pengujian terpisah (misalnya PostgreSQL service container di Actions atau database staging terpisah), tanpa menggunakan kredensial produksi.

## 5. Ketidaksinkronan environment frontend

`Project 1/client/.env.example` saat ini berisi `VITE_API_BASE_URL`. Namun frontend aktif di `Project 1/frontend/` adalah Angular, dan `src/app/core/api.config.ts` menggunakan nilai `http://localhost:5000` secara langsung melalui `API_BASE_URL` InjectionToken. File Vite tersebut tidak terlihat digunakan oleh Angular aktif. Karena itu file contoh ini perlu ditinjau/dihapus atau diselaraskan dengan mekanisme konfigurasi Angular pada perubahan terpisah. Jangan menganggap `VITE_API_BASE_URL` sudah mengatur URL API Angular.

## 6. Baseline yang disarankan sebelum rilis

1. Tentukan satu provider PostgreSQL cloud resmi yang disetujui tim dan catat nama proyek/lingkungan tanpa menyimpan rahasia.
2. Buat database/proyek staging terpisah dari produksi.
3. Simpan `DATABASE_URL` sebagai environment secret pada platform backend; jangan commit nilainya.
4. Aktifkan SSL sesuai panduan provider dan validasi sertifikat server untuk konfigurasi produksi.
5. Jalankan migrasi berurutan: `001_initial_schema.sql`, kemudian `002_inventory_and_roles.sql`.
6. Verifikasi konektivitas dari runtime backend dengan `SELECT NOW()` dan health/readiness check; simpan log yang sudah disamarkan.
7. Tambahkan pengujian migrasi/integrasi terpisah yang memakai database staging/test, bukan database produksi.
8. Tentukan backup/restore plan dan siapa pemilik akses database.
9. Samarkan host sensitif, username, dan seluruh token/kredensial pada bukti laporan.

## 7. Bukti yang harus dikumpulkan

- Screenshot dashboard provider PostgreSQL yang menampilkan nama proyek/branch, tanpa connection string atau secret.
- Screenshot daftar environment variable hosting yang hanya memperlihatkan nama `DATABASE_URL`, bukan nilainya.
- Output sukses konektivitas `SELECT NOW()` dengan host/kredensial disamarkan.
- Bukti migrasi berhasil atau tabel inti tersedia pada database staging.
- Bukti CI/integration test bila database test sudah ditambahkan.
