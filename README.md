# InventarisKu — Mini Project Mobile Programming

Aplikasi **Personal Inventory** untuk mencatat barang pribadi menurut kategori, jumlah, satuan, dan lokasi. Foto barang dapat diambil dari kamera/dipilih dari galeri, lalu diunggah privat. Pengguna dapat menjadwalkan pengingat lokal untuk memeriksa barang.

**Kelompok:** Kelas 5A, Program Studi Teknik Informatika  
**Anggota:** Rifan Maulan (2430511018), Gieo Sakti (2430511003), Asep Hikmat Miptahudin (2430511015), Firmansah Rahadi (2430511033), Muhammad Ihsanul Fikri (2430511027)

## Preview Android

Aplikasi telah dibuka di Android Emulator `Small_Phone`. Login demo berhasil dan beranda memuat 4 barang serta 3 kategori dari API Personal Inventory.

![Layar login InventarisKu](preview-login-android.png)

![Beranda InventarisKu](preview-home-android.png)

## Akun demo lokal

- Email: `demo@inventarisku.local`
- Kata sandi: `Planner123!`

Akun ini berada di database baru `personal_inventory_db`. Gunakan hanya untuk demonstrasi lokal.

## Struktur

- `frontend/` — React Native, Expo Router, Redux Toolkit, kamera/galeri, notifikasi lokal.
- `backend/` — Express, JWT, MySQL, CRUD, penyimpanan foto privat.
- `backend/schema.sql` — skema database Personal Inventory yang terpisah.
- `backend/Personal_Inventory.postman_collection.json` — contoh request API.
- `proposal-mini-project.md` — draf proposal tema.
- `PANDUAN_PRAKTIKUM_11.md` — penyesuaian Modul Praktikum 11 serta hasil preview.

## Menjalankan

1. Nyalakan MySQL melalui Laragon. Skema Personal Inventory sudah dibuat dengan `backend/schema.sql`; database lama tetap tersimpan dan tidak diubah.
2. Pastikan `backend/.env` memakai `DB_NAME=personal_inventory_db`, koneksi MySQL benar, dan `JWT_SECRET` minimal 32 karakter. Jangan bagikan file `.env`.
3. Jalankan API dari `backend/` dengan `npm run dev`.
4. Pastikan `frontend/.env` memakai `EXPO_PUBLIC_API_URL=http://10.0.2.2:3000` untuk Android Emulator.
5. Jalankan dari `frontend/` dengan `npm run android`.
6. Buat akun melalui **Daftar** atau gunakan akun demo lokal di atas.

Health check API tersedia di `http://localhost:3000/health`. Untuk ponsel fisik, ganti URL API ke alamat LAN komputer.

## Fungsi aplikasi

- Daftar, login, logout, dan pembatasan data per pemilik akun.
- CRUD kategori dan barang serta pencarian nama/kategori/lokasi.
- Detail jumlah, satuan, deskripsi, lokasi, tanggal perolehan, dan kedaluwarsa.
- Kamera/galeri, preview, serta upload JPEG/PNG sampai 5 MB.
- Notifikasi lokal untuk waktu pemeriksaan yang dipilih pengguna.

Foto berada di `backend/uploads/`, tidak disajikan sebagai folder publik, dan hanya dapat dibaca melalui endpoint dengan JWT serta pemeriksaan kepemilikan. Izin notifikasi dikelola oleh Android; jadwal lokal berada pada perangkat.

Lihat `backend/README.md` untuk endpoint dan `PANDUAN_PRAKTIKUM_11.md` untuk alur serta catatan uji.
