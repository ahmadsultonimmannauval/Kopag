# Client application

Folder ini menjadi entry point struktur client pada root repository sesuai konvensi Tugas 21.

- `mobile/` — struktur dasar untuk client mobile. Belum ada source aplikasi Android/iOS yang ditempatkan di sana.
- `Project 1/frontend/` — aplikasi frontend Angular yang saat ini aktif.
- `Project 1/client/` — konfigurasi contoh environment frontend yang sudah ada.

Jalankan aplikasi frontend Angular dari root repository:

```bash
cd "Project 1/frontend"
npm ci
npm start
```

Source frontend tidak diduplikasi agar tidak memutus konfigurasi dan deployment yang ada. Pemindahan aplikasi aktif harus dikoordinasikan dan disertai pembaruan CI/deployment.
