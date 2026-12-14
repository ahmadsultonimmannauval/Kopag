# Server application

Folder ini menjadi entry point struktur server pada root repository sesuai konvensi Tugas 21.

Source backend Express.js yang saat ini aktif dipertahankan di `Project 1/server/`.

Jalankan backend dari root repository:

```bash
cd "Project 1/server"
npm ci
cp .env.example .env
npm run dev
```

Isi `.env` dengan konfigurasi lokal. Jangan pernah commit file `.env` atau kredensial. Folder ini tidak menduplikasi source backend; pemindahan source harus dikoordinasikan dan diikuti penyesuaian CI/deployment.
