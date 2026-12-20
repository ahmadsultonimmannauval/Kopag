# Test Matrix – Kopag

Dokumen ini memetakan skenario pengujian awal untuk Sprint 1. Jalankan perintah dari direktori yang disebutkan. Status **Belum diverifikasi** berarti skenario belum boleh diklaim lulus hanya berdasarkan konfigurasi CI.

## 1. Pemeriksaan otomatis

| ID | Area | Skenario / pemeriksaan | Metode | Kriteria keberhasilan | Status awal |
|---|---|---|---|---|---|
| QA-001 | Backend static check | Periksa sintaks seluruh file JavaScript di `src/` | `cd "Project 1/server" && npm ci && npm run lint` | Semua file lolos `node --check` | Menunggu CI |
| QA-002 | Backend dependency security | Audit dependency backend dengan ambang High | `cd "Project 1/server" && npm audit --audit-level=high` | Tidak ada temuan High/Critical yang belum ditangani | Menunggu CI |
| QA-003 | Backend unit/integration | Jalankan suite Jest dan Supertest | `cd "Project 1/server" && npm test -- --runInBand` | Semua test yang tersedia lulus | Menunggu CI |
| QA-004 | Frontend lint | Jalankan Angular ESLint untuk TypeScript dan template | `cd "Project 1/frontend" && npm ci && npm run lint` | Tidak ada error lint | Menunggu CI |
| QA-005 | Frontend production build | Kompilasi Angular konfigurasi production | `cd "Project 1/frontend" && npm run build` | Build selesai dengan exit code 0 | Menunggu CI |

## 2. Skenario fungsional yang perlu dibuktikan

| ID | Modul | Skenario | Langkah / input uji | Hasil yang diharapkan | Bukti |
|---|---|---|---|---|---|
| QA-006 | Register | Registrasi dengan data valid | Kirim nama, email, dan password sesuai kontrak API | Akun dibuat dan respons tidak membocorkan password/hash | Screenshot/Postman response |
| QA-007 | Register | Email tidak valid atau field wajib kosong | Kirim payload tidak lengkap / email tidak valid | Request ditolak dengan respons validasi 4xx | Screenshot/Postman response |
| QA-008 | Register | Email sudah terdaftar | Kirim email yang sama dua kali | Duplikasi ditolak secara konsisten | Screenshot/Postman response |
| QA-009 | Login | Kredensial valid | Login dengan akun uji yang sudah terdaftar | Login berhasil dan access token diterbitkan | Screenshot/Postman response |
| QA-010 | Login | Password salah | Login dengan email valid dan password salah | Akses ditolak tanpa membocorkan detail sensitif | Screenshot/Postman response |
| QA-011 | Login | Akun tidak ditemukan | Login menggunakan email yang tidak terdaftar | Akses ditolak dengan respons aman | Screenshot/Postman response |
| QA-012 | Authentication | Endpoint terlindungi tanpa token | Akses endpoint yang membutuhkan autentikasi tanpa bearer token | Request ditolak (401/403 sesuai kontrak) | Screenshot/Postman response |
| QA-013 | Authentication | Token tidak valid/kedaluwarsa | Kirim bearer token invalid atau expired | Request ditolak dan tidak memperoleh akses | Screenshot/Postman response |

## 3. Catatan cakupan dan batasan

- QA-001 memeriksa sintaks JavaScript, bukan pengganti review kualitas desain, keamanan, atau kompleksitas kode.
- QA-002 memeriksa dependency yang tercatat pada lockfile; temuan perlu ditinjau sebelum melakukan upgrade. Pada GitHub Actions Run #43 (20 Desember 2026), pemeriksaan awal menemukan 28 advisories (23 moderate, 3 high, 2 critical), sehingga audit sengaja menggagalkan job sampai dependency diperbaiki. Lihat [Run #43](https://github.com/ahmadsultonimmannauval/Kopag/actions/runs/50570085776).
- QA-003 hanya membuktikan test yang benar-benar tersedia dan dijalankan oleh Jest. Skenario QA-006 sampai QA-013 adalah target uji fungsional dan belum otomatis dianggap terimplementasi.
- Uji register/login perlu menggunakan database dan akun khusus pengujian. Jangan memakai data pengguna nyata atau menuliskan password/token pada bukti.
- Pengujian integrasi database memerlukan konfigurasi environment yang aman. Jangan commit file `.env`, kredensial, atau secret.
- Lampirkan tautan run GitHub Actions dan screenshot hasil uji aktual pada laporan; jangan mengisi status lulus sebelum ada hasilnya.
