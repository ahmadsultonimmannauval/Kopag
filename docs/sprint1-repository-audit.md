# Audit Repository Kopag — Sprint 1 (DevOps & QA)

Tanggal pemeriksaan: 20 Desember 2026  
Repository: https://github.com/ahmadsultonimmannauval/Kopag  
Branch kerja: `feat/devops-qa-quality-gates`  
Target integrasi: Pull Request ke `main`; tidak ada merge otomatis.

## 1. Ringkasan ruang lingkup

Pemeriksaan mencakup struktur monorepo, workflow GitHub Actions, dependensi npm, pengujian backend/frontend, konfigurasi keamanan, dokumentasi, dan konsistensi kontrak API yang terlihat dari source code. Audit ini tidak mengubah fitur bisnis milik anggota frontend/backend tanpa koordinasi.

Repository memiliki beberapa area berbeda:
- `Project 1/server`: Express.js, PostgreSQL, JWT.
- `Project 1/frontend`: Angular.
- `Project 1/docs`: spesifikasi API dan dokumentasi teknis.
- `expired-stock-app`: aplikasi Vite/React terpisah dengan manifest npm sendiri.
- `client/` dan `server/` di root: petunjuk/entry point; source aktif aplikasi utama tetap di `Project 1/`.

## 2. Temuan dan tindak lanjut

| ID | Area | Temuan | Risiko | Tindak lanjut |
|---|---|---|---|---|
| AUD-01 | Backend lint | Script sebelumnya hanya menjalankan `node --check`; itu pemeriksaan sintaks, bukan linting gaya/kualitas kode. | Pemeriksaan kualitas tidak cukup. | Tambahkan ESLint dengan konfigurasi flat dan versi CLI dipatok. |
| AUD-02 | Secret scanning | Belum ada workflow secret scanning yang secara eksplisit mengambil seluruh riwayat Git. | Secret lama dapat luput dari pemeriksaan file saat ini. | Tambahkan Gitleaks pada CI dengan checkout `fetch-depth: 0`. |
| AUD-03 | Dependency security | Run CI #43 menemukan 28 advisories: 23 moderate, 3 high, 2 critical; audit dengan ambang high gagal. | Dependency rentan. | Pertahankan audit sebagai quality gate dan aktifkan Dependabot. Tinjau upgrade satu per satu; jangan mengabaikan hasil audit. |
| AUD-04 | Frontend tests | CI sebelumnya menjalankan lint dan build, tetapi tidak menjalankan unit test Angular. | Regresi frontend dapat luput. | Tambahkan langkah `npm test -- --watch=false`; hasil aktual harus diverifikasi dari run baru. |
| AUD-05 | Additional app | `expired-stock-app/package.json` menggunakan tag `latest` pada beberapa dependency. | Build kurang reproducible dan versi dapat berubah. | Catat sebagai tindak lanjut; verifikasi konsistensi manifest/lockfile sebelum mengubah versi. |
| AUD-06 | API contract | Frontend mengirim properti registrasi `name` dan mengharapkan `token`; backend menerima `fullName` dan mengembalikan `data.accessToken`. | Integrasi login/register berpotensi gagal. | Minta pemilik frontend/backend menyepakati satu kontrak dan sinkronkan spesifikasi API. Tidak diubah sepihak dalam PR DevOps. |
| AUD-07 | Refresh token | Backend menyimpan refresh token mentah pada database dan menggunakan satu secret JWT untuk access dan refresh token. | Dampak kebocoran database/kompromi token meningkat. | Rekomendasi tindak lanjut backend: simpan hash token, pisahkan secret atau klaim token-purpose, dan lakukan rotasi refresh token. |
| AUD-08 | Database TLS | Konfigurasi produksi menggunakan `rejectUnauthorized: false`. | Sertifikat server tidak diverifikasi. | Rekomendasi backend: gunakan CA tepercaya dan verifikasi sertifikat pada production. |
| AUD-09 | Bukti peer review | Review harus berasal dari anggota lain dan komentar harus spesifik pada baris kode. | Bukti tugas tidak sah bila self-review. | Simpan tautan review dan screenshot thread pada PR anggota yang ditinjau. |

## 3. Quality gates yang ditambahkan

Workflow `.github/workflows/ci.yaml` diperluas untuk:
1. Memindai secret pada seluruh riwayat Git dengan Gitleaks.
2. Menjalankan ESLint backend.
3. Menjalankan Jest/Supertest backend.
4. Menjalankan `npm audit --audit-level=high` pada backend.
5. Menjalankan Angular ESLint, unit test, dan production build.
6. Memasang dependency dan menjalankan production build aplikasi `expired-stock-app`.
7. Menjalankan workflow saat perubahan pada area proyek terkait, termasuk konfigurasi CI, README, dan file pengabaian.

Quality gate sengaja dibuat gagal jika secret terdeteksi, test gagal, atau dependency memiliki kerentanan High/Critical. Jangan menurunkan ambang hanya untuk membuat badge hijau.

## 4. Status bukti

| Bukti | Status |
|---|---|
| GitHub Actions run #43 | Tercatat gagal pada dependency audit; frontend lint/build lulus, backend syntax/Jest lulus. |
| Secret scanning full history | Menunggu run workflow baru. |
| Backend ESLint | Menunggu run workflow baru. |
| Angular unit test | Menunggu run workflow baru. |
| Expired Stock App build | Menunggu run workflow baru. |
| Dependency audit setelah remediation | Belum selesai; perlu membaca advisory dan menguji pembaruan dependency. |
| API contract register/login | Perlu keputusan dan sinkronisasi pemilik modul. |
| Peer review anggota lain | Harus dibuktikan melalui review thread GitHub, bukan komentar sendiri. |

## 5. Batasan audit

- Run CI yang gagal bukan bukti bahwa seluruh aplikasi gagal; job dan langkah yang lulus/gagal harus dibaca terpisah.
- Tidak adanya file `.env` pada branch saat ini tidak membuktikan riwayat commit bersih.
- Gitleaks pada workflow akan memberikan bukti pemindaian riwayat saat job berjalan; statusnya tidak boleh diklaim lulus sebelum run selesai.
- Temuan keamanan aplikasi pada tabel adalah hasil tinjauan source code, bukan pengganti penetration test.
- Tidak ada secret produksi, token pengguna, atau kredensial database yang dimasukkan ke commit.

## 6. Rekomendasi urutan penyelesaian

1. Jalankan workflow baru dan perbaiki error lint/test/build yang benar-benar muncul.
2. Tinjau seluruh advisories npm dan lakukan upgrade aman melalui PR Dependabot atau PR terpisah.
3. Tindak lanjuti temuan API contract bersama pemilik frontend/backend.
4. Buat PR perbaikan keamanan backend untuk refresh token dan TLS database.
5. Kumpulkan screenshot run CI, hasil secret scanning, review inline dari anggota lain, dan perubahan pada tab Files changed.
