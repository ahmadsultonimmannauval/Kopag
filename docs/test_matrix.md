# Test Matrix – Kopag Sprint 1

Dokumen ini memetakan pemeriksaan otomatis dan skenario fungsional. Jalankan perintah dari direktori yang disebutkan. Status tidak boleh dinyatakan lulus sebelum ada hasil run atau bukti uji yang dapat diperiksa.

## 1. Pemeriksaan otomatis

| ID | Area | Skenario / pemeriksaan | Metode | Kriteria keberhasilan | Status |
|---|---|---|---|---|---|
| QA-001 | Secret scanning | Pindai seluruh riwayat Git untuk secret | GitHub Actions job `Secret scanning (full Git history)` menggunakan Gitleaks dan checkout `fetch-depth: 0` | Tidak ada secret terdeteksi; jika terdeteksi, secret harus di-revoke/rotasi | Menunggu run baru |
| QA-002 | Backend lint | Jalankan ESLint pada source, tests, dan scripts | `cd "Project 1/server" && npm ci && npm run lint` | Tidak ada error ESLint | Menunggu run baru |
| QA-003 | Backend dependency security | Audit dependency backend dengan ambang High | `cd "Project 1/server" && npm ci && npm run audit` | Tidak ada kerentanan High/Critical yang belum ditangani | Menunggu remediation |
| QA-004 | Backend unit/integration | Jalankan suite Jest dan Supertest | `cd "Project 1/server" && npm test -- --runInBand` | Semua test yang tersedia lulus | Menunggu run baru |
| QA-005 | Frontend lint | Jalankan Angular ESLint | `cd "Project 1/frontend" && npm ci && npm run lint` | Tidak ada error lint | Menunggu run baru |
| QA-006 | Frontend unit tests | Jalankan unit test Angular tanpa watch | `cd "Project 1/frontend" && npm test -- --watch=false` | Semua test yang tersedia lulus | Menunggu run baru |
| QA-007 | Frontend production build | Kompilasi Angular konfigurasi production | `cd "Project 1/frontend" && npm run build` | Build selesai dengan exit code 0 | Menunggu run baru |
| QA-008 | Expired Stock App build | Instal dependency dari lockfile dan build aplikasi terpisah | `cd expired-stock-app && npm ci && npm run build` | Instalasi dan build selesai dengan exit code 0 | Menunggu run baru |

## 2. Skenario fungsional yang perlu dibuktikan

| ID | Modul | Skenario | Langkah / input uji | Hasil yang diharapkan | Bukti |
|---|---|---|---|---|---|
| QA-009 | Register | Registrasi dengan data valid | Kirim nama lengkap, email, dan password sesuai kontrak API final | Akun dibuat dan respons tidak membocorkan password/hash | Screenshot/Postman response |
| QA-010 | Register | Email tidak valid atau field wajib kosong | Kirim payload tidak lengkap / email tidak valid | Request ditolak dengan respons validasi 4xx | Screenshot/Postman response |
| QA-011 | Register | Email sudah terdaftar | Kirim email yang sama dua kali | Duplikasi ditolak secara konsisten | Screenshot/Postman response |
| QA-012 | Login | Kredensial valid | Login dengan akun uji yang sudah terdaftar | Login berhasil dan access token diterbitkan sesuai kontrak final | Screenshot/Postman response |
| QA-013 | Login | Password salah | Login dengan email valid dan password salah | Akses ditolak tanpa membocorkan detail sensitif | Screenshot/Postman response |
| QA-014 | Login | Akun tidak ditemukan | Login menggunakan email yang tidak terdaftar | Akses ditolak dengan respons aman | Screenshot/Postman response |
| QA-015 | Authentication | Endpoint terlindungi tanpa token | Akses endpoint yang membutuhkan autentikasi tanpa bearer token | Request ditolak (401/403 sesuai kontrak) | Screenshot/Postman response |
| QA-016 | Authentication | Token tidak valid/kedaluwarsa | Kirim bearer token invalid atau expired | Request ditolak dan tidak memperoleh akses | Screenshot/Postman response |

## 3. Temuan integrasi yang harus ditutup

- Source frontend saat ini mengirim properti registrasi `name`, sedangkan backend menerima `fullName`.
- Frontend mengharapkan properti respons login `token`, sedangkan backend mengembalikan token pada `data.accessToken`.
- Pemilik frontend dan backend harus menyepakati satu kontrak API, memperbarui spesifikasi, lalu menambahkan pengujian kontrak. Jangan menganggap QA-009 atau QA-012 lulus sebelum hal ini diselesaikan.

## 4. Catatan keamanan dan bukti

- Pada GitHub Actions Run #43, dependency audit backend menemukan 28 advisories (23 moderate, 3 high, 2 critical). Audit dengan ambang High sengaja tetap menggagalkan pipeline sampai kerentanan ditangani. Lihat [Run #43](https://github.com/ahmadsultonimmannauval/Kopag/actions/runs/50570085776).
- Gitleaks pada workflow baru akan memindai seluruh riwayat Git. Status pemindaian baru dapat dinyatakan setelah job selesai.
- Pengujian register/login perlu menggunakan database dan akun khusus pengujian. Jangan memakai data pengguna nyata atau menuliskan password/token pada bukti.
- Pengujian integrasi database memerlukan konfigurasi environment yang aman. Jangan commit file `.env`, kredensial, atau secret.
- QA-003 tidak boleh dilewati dengan menurunkan ambang hanya agar CI hijau.
- Lampirkan tautan run GitHub Actions dan screenshot hasil uji aktual pada laporan; jangan mengisi status lulus sebelum ada hasilnya.
