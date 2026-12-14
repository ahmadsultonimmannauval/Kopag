# Checklist Bukti Tugas 21 — DevOps & QA

Gunakan checklist ini untuk menyiapkan bukti yang benar-benar berasal dari repository dan aktivitas anggota tim. Jangan menandai item selesai tanpa screenshot atau tautan yang dapat diperiksa.

## Repository
- [x] Repository Public.
- [x] Lisensi MIT tersedia di root.
- [x] Root `.gitignore` mencakup `node_modules/`, `.env`, `build/`, `.gradle/`, `*.jks`, dan `*.keystore`.
- [x] Template Pull Request tersedia.
- [x] Template Issue bug dan feature request tersedia.
- [x] Folder dasar root `client/mobile/`, `server/`, dan `docs/` tersedia sebagai entry point.
- [ ] Verifikasi apakah tugas meminta source aplikasi aktif (bukan sekadar folder) berada langsung pada root `client/mobile/` dan `server/`. Source saat ini tetap berada di `Project 1/`.

## Perlindungan branch main
- [x] Pull Request diwajibkan.
- [x] Minimal 1 approval diwajibkan.
- [x] Stale approval dibatalkan setelah commit baru.
- [x] Bypass tidak diizinkan.
- [ ] Wajibkan status checks CI (`Backend tests`, `Frontend build`, `Secret scan (Gitleaks)`) pada ruleset; saat ini belum disetel.
- [ ] Simpan screenshot halaman ruleset aktif untuk laporan.

## GitHub Flow per anggota
Bukti branch, commit Conventional Commit, PR, review anggota lain, dan merge tersedia pada [docs/github-flow-evidence.md](github-flow-evidence.md).
- [x] Ahmad Sulton Imman Nauval — PR #22, review Aditya, merged.
- [x] Aditya Rizky Satria — PR #2 dan #9, review anggota lain, merged.
- [x] Razaka Farrel Dikriska — PR #3 dan #8, review anggota lain, merged.
- [ ] Simpan screenshot halaman branch/commit/PR/review masing-masing anggota untuk laporan.

## Pemeriksaan keamanan
- [x] Pemeriksaan heuristik manual atas 49 commit.
- [x] Tree `main` diperiksa untuk file environment aktual; hanya `.env.example` yang ditemukan.
- [x] Contoh environment diperiksa dan berisi placeholder.
- [x] Gitleaks full-history scan pada PR #23 Run #23: 82 commits scanned, no leaks found.
- [x] Gitleaks full-history scan ulang pada Run #24: 84 commits scanned, no leaks found.
- [ ] Pemilik memeriksa Security → Secret Scanning pada GitHub dan menyimpan screenshot status serta jumlah alert.
- [ ] Jika secret ditemukan oleh pemindaian, lakukan rotasi/revoke dan catat tindak lanjutnya.
- [ ] Pemilik memeriksa Security → Secret Scanning pada GitHub dan menyimpan screenshot status fitur serta jumlah alert.
- [ ] Simpan screenshot/log Gitleaks Run #23. Hasil scan tidak menjadi sertifikasi bahwa native GitHub Secret Scanning aktif.

## Cloud Database Baseline
- [x] Backend menggunakan PostgreSQL package `pg` dan `DATABASE_URL`.
- [x] `.env.example` server berisi placeholder koneksi, bukan kredensial aktual.
- [ ] Provider cloud PostgreSQL dan status proyek aktif dikonfirmasi oleh tim.
- [ ] Simpan screenshot dashboard provider dan hasil `SELECT NOW()` dari runtime cloud dengan nilai rahasia disamarkan.
- [ ] Buat pengujian koneksi/migrasi ke database staging atau test terisolasi.
- [ ] Tinjau SSL produksi (`rejectUnauthorized: false`) bersama provider dan ubah dengan pengujian yang tepat.
- [ ] Selaraskan `Project 1/client/.env.example` (`VITE_API_BASE_URL`) dengan frontend Angular aktif atau hapus file lama jika tidak digunakan.

## CI dan QA
- [x] Backend tests lulus pada GitHub Actions Run #19, PR #22.
- [x] Frontend Angular build lulus pada GitHub Actions Run #19, PR #22.
- [ ] Simpan screenshot hasil GitHub Actions pada PR yang relevan.
- [x] PR #22 memperoleh peer review APPROVED dari anggota lain sebelum merge.

## Laporan PDF
Lampirkan screenshot repository Public, LICENSE, struktur folder, `.gitignore`, template PR/Issue, ruleset `main`, GitHub Flow (branch/commit/PR/review), hasil CI, Gitleaks, dan native Secret Scanning. Daftar screenshot lengkap terdapat di laporan PDF.
