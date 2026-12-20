# Kopag – Expired Stock Management System

Kopag adalah aplikasi untuk membantu pengelolaan persediaan barang dan pemantauan tanggal kedaluwarsa. Repository ini memuat backend Express.js, frontend Angular, serta dokumentasi proyek.

## Struktur proyek

Struktur root menyediakan entry point `client/`, `server/`, dan `docs/` sesuai konvensi tugas. Source aplikasi yang sudah ada tetap berada di `Project 1/` agar tidak merusak path CI dan konfigurasi tim:

- `client/` – petunjuk menuju source frontend Angular aktif di `Project 1/frontend/`.
- `server/` – petunjuk menuju source backend aktif di `Project 1/server/`.
- `docs/` – dokumentasi tata kelola dan bukti T21; dokumentasi teknis aplikasi tetap di `Project 1/docs/`.
- `Project 1/server/` – REST API menggunakan Express.js, PostgreSQL, dan JWT.
- `Project 1/frontend/` – aplikasi frontend menggunakan Angular.
- `Project 1/docs/` – dokumentasi API, aturan validasi, kamus data, dan skema database.

Jalankan perintah dari direktori yang disebutkan pada setiap langkah. Jalur yang mengandung spasi ditulis menggunakan tanda kutip.

## Persyaratan

- Node.js 22 (disarankan versi 22 LTS).
- npm yang disertakan dengan Node.js.
- PostgreSQL.
- PostgreSQL command-line tools (`psql`) untuk menjalankan migrasi database.
- Git untuk mengambil repository.

## Menyiapkan backend

### 1. Masuk ke folder backend dan pasang dependensi

Dari root repository:

```bash
cd "Project 1/server"
npm ci
```

### 2. Siapkan file environment

Saat terminal berada di `Project 1/server/`, salin file contoh:

Git Bash:
```bash
cp .env.example .env
```

PowerShell:
```powershell
Copy-Item .env.example .env
```

Buka `.env` dan sesuaikan nilai berikut dengan konfigurasi PostgreSQL lokal:

- `PORT` – port server backend (contoh: `5000`).
- `DATABASE_URL` – connection string PostgreSQL.
- `JWT_SECRET` – secret acak yang kuat untuk pengembangan lokal.
- `JWT_EXPIRES_IN` – masa berlaku access token.
- `REFRESH_TOKEN_EXPIRES_IN` – masa berlaku refresh token.
- `NODE_ENV` – gunakan `development` untuk pengembangan lokal.
- `CORS_ORIGIN` – origin frontend lokal; nilai contoh pada file adalah `http://localhost:4200`.

**Keamanan:** jangan commit file `.env`, password database, token, atau secret ke repository. Gunakan `.env.example` hanya untuk nama variabel dan contoh nilai non-rahasia.

### 3. Siapkan database dan jalankan migrasi

Pastikan database PostgreSQL sudah dibuat dan dapat diakses. Buka terminal dari root repository (bukan dari folder backend), lalu jalankan dua migrasi berikut secara berurutan. Ganti connection string contoh dengan milikmu:

```bash
psql "postgresql://username:password@localhost:5432/database_name" -f "Project 1/server/migrations/001_initial_schema.sql"
psql "postgresql://username:password@localhost:5432/database_name" -f "Project 1/server/migrations/002_inventory_and_roles.sql"
```

Jalankan migrasi satu per satu sesuai urutan nomor file.

### 4. Jalankan backend

Kembali ke terminal yang berada di folder `Project 1/server/` setelah langkah instalasi dan konfigurasi, kemudian jalankan:

```bash
npm run dev
```

Contoh endpoint pemeriksaan kesehatan server:

`GET http://localhost:5000/api/v1/health`

### 5. Jalankan pengujian backend

Dari folder `Project 1/server/`:

```bash
npm test -- --runInBand
```

## Menyiapkan frontend Angular

Buka terminal baru. Dari root repository:

```bash
cd "Project 1/frontend"
npm ci
npm start
```

Secara default, Angular menjalankan development server di `http://localhost:4200`. Pastikan nilai `CORS_ORIGIN` pada konfigurasi backend mengizinkan origin frontend tersebut.

Untuk membuat production build, jalankan dari folder `Project 1/frontend/`:

```bash
npm run build
```

## Continuous Integration (GitHub Actions)

Workflow CI berada di `.github/workflows/ci.yaml`. Workflow menjalankan quality gates berikut:

1. **Secret scanning** – Gitleaks memindai riwayat Git penuh (`fetch-depth: 0`).
2. **Backend** – ESLint, Jest/Supertest, dan `npm audit --audit-level=high`.
3. **Frontend Angular** – ESLint, unit tests, dan production build.
4. **Expired Stock App** – instalasi dependency dari lockfile dan production build.

Dependabot diatur melalui `.github/dependabot.yml` untuk memantau dependency npm pada backend, frontend, aplikasi terpisah, dan GitHub Actions.

Workflow berjalan pada push branch kerja yang ditentukan, pull request, serta dapat dijalankan manual melalui `workflow_dispatch`. Hasil pemeriksaan dapat dilihat pada tab **Actions** di GitHub.

Untuk pengujian CI, workflow menggunakan nilai `JWT_SECRET` khusus pengujian. Jangan menaruh secret produksi di dalam file workflow. Audit dependency yang gagal pada kerentanan High/Critical harus ditangani, bukan dilewati atau disembunyikan.

## Dokumentasi

Dokumentasi teknis tambahan tersedia di `Project 1/docs/`, antara lain:

- [Spesifikasi API](Project%201/docs/api_specification.md)
- [Kamus data](Project%201/docs/data_dictionary.md)
- [Aturan validasi form](Project%201/docs/client_form_validation_rules.md)
- [Skema database (SQL)](Project%201/docs/database_schema.sql)
- [Dokumentasi fitur laporan](Project%201/docs/progress-8-reports.md)

## Catatan arsitektur

Implementasi backend yang ada di repository menggunakan Express.js, PostgreSQL, dan JWT. Frontend Angular berada di `Project 1/frontend/`. Pastikan keputusan arsitektur dan cakupan fitur tetap dikonfirmasi oleh tim dan disesuaikan dengan ketentuan dosen sebelum dinyatakan sebagai implementasi final.


## Tata kelola Tugas 21

Panduan GitHub Flow, branch protection, dan checklist bukti DevOps & QA tersedia di [docs/devops-governance.md](docs/devops-governance.md) dan [docs/t21-evidence-checklist.md](docs/t21-evidence-checklist.md). Folder root `client/` dan `server/` mengarahkan ke source aplikasi yang tetap berada di `Project 1/`.
