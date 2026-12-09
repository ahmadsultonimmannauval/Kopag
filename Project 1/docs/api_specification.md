# REST API Specification - Kopag

**Local base URL:** `http://localhost:5000/api/v1`

Semua request menggunakan JSON. Endpoint inventaris membutuhkan header `Authorization: Bearer <accessToken>`.

## Health & readiness
- `GET /health`: liveness server.
- `GET /ready`: memeriksa koneksi PostgreSQL dengan query sederhana.

## Authentication
- `POST /auth/register` body: `fullName`, `email`, `password`. Akun baru menggunakan role EMPLOYEE.
- `POST /auth/login` body: `email`, `password`. Token tersedia pada `data.accessToken` dan `data.refreshToken`.
- `GET /auth/me`: profil pengguna aktif.
- `POST /auth/refresh`: body `refreshToken`.
- `POST /auth/logout`: body `refreshToken`.

## Categories
- `GET /categories`: daftar kategori (OWNER/EMPLOYEE).
- `POST /categories`: tambah kategori (OWNER), body `name`.
- `PUT /categories/:id`: ubah kategori (OWNER), body `name`.
- `DELETE /categories/:id`: hapus kategori (OWNER).

## Products
- `GET /products`: daftar barang. Query opsional: `search`, `category_id`, `status`.
- `GET /products/:id`: detail barang.
- `POST /products`: tambah barang (OWNER). Body: `name`, `category_id`, `description`, `stock`, `unit`, `production_date`, `expired_date`.
- `PUT /products/:id`: ubah barang (OWNER).
- `DELETE /products/:id`: hapus barang (OWNER).

Status dihitung berdasarkan tanggal kedaluwarsa zona waktu Asia/Jakarta:
- `EXPIRED`: tanggal kedaluwarsa hari ini atau sebelumnya.
- `MENDEKATI_EXPIRED`: tanggal kedaluwarsa dalam 30 hari.
- `LAYAK_JUAL`: lebih dari 30 hari.

## Stock & transactions
- `POST /transactions/stock-in`: body `product_id`, `quantity`, `notes`.
- `POST /transactions/stock-out`: body `product_id`, `quantity`, `notes`.
- `GET /transactions`: riwayat transaksi.
- `GET /expired`: daftar barang expired dan mendekati expired.

Pergerakan stok dijalankan dalam transaksi PostgreSQL agar pembaruan stok dan pencatatan riwayat tersimpan secara atomik. Barang expired tidak dapat dikeluarkan dan stok tidak boleh menjadi negatif.

## Dashboard
Frontend menghitung ringkasan dashboard dari daftar produk yang diterima dari database melalui `GET /products`. Tidak ada data contoh atau Local Storage untuk angka inventaris.
