# Audit Keamanan Repository Kopag

**Tanggal pemeriksaan:** 14 Desember 2026  
**Repository:** https://github.com/ahmadsultonimmannauval/Kopag  
**Branch utama:** `main`

## Ringkasan eksekutif

Pemeriksaan awal terhadap riwayat commit tidak menemukan indikator berkeyakinan tinggi untuk private key, AWS access key, GitHub token/PAT, atau JWT yang tampak seperti token sungguhan. Pola yang cocok pada pemeriksaan heuristik dapat ditelusuri ke contoh konfigurasi dan nilai uji, bukan kredensial produksi berdasarkan konteks file yang diperiksa.

Hasil ini adalah **audit pola manual awal**, bukan sertifikasi bahwa tidak pernah ada rahasia yang bocor. Hasil Gitleaks pada GitHub Actions dan status native GitHub Secret Scanning harus diperiksa serta dilampirkan sebelum audit dinyatakan final.

## Cakupan dan metode

1. Meninjau 49 commit yang dikembalikan oleh riwayat repository pada saat pemeriksaan.
2. Memeriksa diff commit untuk pola private key PEM, AWS access key, GitHub token, GitHub fine-grained PAT, token JWT, connection string PostgreSQL, serta nilai password/API key/secret yang ditulis langsung.
3. Memeriksa daftar file pada tree branch `main` untuk file environment aktual, private key, certificate, keystore, dan file kredensial.
4. Membandingkan kecocokan pola dengan isi file untuk membedakan contoh, test fixture, dan nilai kredensial yang berpotensi nyata.

## Hasil pemeriksaan manual

| Area | Hasil |
|---|---|
| Commit yang diperiksa | 49 |
| Private key PEM | Tidak ditemukan indikator |
| AWS access key | Tidak ditemukan indikator |
| GitHub token / PAT | Tidak ditemukan indikator |
| JWT dengan bentuk token | Tidak ditemukan indikator |
| File bernama `.env` aktual pada tree `main` | Tidak ditemukan |
| File environment yang dilacak | Hanya `.env.example` |
| Contoh koneksi database | Menggunakan placeholder username/password/host |
| Secret pada unit test | Ada nilai test-only, bukan secret produksi berdasarkan konteks |

File contoh yang diperiksa:
- `Project 1/server/.env.example`
- `Project 1/client/.env.example`

File server berisi placeholder seperti `username:password@host` dan nilai pengganti untuk `JWT_SECRET`. File client hanya berisi alamat API localhost. Contoh tersebut tidak boleh diisi kredensial asli.

## Pemindaian otomatis Gitleaks

Workflow `.github/workflows/secret-scan.yml` ditambahkan untuk menjalankan Gitleaks pada Pull Request, push ke `main`, jadwal mingguan, dan pemicu manual. Checkout menggunakan `fetch-depth: 0` agar riwayat Git tersedia untuk pemindaian.

**Hasil full-history scan PR #23:** GitHub Actions Run #23 selesai dengan status success. Gitleaks versi 8.24.3 dijalankan setelah checkout penuh (`fetch-depth: 0`) dengan perintah `gitleaks git --redact --verbose --log-opts="--all" .`. Log menyatakan **82 commits scanned** (sekitar 810.95 KB) dan **no leaks found**. Job `Secret scan (Gitleaks)` sukses; backend tests dan frontend build pada run yang sama juga sukses.

Gitleaks Action juga menjalankan pemindaian rentang perubahan PR (12 commit) dan melaporkan no leaks found. Hasil full-history di atas merupakan pemeriksaan yang lebih luas atas commit yang dapat dijangkau melalui refs hasil checkout workflow.

## Native GitHub Secret Scanning

Daftar alert dan status enablement native Secret Scanning tidak dapat dibaca melalui koneksi GitHub yang digunakan saat audit ini. Pemilik repository perlu membuka:

`Repository → Security and quality → Secret scanning`

Simpan screenshot yang menunjukkan status fitur dan jumlah alert (termasuk bila tidak ada alert). Jangan menyamakan hasil Gitleaks dengan dashboard native GitHub.

## Tindakan jika ditemukan secret sungguhan

1. Revoke atau rotasi kredensial di penyedia layanan terlebih dahulu.
2. Periksa commit, file, deployment, dan log yang mungkin memakai kredensial tersebut.
3. Tentukan bersama tim apakah riwayat Git perlu dibersihkan. Jangan rewrite history tanpa koordinasi karena akan mengubah SHA commit dan memengaruhi branch kolaborator.
4. Catat incident, rotasi, dan hasil verifikasi tanpa menuliskan kembali nilai rahasia.

## Kesimpulan

Audit heuristik manual atas 49 commit tidak menemukan bukti kuat adanya kredensial produksi. Gitleaks full-history scan pada Run #23 memeriksa 82 commit yang dapat dijangkau oleh checkout workflow dan melaporkan no leaks found. Status native GitHub Secret Scanning dan bukti screenshot halaman Security masih perlu diverifikasi oleh pemilik repository.
