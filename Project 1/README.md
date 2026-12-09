# Kopag - Expired Stock Management

Aplikasi web manajemen persediaan berdasarkan tanggal produksi dan kedaluwarsa. Frontend menggunakan Angular 22 + TypeScript, backend menggunakan Node.js + Express, dan database PostgreSQL (Supabase).

## Struktur
- `frontend/`: aplikasi Angular.
- `server/`: REST API Express.
- `docs/`: dokumentasi API dan database.

## Menjalankan aplikasi secara lokal

### 1. Siapkan backend
Buka terminal pertama:

```powershell
cd "Project 1/server"
npm install
Copy-Item .env.example .env
```

Isi `.env` dengan kredensial database Supabase dan JWT secret milik sendiri. Jangan commit file `.env`.

Jalankan backend:

```powershell
npm run dev
```

Backend berjalan pada `http://localhost:5000`.

### 2. Siapkan frontend
Buka terminal kedua dari root repository:

```powershell
cd "Project 1/frontend"
npm ci
npm start
```

Buka `http://localhost:4200`.

Frontend secara default mengakses API lokal `http://localhost:5000`. Jika backend ditempatkan pada host lain, sesuaikan `src/app/core/api.config.ts` sebelum build.

## Endpoint utama
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me`
- `GET/POST /api/v1/categories`
- `GET/POST /api/v1/products`
- `POST /api/v1/transactions/stock-in`
- `POST /api/v1/transactions/stock-out`
- `GET /api/v1/transactions`
- `GET /api/v1/expired`
- `GET /api/v1/health`
- `GET /api/v1/ready`

Aksi membuat, mengubah, dan menghapus data master dibatasi untuk role `OWNER`. Semua halaman inventaris membutuhkan access token.

## Pengujian
Backend: `npm test` dari folder `Project 1/server`.
Frontend: `npm run build` dari folder `Project 1/frontend`.

Untuk deployment Vercel, pastikan backend sudah memiliki URL publik dan whitelist `CORS_ORIGIN` mencantumkan domain frontend. URL API produksi belum disediakan dalam repository, sehingga konfigurasi lokal tetap menjadi default.
