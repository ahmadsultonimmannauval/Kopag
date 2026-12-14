# Tata Kelola Repositori dan Praktik DevOps

Dokumen ini mencatat tata kelola repositori Kopag untuk mendukung kolaborasi melalui GitHub Flow.

## Status repositori

- Repository: https://github.com/ahmadsultonimmannauval/Kopag
- Visibilitas: Public
- Lisensi: MIT (berkas `LICENSE` di root repositori)
- Branch utama: `main`

## Struktur proyek saat ini

Kode proyek utama berada di dalam direktori `Project 1/`, bukan langsung di root:

```text
.github/
  ISSUE_TEMPLATE/
  workflows/
  pull_request_template.md
Project 1/
  client/
    .env.example
  server/
    .env.example
    migrations/
    src/
    tests/
  docs/
    database_schema.sql
    ...
expired-stock-app/
docs/
  devops-governance.md
```

Direktori `Project 1/client`, `Project 1/server`, dan `Project 1/docs` merupakan struktur client, backend, dan dokumentasi yang sudah ada. Direktori `expired-stock-app` merupakan aplikasi frontend lain di dalam monorepo. Jangan memindahkan atau menggandakan source code tanpa koordinasi tim karena workflow CI dan dokumentasi proyek menggunakan path yang spesifik.

## Aturan file yang diabaikan

Root `.gitignore` mengabaikan dependensi, hasil build, cache, file environment, serta artefak Java/Android seperti `.gradle/` dan `*.jks`. Berkas contoh environment (`.env.example`) tetap boleh dilacak Git.

## GitHub Flow

1. Sinkronkan branch lokal dengan `main`.
2. Buat branch dengan awalan sesuai tujuan, misalnya `feat/`, `fix/`, `docs/`, atau `chore/`.
3. Buat commit mengikuti Conventional Commits, misalnya `docs: add deployment guide`.
4. Push branch dan ajukan Pull Request ke `main`.
5. Isi template PR dan minta anggota tim melakukan review.
6. Periksa hasil GitHub Actions dan selesaikan komentar reviewer sebelum merge.

## Review dan keamanan

- Jangan pernah commit `.env`, password, token, API key, private key, atau kredensial cloud.
- Gunakan `.env.example` yang hanya berisi nama variabel dan placeholder.
- Tinjau riwayat commit jika kredensial pernah terlanjur masuk; menghapus file pada commit terbaru tidak menghapus rahasia dari riwayat. Jika terpapar, segera rotasi/revoke kredensial.
- Jangan merge PR sebelum pemeriksaan CI dan peer review selesai.

## Branch protection

Pengaturan perlindungan branch `main` harus diaktifkan melalui Settings → Branches / Rulesets oleh pemilik atau administrator repositori:

- Wajibkan Pull Request sebelum merge.
- Wajibkan minimal 1 approval.
- Dismiss stale approvals ketika ada commit baru.
- Jangan izinkan bypass terhadap aturan.
- Pertimbangkan mewajibkan status check CI setelah nama job final dipastikan.

Status penerapan aturan harus dibuktikan melalui screenshot halaman pengaturan GitHub. Dokumen ini tidak menyatakan branch protection aktif sebelum pengaturan tersebut diverifikasi pada GitHub.
