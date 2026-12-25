# Kopag REST API Specification

Dokumen ini menjelaskan kontrak REST API berdasarkan implementasi backend pada `Project 1/server/src`.

## Informasi umum

| Item | Keterangan |
|---|---|
| Base URL lokal | `http://localhost:5000/api/v1` |
| Format | JSON |
| Autentikasi | Bearer access token (JWT) |
| Role | `OWNER`, `EMPLOYEE` |
| Content-Type | `application/json` untuk request body |

Untuk endpoint yang memerlukan autentikasi, sertakan header:

```http
Authorization: Bearer <accessToken>
Content-Type: application/json
```

Endpoint inventaris mewajibkan login. Hak akses `OWNER` diperlukan untuk membuat, mengubah, dan menghapus data master serta mengakses laporan. Role `EMPLOYEE` dapat membaca data inventaris dan melihat riwayat transaksi.

## 1. Health & Readiness

### 1.1 Health Check

- **Method:** `GET`
- **Endpoint:** `/api/v1/health`
- **Akses:** Publik
- **Request:** Tidak ada.

Response sukses (`200 OK`):

```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2026-12-25T10:00:00.000Z"
}
```

### 1.2 Database Readiness

- **Method:** `GET`
- **Endpoint:** `/api/v1/ready`
- **Akses:** Publik
- **Request:** Tidak ada.

Response sukses (`200 OK`):

```json
{
  "success": true,
  "message": "Database connection is ready"
}
```

Jika database tidak tersedia, server mengembalikan `503 Service Unavailable` dengan `success: false`.

## 2. Authentication

### 2.1 Register

- **Method:** `POST`
- **Endpoint:** `/api/v1/auth/register`
- **Akses:** Publik
- **Request Body:**

```json
{
  "fullName": "Budi Santoso",
  "email": "budi@example.com",
  "password": "Password123!"
}
```

Ketentuan: semua field wajib diisi, format email harus valid, dan password minimal 8 karakter. Akun baru mendapat role `EMPLOYEE`.

Response sukses (`201 Created`):

```json
{
  "success": true,
  "message": "Registrasi berhasil",
  "data": {
    "id": 12,
    "email": "budi@example.com",
    "full_name": "Budi Santoso",
    "role": "EMPLOYEE",
    "created_at": "2026-12-25T10:00:00.000Z"
  }
}
```

Response gagal yang umum: `400 Bad Request` untuk field atau format tidak valid, `409 Conflict` jika email sudah terdaftar.

### 2.2 Login

- **Method:** `POST`
- **Endpoint:** `/api/v1/auth/login`
- **Akses:** Publik
- **Request Body:**

```json
{
  "email": "budi@example.com",
  "password": "Password123!"
}
```

Response sukses (`200 OK`):

```json
{
  "success": true,
  "message": "Login berhasil",
  "data": {
    "user": {
      "id": 12,
      "email": "budi@example.com",
      "fullName": "Budi Santoso",
      "role": "EMPLOYEE"
    },
    "accessToken": "<access_token>",
    "refreshToken": "<refresh_token>"
  }
}
```

Response gagal: `400 Bad Request` jika field wajib tidak diisi atau `401 Unauthorized` jika email/kata sandi tidak cocok.

### 2.3 Current User

- **Method:** `GET`
- **Endpoint:** `/api/v1/auth/me`
- **Akses:** Terautentikasi
- **Headers:** `Authorization: Bearer <accessToken>`

Response sukses (`200 OK`):

```json
{
  "success": true,
  "data": {
    "id": 12,
    "email": "budi@example.com",
    "role": "EMPLOYEE"
  }
}
```

### 2.4 Refresh Access Token

- **Method:** `POST`
- **Endpoint:** `/api/v1/auth/refresh`
- **Akses:** Publik; membutuhkan refresh token pada body.
- **Request Body:**

```json
{
  "refreshToken": "<refresh_token>"
}
```

Response sukses (`200 OK`):

```json
{
  "success": true,
  "data": {
    "accessToken": "<new_access_token>"
  }
}
```

Response gagal: `400 Bad Request` jika refresh token tidak dikirim atau `401 Unauthorized` jika token tidak valid/kedaluwarsa.

### 2.5 Logout

- **Method:** `POST`
- **Endpoint:** `/api/v1/auth/logout`
- **Akses:** Publik; refresh token dikirim pada body.
- **Request Body:**

```json
{
  "refreshToken": "<refresh_token>"
}
```

Response sukses (`200 OK`):

```json
{
  "success": true,
  "message": "Logout berhasil"
}
```

## 3. Categories

Semua endpoint kategori memerlukan access token. Operasi tambah, ubah, dan hapus hanya dapat dilakukan oleh `OWNER`.

### 3.1 List Categories

- **Method:** `GET`
- **Endpoint:** `/api/v1/categories`
- **Akses:** `OWNER`, `EMPLOYEE`

Response sukses (`200 OK`):

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Makanan",
      "created_at": "2026-12-25T10:00:00.000Z",
      "updated_at": "2026-12-25T10:00:00.000Z"
    }
  ]
}
```

### 3.2 Create Category

- **Method:** `POST`
- **Endpoint:** `/api/v1/categories`
- **Akses:** `OWNER`
- **Request Body:**

```json
{
  "name": "Minuman"
}
```

Nama wajib diisi dan maksimal 120 karakter. Response sukses `201 Created` dengan objek kategori pada `data`.

### 3.3 Update Category

- **Method:** `PUT`
- **Endpoint:** `/api/v1/categories/:id`
- **Akses:** `OWNER`
- **Path Parameter:** `id` berupa ID kategori positif.
- **Request Body:**

```json
{
  "name": "Minuman Kemasan"
}
```

Response sukses `200 OK` dengan objek kategori terbaru. ID tidak valid menghasilkan `400`; kategori tidak ditemukan menghasilkan `404`.

### 3.4 Delete Category

- **Method:** `DELETE`
- **Endpoint:** `/api/v1/categories/:id`
- **Akses:** `OWNER`
- **Path Parameter:** `id` berupa ID kategori positif.

Response sukses (`200 OK`):

```json
{
  "success": true,
  "message": "Kategori berhasil dihapus"
}
```

## 4. Products

Semua endpoint produk memerlukan access token. Operasi tambah, ubah, dan hapus hanya dapat dilakukan oleh `OWNER`.

### 4.1 List Products

- **Method:** `GET`
- **Endpoint:** `/api/v1/products`
- **Akses:** `OWNER`, `EMPLOYEE`
- **Query opsional:**
  - `search`: pencarian nama produk.
  - `category_id`: filter ID kategori positif.
  - `status`: `LAYAK_JUAL`, `MENDEKATI_EXPIRED`, atau `EXPIRED`.

Response sukses (`200 OK`) berisi array produk pada `data`. Field yang dikembalikan: `id`, `name`, `category_id`, `category_name`, `description`, `stock`, `unit`, `production_date`, `expired_date`, `status`, `image_url`, `created_at`, dan `updated_at`.

### 4.2 Product Detail

- **Method:** `GET`
- **Endpoint:** `/api/v1/products/:id`
- **Akses:** `OWNER`, `EMPLOYEE`
- **Path Parameter:** `id` berupa ID produk positif.

Response sukses `200 OK` mengembalikan satu objek produk pada `data`. ID tidak valid menghasilkan `400`; produk tidak ditemukan menghasilkan `404`.

### 4.3 Create Product

- **Method:** `POST`
- **Endpoint:** `/api/v1/products`
- **Akses:** `OWNER`
- **Request Body:**

```json
{
  "name": "Susu UHT",
  "category_id": 1,
  "description": "Susu kemasan",
  "stock": 20,
  "unit": "pcs",
  "production_date": "2026-12-01",
  "expired_date": "2027-03-01"
}
```

Field wajib: `name`, `unit`, `production_date`, dan `expired_date`. Field `stock` default 0, `unit` default `pcs`; `category_id` dan `description` dapat dikosongkan. Stok harus bilangan bulat nol atau lebih dan tanggal kedaluwarsa harus setelah tanggal produksi.

Response sukses `201 Created` mengembalikan objek produk pada `data`.

### 4.4 Update Product

- **Method:** `PUT`
- **Endpoint:** `/api/v1/products/:id`
- **Akses:** `OWNER`
- **Path Parameter:** `id` berupa ID produk positif.
- **Request Body:** kirim satu atau lebih field yang ingin diubah dari `name`, `category_id`, `description`, `stock`, `unit`, `production_date`, dan `expired_date`.

Contoh:

```json
{
  "stock": 25,
  "expired_date": "2027-04-01"
}
```

Response sukses `200 OK` mengembalikan objek produk terbaru pada `data`. Tidak ada field yang dikirim menghasilkan `400`; produk tidak ditemukan menghasilkan `404`.

### 4.5 Delete Product

- **Method:** `DELETE`
- **Endpoint:** `/api/v1/products/:id`
- **Akses:** `OWNER`
- **Path Parameter:** `id` berupa ID produk positif.

Response sukses (`200 OK`):

```json
{
  "success": true,
  "message": "Produk berhasil dihapus"
}
```

## 5. Stock Transactions

Semua endpoint transaksi memerlukan access token. Role `OWNER` dan `EMPLOYEE` dapat melakukan pergerakan stok dan membaca riwayat transaksi.

### 5.1 Stock In

- **Method:** `POST`
- **Endpoint:** `/api/v1/transactions/stock-in`
- **Akses:** `OWNER`, `EMPLOYEE`
- **Request Body:**

```json
{
  "product_id": 1,
  "quantity": 10,
  "notes": "Penambahan stok"
}
```

`product_id` dan `quantity` harus bilangan bulat positif; `notes` opsional.

Response sukses (`201 Created`):

```json
{
  "success": true,
  "data": {
    "id": 101,
    "product_id": 1,
    "type": "IN",
    "quantity": 10,
    "description": "Penambahan stok",
    "created_at": "2026-12-25T10:00:00.000Z"
  }
}
```

### 5.2 Stock Out

- **Method:** `POST`
- **Endpoint:** `/api/v1/transactions/stock-out`
- **Akses:** `OWNER`, `EMPLOYEE`
- **Request Body:** sama dengan Stock In.

Response sukses `201 Created` mengembalikan catatan transaksi dengan `type: "OUT"`. Produk kedaluwarsa tidak dapat dikeluarkan dan jumlah stok tidak boleh melebihi stok tersedia. Kondisi tersebut menghasilkan `400 Bad Request`; produk tidak ditemukan menghasilkan `404 Not Found`.

Pembaruan stok dan penyimpanan riwayat dilakukan dalam satu transaksi PostgreSQL.

### 5.3 Transaction History

- **Method:** `GET`
- **Endpoint:** `/api/v1/transactions`
- **Akses:** `OWNER`, `EMPLOYEE`
- **Query opsional:**
  - `type`: `IN` atau `OUT`.
  - `product_id`: ID produk positif.

Response sukses (`200 OK`) berisi array riwayat pada `data`, dengan field `id`, `product_id`, `product_name`, `type`, `quantity`, `description`, `performed_by_name`, dan `created_at`. Hasil dibatasi maksimal 200 catatan terbaru.

## 6. Expired Monitor

- **Method:** `GET`
- **Endpoint:** `/api/v1/expired`
- **Akses:** `OWNER`, `EMPLOYEE`

Mengembalikan produk yang tanggal kedaluwarsanya sudah lewat atau berada dalam 30 hari ke depan. Response sukses (`200 OK`) berisi array pada `data` dengan field `id`, `name`, `stock`, `unit`, `expired_date`, `category_name`, dan `status`.

Status dihitung menggunakan zona waktu `Asia/Jakarta`:
- `EXPIRED`: tanggal kedaluwarsa hari ini atau sebelumnya.
- `MENDEKATI_EXPIRED`: tanggal kedaluwarsa sampai 30 hari ke depan.
- `LAYAK_JUAL`: tanggal kedaluwarsa lebih dari 30 hari ke depan.

## 7. Reports

Seluruh endpoint laporan memerlukan access token dengan role `OWNER`.

### 7.1 Dashboard Summary

- **Method:** `GET`
- **Endpoint:** `/api/v1/reports/dashboard`
- **Akses:** `OWNER`

Response sukses (`200 OK`):

```json
{
  "success": true,
  "message": "Laporan dashboard berhasil diambil",
  "data": {
    "totalProducts": 20,
    "totalStock": 150,
    "layakJual": 12,
    "mendekatiExpired": 5,
    "expired": 3
  }
}
```

### 7.2 Stock History Report

- **Method:** `GET`
- **Endpoint:** `/api/v1/reports/stock-history`
- **Akses:** `OWNER`
- **Query opsional:**
  - `page`: halaman mulai 1; default 1.
  - `limit`: jumlah data 1–100; default 10.
  - `type`: `IN` atau `OUT`.
  - `productId`: ID produk positif.
  - `from`, `to`: tanggal valid dengan format `YYYY-MM-DD`; `from` tidak boleh setelah `to`.

Response sukses (`200 OK`):

```json
{
  "success": true,
  "message": "Riwayat stok berhasil diambil",
  "data": {
    "items": [
      {
        "id": 101,
        "uuid": "00000000-0000-4000-8000-000000000001",
        "type": "IN",
        "quantity": 10,
        "description": "Penambahan stok",
        "createdAt": "2026-12-25T10:00:00.000Z",
        "product": {
          "id": 1,
          "name": "Susu UHT"
        },
        "createdBy": {
          "id": 12,
          "name": "Budi Santoso",
          "email": "budi@example.com"
        }
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 1,
      "totalPages": 1
    }
  }
}
```

Parameter pagination, tipe, ID produk, atau tanggal yang tidak valid menghasilkan `400 Bad Request`.

## 8. Monitoring (Endpoint Pengujian)

- **Method:** `POST`
- **Endpoint:** `/api/v1/monitoring/sentry-test`
- **Akses:** `OWNER`
- **Ketersediaan:** hanya aktif jika environment variable `SENTRY_TEST_ENDPOINT_ENABLED=true`.
- **Request Body:** tidak ada.

Jika aktif, response `202 Accepted` mengembalikan `success`, `message`, dan `eventId`. Jika tidak diaktifkan, endpoint mengembalikan `404 Not Found`. Nonaktifkan kembali flag setelah pengujian.

## Format Error Umum

Response error menggunakan bentuk berikut:

```json
{
  "success": false,
  "message": "Pesan kesalahan"
}
```

| HTTP Status | Arti |
|---|---|
| 400 | Request atau parameter tidak valid |
| 401 | Belum login atau token tidak valid |
| 403 | Role tidak memiliki izin atau origin CORS ditolak |
| 404 | Endpoint atau data tidak ditemukan |
| 409 | Data bertentangan, misalnya email sudah terdaftar |
| 500 | Kesalahan internal server |
| 503 | Database belum tersedia pada readiness check |

## Catatan Implementasi

- Endpoint di atas diturunkan dari route dan controller backend saat dokumentasi ini disusun.
- Base URL produksi belum dicantumkan karena URL API produksi belum dikonfirmasi pada konfigurasi repository.
- Nilai token dan data contoh pada dokumen ini hanya placeholder, bukan kredensial aktif.
