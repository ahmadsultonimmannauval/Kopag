# Tata Kelola Repositori dan Praktik DevOps

Dokumen ini mencatat tata kelola repository Kopag untuk mendukung kolaborasi melalui GitHub Flow dan pemenuhan Tugas 21 (DevOps & QA).

## Status repositori

- Repository: https://github.com/ahmadsultonimmannauval/Kopag
- Visibilitas: Public
- Lisensi: MIT (berkas `LICENSE` di root repository)
- Branch utama: `main`
- Branch ruleset: `main`, enforcement aktif, target `refs/heads/main`
- Review: Pull Request wajib, minimal 1 approval, approval lama dibatalkan setelah push baru, tidak ada bypass actor.
- CI: backend tests, frontend Angular build, dan Gitleaks berjalan melalui GitHub Actions.
- Database baseline: PostgreSQL melalui package `pg` dan `DATABASE_URL`; provider cloud dan konektivitas live belum dapat diverifikasi dari branch `main`.
- Secret scanning tambahan: workflow Gitleaks ada di `.github/workflows/secret-scan.yml`; hasilnya harus dilihat pada tab Actions.

## Struktur proyek

Folder dasar yang diminta pada root tersedia sebagai entry point:

```text
.github/
  ISSUE_TEMPLATE/
  workflows/
    ci.yaml
    secret-scan.yml
  pull_request_template.md
client/
  README.md
  mobile/
    README.md
server/
  README.md
docs/
  devops-governance.md
  github-flow-evidence.md
  security-audit.md
  t21-evidence-checklist.md
Project 1/
  client/
  frontend/
  server/
  docs/
expired-stock-app/
```

Folder root `client/mobile/` telah disiapkan sebagai struktur dasar mobile. Namun **source aplikasi mobile belum ada** di dalamnya. Source aplikasi yang ada tetap di `Project 1/frontend/` (Angular) dan `Project 1/server/` (Express.js). Folder root `server/` menjadi entry point dokumentasi menuju backend aktif. `Project 1/client/` memuat contoh environment frontend.

Source code tidak dipindahkan agar tidak merusak path CI, deployment, dan pekerjaan anggota tim. Jika tugas secara eksplisit menuntut source code aplikasi berada di root `client/mobile/` dan `server/`, pemindahan perlu direncanakan sebagai pekerjaan terpisah dan disertai pembaruan CI/deployment.

## Aturan file yang diabaikan

Root `.gitignore` mengabaikan dependensi `node_modules/`, file environment `.env`, output `build/`, cache `.gradle/`, keystore `*.jks` dan `*.keystore`, serta `local.properties`. Berkas contoh environment `.env.example` tetap boleh dilacak Git.

## GitHub Flow

1. Sinkronkan branch lokal dengan `main`.
2. Buat branch terpisah sesuai tujuan, misalnya `feat/`, `fix/`, `docs/`, atau `chore/`.
3. Buat commit mengikuti Conventional Commits.
4. Push branch dan ajukan Pull Request ke `main`.
5. Isi template PR dan minta anggota tim lain melakukan review.
6. Periksa hasil GitHub Actions dan selesaikan komentar reviewer sebelum merge.

Bukti historis untuk tiga anggota dicatat pada [github-flow-evidence.md](github-flow-evidence.md). PR yang masih terbuka tidak dihitung sebagai siklus selesai.

## Review dan keamanan

- Jangan pernah commit `.env`, password, token, API key, private key, atau kredensial cloud.
- Gunakan `.env.example` hanya untuk nama variabel dan nilai contoh non-rahasia.
- Jika kredensial terpapar, segera revoke/rotasi; menghapus file pada commit terbaru tidak menghapus rahasia dari riwayat.
- Hasil audit pola manual dan status GitHub Secret Scanning dicatat terpisah pada [security-audit.md](security-audit.md).
- Workflow Gitleaks memindai PR, push ke `main`, jadwal mingguan, dan pemicu manual.
- Jangan merge PR sebelum pemeriksaan CI dan peer review selesai.

## Branch protection

Ruleset `main` telah diverifikasi aktif di GitHub dengan konfigurasi:
- Wajibkan Pull Request sebelum merge.
- Wajibkan minimal 1 approval.
- Dismiss stale approvals ketika ada commit baru.
- Tidak ada bypass actor; current user cannot bypass.
- Mencegah penghapusan branch dan force push.

Baseline PostgreSQL dan kebutuhan verifikasi cloud dicatat pada [cloud-database-baseline.md](cloud-database-baseline.md). Screenshot halaman ruleset tetap perlu disimpan sebagai bukti laporan tugas. **Catatan gap terhadap contoh tugas:** ruleset saat ini belum memiliki rule `required_status_checks`. Job CI yang tersedia bernama `Backend tests`, `Frontend build`, dan `Secret scan (Gitleaks)`, tetapi belum diwajibkan oleh ruleset sebelum merge. Pengaturan wajib status checks masih harus ditambahkan pada halaman Rulesets GitHub.
