# Tata Kelola Repositori dan Praktik DevOps

Dokumen ini mencatat tata kelola repository Kopag untuk mendukung kolaborasi melalui GitHub Flow dan pemenuhan Tugas 21 (DevOps & QA).

## Status repositori

- Repository: https://github.com/ahmadsultonimmannauval/Kopag
- Visibilitas: Public
- Lisensi: MIT (berkas `LICENSE` di root repository)
- Branch utama: `main`
- Branch ruleset: `main`, enforcement aktif, target `refs/heads/main`
- Review: Pull Request wajib, minimal 1 approval, approval lama dibatalkan setelah push baru, tidak ada bypass actor.

## Struktur proyek

Folder dasar `client/`, `server/`, dan `docs/` tersedia di root. Source aplikasi yang telah ada tetap dipertahankan pada lokasi aslinya agar tidak memutus konfigurasi dan pekerjaan anggota tim:

```text
.github/
  ISSUE_TEMPLATE/
  workflows/
  pull_request_template.md
client/
  README.md                 # petunjuk ke frontend yang aktif
server/
  README.md                 # petunjuk ke backend yang aktif
docs/
  devops-governance.md
  t21-evidence-checklist.md
Project 1/
  client/
  frontend/
  server/
  docs/
expired-stock-app/
```

Folder root `client/` dan `server/` adalah entry point/petunjuk struktur sesuai konvensi tugas; source aplikasi aktif tetap berada di `Project 1/frontend/` dan `Project 1/server/`. `Project 1/client/` saat ini memuat konfigurasi contoh environment. Jangan memindahkan atau menggandakan source code tanpa koordinasi tim karena workflow CI, deployment, dan dokumentasi yang ada menggunakan path spesifik.

## Aturan file yang diabaikan

Root `.gitignore` mengabaikan dependensi `node_modules/`, file environment `.env`, output `build/`, cache `.gradle/`, serta keystore `*.jks` dan `*.keystore`. Berkas contoh environment `.env.example` tetap boleh dilacak Git. Aturan lokal frontend juga tetap dipertahankan.

## GitHub Flow

1. Sinkronkan branch lokal dengan `main`.
2. Buat branch terpisah sesuai tujuan, misalnya `feat/`, `fix/`, `docs/`, atau `chore/`.
3. Buat commit mengikuti Conventional Commits, misalnya `docs: add deployment guide`.
4. Push branch dan ajukan Pull Request ke `main`.
5. Isi template PR dan minta anggota tim lain melakukan review.
6. Periksa hasil GitHub Actions dan selesaikan komentar reviewer sebelum merge.

Setiap anggota tim harus menunjukkan siklusnya sendiri melalui branch, commit, PR, dan review. PR yang dibuat oleh satu anggota tidak boleh diklaim sebagai bukti siklus anggota lain.

## Review dan keamanan

- Jangan pernah commit `.env`, password, token, API key, private key, atau kredensial cloud.
- Gunakan `.env.example` hanya untuk nama variabel dan nilai contoh non-rahasia.
- Jika kredensial terpapar, segera revoke/rotasi; menghapus file pada commit terbaru tidak menghapus rahasia dari riwayat.
- Audit riwayat commit dan status secret scanning harus dicatat terpisah; dokumen ini tidak mengklaim audit historis selesai.
- Jangan merge PR sebelum pemeriksaan CI dan peer review selesai.

## Branch protection

Ruleset `main` telah diverifikasi aktif di GitHub dengan konfigurasi:
- Wajibkan Pull Request sebelum merge.
- Wajibkan minimal 1 approval.
- Dismiss stale approvals ketika ada commit baru.
- Tidak ada bypass actor; current user cannot bypass.
- Mencegah penghapusan branch dan force push.

Screenshot halaman ruleset tetap perlu disimpan sebagai bukti laporan tugas. Status check CI belum diwajibkan oleh ruleset ini; nama check harus dipastikan stabil terlebih dahulu sebelum dijadikan persyaratan merge.
