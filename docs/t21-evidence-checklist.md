# Checklist Bukti Tugas 21 — DevOps & QA

Gunakan checklist ini untuk menyiapkan bukti yang benar-benar berasal dari repository dan aktivitas anggota tim. Jangan menandai item selesai tanpa screenshot atau tautan yang dapat diperiksa.

## Repository
- [x] Repository Public.
- [x] Lisensi MIT tersedia di root.
- [x] Root `.gitignore` mencakup `node_modules/`, `.env`, `build/`, `.gradle/`, dan `*.jks`.
- [x] Template Pull Request tersedia.
- [x] Template Issue bug dan feature request tersedia.
- [x] Folder dasar root `client/`, `server/`, dan `docs/` tersedia; source aktif tetap berada pada lokasi monorepo yang terdokumentasi.

## Perlindungan branch main
- [x] Pull Request diwajibkan.
- [x] Minimal 1 approval diwajibkan.
- [x] Stale approval dibatalkan setelah commit baru.
- [x] Bypass tidak diizinkan.
- [ ] Simpan screenshot halaman ruleset aktif untuk laporan.

## GitHub Flow per anggota
Untuk setiap anggota, lampirkan tautan branch, commit Conventional Commit, PR, dan review dari anggota lain.
- [ ] Anggota 1 — branch, commit, PR, review.
- [ ] Anggota 2 — branch, commit, PR, review.
- [ ] Anggota 3 — branch, commit, PR, review.

## Pemeriksaan keamanan
- [ ] Periksa seluruh file aktif dan riwayat commit untuk `.env`, token, API key, password, dan private key.
- [ ] Periksa Security → Secret scanning / Push protection bila tersedia pada repository.
- [ ] Jika secret pernah terpapar, revoke/rotasi kredensial dan catat tindak lanjutnya.
- [ ] Simpan screenshot atau log hasil pemeriksaan. Tidak adanya file `.env` pada root saat ini bukan bukti bahwa riwayat commit bersih.

## CI dan QA
- [ ] Periksa job backend tests.
- [ ] Periksa job frontend build.
- [ ] Simpan screenshot hasil GitHub Actions pada PR yang relevan.
- [ ] Pastikan peer review dilakukan oleh anggota lain, bukan menganggap pembuat PR menyetujui PR sendiri.

## Laporan PDF
Lampirkan screenshot repository Public, LICENSE, struktur folder, `.gitignore`, template PR/Issue, ruleset `main`, GitHub Flow (branch/commit/PR/review), hasil CI, dan audit keamanan.
