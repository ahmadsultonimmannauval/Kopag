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

**Hasil awal Action pada PR #23:** job Gitleaks selesai dengan status success dan log melaporkan `no leaks found`, tetapi log menunjukkan rentang PR sebanyak 9 commit yang discan. Ini belum menjadi bukti full-history. Karena itu workflow diperbarui untuk menjalankan perintah Gitleaks CLI dengan `--log-opts="--all"` setelah Action menginstal Gitleaks 8.24.3. Status full-history baru boleh dinyatakan lulus setelah job hasil pembaruan ini selesai dan log mengonfirmasi jumlah commit yang diperiksa.

## Native GitHub Secret Scanning

Daftar alert dan status enablement native Secret Scanning tidak dapat dibaca melalui koneksi GitHub yang digunakan saat audit ini. Pemilik repository perlu membuka:

`Repository → Security and quality → Secret scanning`

Simpan screenshot yang menunjukkan status fitur dan jumlah alert (termasuk bila tidak ada alert). Jangan menyamakan hasil Gitleaks dengan dashboard native GitHub.

## Tindakan jika ditemukan secret sungguhan

1. Revoke atau rotasi kredensial di penyedia layanan terlebih dahulu.
2. Periksa commit, file, deployment, dan log yang mungkin memakai kredensial tersebut.
3. Tentukan bersama tim apakah riwayat Git perlu dibersihkan. Jangan rewrite history tanpa koordinasi karena akan mengubah SHA commit dan memengaruhi branch kolaborator.
4. Catat incident, rotasi, dan hasil verifikasi tanpa menuliskan kembali nilai rahasia.

## Kesimpulan sementara

Audit heuristik manual tidak menemukan bukti kuat adanya kredensial produksi pada 49 commit yang diperiksa. Audit belum final sampai workflow Gitleaks selesai dan pemilik repository menyimpan bukti dari halaman native GitHub Secret Scanning.
