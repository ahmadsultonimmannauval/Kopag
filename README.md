# Kopag – Expired Stock Management System

Kopag adalah aplikasi untuk membantu pengelolaan persediaan barang dan pemantauan tanggal kedaluwarsa. Repository ini memuat backend Express.js, frontend Angular, serta dokumentasi proyek.

## Struktur proyek

Struktur root menyediakan entry point `client/mobile/`, `server/`, dan `docs/` sesuai konvensi tugas. Source aplikasi yang sudah ada tetap berada di `Project 1/` agar tidak merusak path CI dan konfigurasi tim:

- `client/mobile/` – entry point struktur client mobile; belum berisi implementasi aplikasi mobile.
- `server/` – petunjuk menuju source backend aktif di `Project 1/server/`.
- `docs/` – dokumentasi tata kelola, hasil audit, dan bukti T21.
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

Pastikan database PostgreSQL sudah dibuat dan dapat diakses. Buka terminal dari root repository, lalu jalankan dua migrasi berikut secara berurutan. Ganti connection string contoh dengan milikmu:

```bash
psql "postgresql://username:password@localhost:5432/database_name" -f "Project 1/server/migrations/001_initial_schema.sql"
psql "postgresql://username:password@localhost:5432/database_name" -f "Project 1/server/migrations/002_inventory_and_roles.sql"
```

### 4. Jalankan backend

Dari folder `Project 1/server/`:

```bash
npm run dev
```

Endpoint pemeriksaan kesehatan: `GET http://localhost:5000/api/v1/health`.

### 5. Jalankan pengujian backend

```bash
npm test -- --runInBand
```

## Menyiapkan frontend Angular

Buka terminal baru dari root repository:

```bash
cd "Project 1/frontend"
npm ci
npm start
```

Secara default, Angular menjalankan development server di `http://localhost:4200`. Pastikan nilai `CORS_ORIGIN` pada konfigurasi backend mengizinkan origin tersebut.

Untuk production build:

```bash
npm run build
```

## Continuous Integration

Workflow CI berada di `.github/workflows/ci.yaml` dengan dua job: **Backend tests** dan **Frontend build**. Workflow secret scanning berada di `.github/workflows/secret-scan.yml` dan menggunakan Gitleaks untuk memeriksa perubahan dan riwayat yang tersedia pada checkout penuh.

## Dokumentasi Tugas 21

- [Tata kelola repository](docs/devops-governance.md)
- [Audit keamanan](docs/security-audit.md)
- [Bukti GitHub Flow anggota tim](docs/github-flow-evidence.md)
- [Checklist bukti T21](docs/t21-evidence-checklist.md)

Dokumentasi teknis aplikasi tetap tersedia pada `Project 1/docs/`.
