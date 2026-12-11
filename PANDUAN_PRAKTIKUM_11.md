# Panduan Praktikum 11 — Personal Inventory

**Mata kuliah:** Mobile Programming  
**Kelas:** 5A — Teknik Informatika  
**Studi kasus:** InventarisKu (Personal Inventory)  
**Acuan teknis:** Modul Praktikum 11 — Camera, Image Picker, dan File Upload pada React Native

Dokumen ini memetakan latihan Multimedia Diary App pada modul ke aplikasi pencatatan barang pribadi. Instruksi di modul menjadi acuan pengerjaan praktikum; aturan judul, jumlah fitur, dan struktur proyek tetap mengikuti pedoman mini project dari dosen.

## 1. Tujuan

1. Mengambil foto barang melalui kamera atau memilihnya dari galeri.
2. Menampilkan preview sebelum upload.
3. Mengirim foto sebagai `multipart/form-data` dan menyimpannya di backend.
4. Menghubungkan foto dengan barang di MySQL dan membatasi akses dengan JWT serta kepemilikan akun.
5. Menggunakan notifikasi lokal untuk pengingat barang sebagai fitur perangkat kedua.

## 2. Pemetaan studi kasus

| Modul Praktikum 11 | Personal Inventory |
|---|---|
| Multimedia Diary App | InventarisKu |
| Diary / catatan | Barang pribadi |
| Kategori diary (bila digunakan) | Kategori barang |
| Foto diary | Foto barang |
| Detail diary | Detail barang |
| Pengguna dan token | Pengguna dan token JWT |
| Upload foto | Upload foto barang privat |

Preview yang dipilih dari perangkat belum tersimpan di server. Foto tersimpan setelah upload berhasil, server memperbarui `photo_name`, dan detail barang membaca ulang foto dari endpoint privat.

## 3. Struktur data

- `users`: akun dan hash kata sandi.
- `categories`: nama kategori yang dimiliki pengguna.
- `items`: barang, kategori, jumlah, satuan, lokasi, tanggal, pengingat, dan nama file foto.

Setiap entitas kategori/barang terikat ke `user_id`. Foreign key gabungan pada barang memastikan kategori yang dipilih dimiliki oleh akun yang sama. File foto berada di `backend/uploads/` dan tidak dipublikasikan sebagai static directory.

## 4. Persiapan dan menjalankan

1. Aktifkan MySQL melalui Laragon.
2. Impor `backend/schema.sql`. File ini membuat `personal_inventory_db` dan tabel `users`, `categories`, serta `items`; tidak menghapus database lain.
3. Periksa konfigurasi `backend/.env`: host, port, user, password MySQL, nama database, dan JWT secret minimal 32 karakter.
4. Jalankan API dari folder `backend` dengan `npm run dev`; periksa `http://localhost:3000/health`.
5. Pastikan `frontend/.env` menggunakan `EXPO_PUBLIC_API_URL=http://10.0.2.2:3000` untuk emulator Android.
6. Jalankan Expo dari folder `frontend` memakai `npm run android` dan buka aplikasi pada Android Emulator.
7. Daftar atau login. Buat kategori lalu tambahkan barang.

Jangan kirim `.env`, JWT, kata sandi database, atau foto pribadi ke repository/laporan.

## 5. Langkah praktikum

| Langkah | Pengerjaan Personal Inventory |
|---|---|
| 1 | Buat database baru dan tabel akun, kategori, serta barang. |
| 2 | Siapkan API Express, koneksi MySQL, penanganan error, dan health check. |
| 3 | Terapkan register/login, hash kata sandi, JWT, dan middleware autentikasi. |
| 4 | Buat endpoint CRUD kategori dan barang dengan filter pemilik akun. |
| 5 | Buat route foto barang: upload, baca, dan hapus dengan validasi file. |
| 6 | Konfigurasikan Expo Image Picker dan izin kamera/galeri. |
| 7 | Tampilkan preview lokal sebelum upload. |
| 8 | Kirim gambar menggunakan field multipart `photo`; hubungkan nama file ke barang. |
| 9 | Implementasikan daftar, pencarian, detail, tambah, edit, dan hapus barang. |
| 10 | Jadwalkan notifikasi lokal dari tanggal pengingat barang dan tangani izin notifikasi. |
| 11 | Jalankan alur aplikasi pada emulator dan catat bukti serta hasil pengamatan aktual. |

## 6. Endpoint yang digunakan

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/health` | Memeriksa API dan koneksi database |
| POST | `/api/auth/register` | Mendaftarkan akun |
| POST | `/api/auth/login` | Login dan memperoleh JWT |
| GET | `/api/auth/me` | Membaca profil pemilik token |
| GET, POST | `/api/categories` | Daftar dan tambah kategori |
| PUT, DELETE | `/api/categories/:id` | Ubah/hapus kategori |
| GET, POST | `/api/items` | Daftar dan tambah barang |
| GET, PUT, DELETE | `/api/items/:id` | Detail, ubah, dan hapus barang |
| POST | `/api/items/:id/photo` | Upload foto dengan multipart field `photo` |
| GET, DELETE | `/api/items/:id/photo` | Baca atau hapus foto privat |

Semua route API selain autentikasi publik dan health check memerlukan `Authorization: Bearer <JWT>`. Foto menerima JPEG/PNG maksimal 5 MB.

## 7. Skenario pemeriksaan praktikum

Catat hasil hanya setelah menjalankan skenario di mesin/emulator kelompok. Kolom hasil di bawah disiapkan untuk observasi aktual.

| No. | Skenario | Hasil yang diharapkan | Hasil aktual |
|---:|---|---|---|
| 1 | Registrasi dengan data valid | Akun dibuat tanpa menyimpan password asli | Akun demo dibuat pada database baru |
| 2 | Login dengan akun terdaftar | Token JWT dikembalikan | Berhasil pada Android Emulator Small_Phone |
| 3 | Buat kategori lalu barang | Barang terkait dengan kategori milik pengguna | Beranda menampilkan 3 kategori dan 4 barang demo |
| 4 | Cari barang berdasarkan nama/lokasi | Hanya hasil yang cocok ditampilkan | Belum dicatat |
| 5 | Pilih foto dari galeri | Preview muncul sebelum upload | Belum dicatat |
| 6 | Ambil foto dari kamera | Preview muncul setelah izin diberikan | Belum dicatat |
| 7 | Upload JPEG/PNG valid | File tersimpan dan tampil di detail | Belum dicatat |
| 8 | Upload tanpa token / tipe bukan gambar / melebihi batas | Permintaan ditolak dengan status sesuai kesalahan | Belum dicatat |
| 9 | Akun lain meminta barang atau foto pemilik | Data pemilik tidak terbuka | Belum dicatat |
| 10 | Atur pengingat masa mendatang | Izin diminta dan notifikasi lokal dijadwalkan | Belum dicatat |
| 11 | Edit dan hapus barang/foto | Perubahan tersimpan dan file terkait dibersihkan | Belum dicatat |
| 12 | Logout | Token aplikasi dan pengingat milik sesi dibersihkan | Belum dicatat |

## 8. Catatan eksekusi preview

Pada 9 Desember 2026, MySQL lokal dan API personal inventory dijalankan. Health check API merespons `ok`. Expo Go dibuka pada Android Emulator `Small_Phone`; login akun demo dan pemuatan daftar barang/kategori berhasil. Screenshot terbaru tersimpan sebagai `preview-login-android.png` dan `preview-home-android.png`. Upload kamera/galeri, operasi edit/hapus melalui antarmuka, serta notifikasi lokal belum dicatat sebagai berhasil dan perlu diperiksa saat sesi praktikum.

## 9. Batasan dan bukti

- Foto satu file per barang; JPEG/PNG maksimal 5 MB.
- Pengingat dijadwalkan lokal di perangkat ini. Jika aplikasi dipasang ulang atau izin ditolak, pengingat mungkin perlu dibuat kembali.
- Catat versi Android/emulator, hasil aktual setiap skenario, serta kendala yang benar-benar terlihat.
- Lampirkan screenshot login, daftar inventaris, detail barang, preview/upload foto, dan pengingat setelah alur tersebut berhasil dijalankan.
- Postman collection: `backend/Personal_Inventory.postman_collection.json`.

## 10. Referensi

1. *Modul Praktikum 11 — Camera, Image Picker, dan File Upload pada React Native, Studi Kasus Multimedia Diary App*, dokumen praktikum yang diberikan.
2. *Pedoman Tugas Mini Project Mata Kuliah Mobile Programming, Pertemuan 11–16*, dokumen pedoman yang diberikan.
