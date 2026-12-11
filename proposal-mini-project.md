# PROPOSAL MINI PROJECT MOBILE PROGRAMMING

## InventarisKu — aplikasi Personal Inventory

**Universitas Muhammadiyah Sukabumi**  
**Fakultas Sains dan Teknologi — Program Studi Teknik Informatika**

| Identitas | Keterangan |
|---|---|
| Anggota 1 | Rifan Maulan — 2430511018 |
| Anggota 2 | Gieo Sakti — 2430511003 |
| Anggota 3 | Asep Hikmat Miptahudin — 2430511015 |
| Anggota 4 | Firmansah Rahadi — 2430511033 |
| Anggota 5 | Muhammad Ihsanul Fikri — 2430511027 |
| Kelas | 5A |
| Program studi | Teknik Informatika |
| Mata kuliah | Mobile Programming |
| Dosen pengampu | [Isi nama dosen] |
| Tahun akademik | [Isi tahun akademik] |

**Status:** draf usulan tema Personal Inventory. Minta persetujuan Pak Joko untuk judul dan fitur sebelum pengumpulan proposal. Latar belakang perlu dilengkapi dengan pengamatan atau wawancara calon pengguna kelompok.

## Ringkasan

InventarisKu membantu pengguna mencatat barang pribadi dalam satu akun. Setiap catatan memuat nama barang, kategori, jumlah, satuan, lokasi penyimpanan, keterangan, tanggal perolehan, dan tanggal kedaluwarsa bila relevan. Foto barang dapat diambil melalui kamera atau dipilih dari galeri, lalu disimpan pada server. Pengguna juga dapat menjadwalkan pengingat lokal untuk memeriksa barang atau mendekati tanggal kedaluwarsa.

Aplikasi dirancang menggunakan React Native, Expo, Expo Router, Redux Toolkit, Express.js, MySQL, dan JWT. Tiga entitas utama adalah pengguna, kategori, dan barang. Fitur perangkat yang dipilih adalah multimedia (kamera/galeri, pratinjau, dan upload foto) serta notifikasi lokal. Data inventaris dan foto dibatasi pada pemilik akun.

# BAB I. PENDAHULUAN

## 1.1 Latar belakang

Barang yang dimiliki seseorang dapat tersimpan di beberapa tempat, sedangkan informasi seperti jumlah, lokasi penyimpanan, kondisi, dan masa berlaku sering dicatat secara terpisah atau hanya diingat. Ketika pengguna perlu mencari barang, memeriksa stok, atau mengingat tanggal kedaluwarsa, catatan yang tidak terpusat dapat menyulitkan pemeriksaan kembali.

> Bagian ini adalah rumusan masalah awal, bukan hasil penelitian. Sebelum proposal diserahkan, kelompok perlu mengamati atau mewawancarai calon pengguna dan menambahkan contoh kebutuhan yang benar-benar mereka alami.

InventarisKu mengusulkan pencatatan barang melalui aplikasi mobile. Pengguna dapat mengelompokkan barang berdasarkan kategori, menyimpan jumlah dan lokasinya, melampirkan foto, serta memasang pengingat lokal untuk barang tertentu. Aplikasi tidak menggantikan sistem inventaris perusahaan atau pencatatan keuangan.

## 1.2 Rumusan masalah

1. Bagaimana merancang aplikasi mobile untuk mencatat barang pribadi berdasarkan kategori, jumlah, dan lokasi?
2. Bagaimana melindungi catatan dan foto agar hanya dapat diakses oleh pemilik akun?
3. Bagaimana mengintegrasikan foto barang dan pengingat lokal pada alur inventaris?

## 1.3 Tujuan

1. Merancang antarmuka dan basis data Personal Inventory berdasarkan kebutuhan calon pengguna.
2. Mengimplementasikan autentikasi dan CRUD kategori serta barang dengan pemeriksaan kepemilikan pada backend.
3. Mengintegrasikan kamera/galeri, upload foto privat, dan notifikasi pengingat lokal.
4. Menguji fungsi aplikasi dan REST API menggunakan skenario yang dapat dibuktikan.

## 1.4 Manfaat

- **Bagi pengguna:** dapat melihat nama, jumlah, kategori, dan lokasi barang dari satu aplikasi.
- **Bagi pengguna:** dapat meninjau foto dan memasang pengingat untuk pemeriksaan barang atau kedaluwarsa.
- **Bagi kelompok:** menjadi penerapan React Native, Redux Toolkit, Express.js, MySQL, JWT, fitur perangkat, dan pengujian perangkat lunak.

## 1.5 Batasan masalah

1. Aplikasi ditujukan untuk inventaris barang pribadi, bukan stok perusahaan, transaksi penjualan, atau pembukuan keuangan.
2. Data barang dimasukkan sendiri oleh pengguna; aplikasi tidak membaca barcode atau marketplace.
3. Fungsi inti mencakup registrasi, login, logout, CRUD kategori, CRUD barang, foto barang, dan pengingat lokal.
4. Setiap barang memiliki satu kategori. Data pengguna dan foto privat serta diperiksa berdasarkan JWT.
5. Foto yang didukung adalah JPEG dan PNG dengan ukuran maksimum 5 MB per file.
6. Notifikasi dijadwalkan di perangkat. Notifikasi tidak disinkronkan ke perangkat lain dan dapat dipengaruhi izin sistem operasi.
7. Platform uji utama adalah Android emulator atau perangkat Android; pengujian web hanya untuk antarmuka yang mendukungnya.
8. Teknologi yang direncanakan: React Native, Expo, Expo Router, Redux Toolkit, Express.js, MySQL, dan JWT.

# BAB II. ANALISIS KEBUTUHAN

## 2.1 Pengguna dan aktivitas

Pengguna utama adalah seseorang yang ingin mencatat barang pribadi. Pengguna membuat akun, mengelompokkan barang ke kategori, lalu mengisi jumlah, satuan, lokasi penyimpanan, dan informasi tanggal bila diperlukan. Pengguna dapat melihat detail, memperbarui atau menghapus barang, melampirkan foto, dan memasang pengingat lokal.

## 2.2 Kebutuhan fungsional

| Kode | Kebutuhan |
|---|---|
| F01 | Pengguna dapat mendaftar, login, melihat profil, dan logout. |
| F02 | Pengguna dapat melihat, membuat, mengubah, dan menghapus kategori miliknya. |
| F03 | Pengguna dapat melihat daftar inventaris serta mencari barang berdasarkan nama, kategori, atau lokasi. |
| F04 | Pengguna dapat membuat barang dengan nama, kategori, jumlah, satuan, dan informasi opsional. |
| F05 | Pengguna dapat melihat detail, mengubah, dan menghapus barang miliknya. |
| F06 | Pengguna dapat mengambil foto dengan kamera atau memilihnya dari galeri. |
| F07 | Pengguna dapat melihat pratinjau, mengunggah, mengganti, dan menghapus foto barang. |
| F08 | Pengguna dapat membuat atau membatalkan pengingat lokal untuk memeriksa suatu barang. |
| F09 | Aplikasi memvalidasi input dan menampilkan keadaan memuat, kosong, sukses, atau gagal. |
| F10 | Backend memeriksa kepemilikan kategori, barang, dan foto sebelum operasi privat. |

## 2.3 Kebutuhan nonfungsional

| Kode | Kebutuhan |
|---|---|
| NF01 | Kata sandi disimpan sebagai hash dan tidak dikembalikan oleh API. |
| NF02 | Endpoint privat memerlukan JWT dan membatasi data berdasarkan pemilik. |
| NF03 | Validasi input dilakukan pada frontend dan backend; kegagalan ditampilkan dengan pesan yang jelas. |
| NF04 | File foto dibatasi jenis dan ukuran, diberi nama acak, dan tidak disajikan sebagai folder publik. |
| NF05 | Token disimpan menggunakan mekanisme penyimpanan aman pada platform yang mendukungnya. |
| NF06 | Secret backend disimpan pada environment variables dan tidak dimasukkan ke repository. |

# BAB III. USULAN DESAIN

## 3.1 Nama dan deskripsi

**Nama aplikasi:** InventarisKu  
**Tema:** Personal Inventory  
**Deskripsi:** aplikasi Android untuk mencatat barang pribadi berdasarkan kategori, jumlah, dan lokasi; pengguna dapat menyimpan foto serta membuat pengingat lokal.

## 3.2 Prioritas fitur

| Prioritas | Fitur |
|---|---|
| Wajib | Registrasi, login, logout, profil, JWT, validasi, dan pemeriksaan kepemilikan data. |
| Wajib | CRUD barang dan kategori dengan minimal tiga tabel relasional. |
| Wajib — kelompok fitur perangkat 1 | Multimedia: kamera/galeri, pratinjau, dan upload foto barang. |
| Wajib — kelompok fitur perangkat 2 | Notifikasi lokal untuk mengingatkan pemeriksaan barang atau tanggal kedaluwarsa. |
| Penting | Pencarian barang menurut nama, kategori, atau lokasi; informasi jumlah dan satuan. |
| Tambahan jika waktu cukup | Ringkasan jumlah kategori, ekspor data, atau pengingat berulang. |

## 3.3 Rancangan enam halaman

Rancangan berikut memenuhi enam halaman inti. Tata letak visual dapat disesuaikan di Figma atau melalui sketsa kelompok.

### Halaman 1 — Login

~~~text
+----------------------------------+
| InventarisKu                    |
| Masuk untuk melihat barang Anda |
| Email       [_________________]  |
| Kata sandi  [_________________]  |
|             [ Masuk ]            |
| Belum punya akun? Daftar         |
+----------------------------------+
~~~

### Halaman 2 — Register

~~~text
+----------------------------------+
| Buat akun                        |
| Nama        [_________________]  |
| Email       [_________________]  |
| Kata sandi  [_________________]  |
|           [ Daftar ]             |
+----------------------------------+
~~~

### Halaman 3 — Home / daftar inventaris

~~~text
+----------------------------------+
| Halo, [Nama]             [Keluar]|
| Inventaris saya                  |
| [Jumlah barang]   [Kategori]     |
| [Tambah kategori____________]    |
| [Cari barang________________]    |
| [ + Tambah barang ]              |
| Nama barang        [Jumlah/unit] |
| Kategori · Lokasi                |
+----------------------------------+
~~~

### Halaman 4 — Tambah barang

~~~text
+----------------------------------+
| Tambah barang                    |
| Nama barang   [_______________]  |
| Kategori      [Pilih kategori]   |
| Jumlah        [___] Satuan [___] |
| Lokasi        [_______________]  |
| Catatan       [_______________]  |
| Diperoleh     [YYYY-MM-DD]       |
| Kedaluwarsa   [YYYY-MM-DD]       |
| Pengingat     [tanggal + waktu]  |
| [ Simpan barang ] [ Batal ]      |
+----------------------------------+
~~~

### Halaman 5 — Detail barang

~~~text
+----------------------------------+
| [Kembali]      [Edit] [Hapus]    |
| Nama barang                      |
| Kategori · Jumlah · Lokasi       |
| Tanggal dan deskripsi            |
| Foto barang                      |
| [Galeri] [Ambil foto] [Upload]   |
+----------------------------------+
~~~

### Halaman 6 — Edit barang

~~~text
+----------------------------------+
| Edit barang                      |
| Form barang terisi data lama     |
| [ Simpan perubahan ] [ Batal ]   |
+----------------------------------+
~~~

**Alur navigasi:** Login/Register → Home → Tambah barang atau Detail → Edit. Dari Detail, pengguna juga mengelola foto atau menghapus barang setelah konfirmasi.

## 3.4 Use Case Diagram

~~~mermaid
flowchart LR
  U[Pengguna]
  U --> A((Daftar / login / logout))
  U --> B((Kelola kategori))
  U --> C((Cari dan kelola barang))
  U --> D((Ambil/pilih dan unggah foto))
  U --> E((Jadwalkan pengingat lokal))
~~~

## 3.5 ERD awal

~~~mermaid
erDiagram
  USERS ||--o{ CATEGORIES : memiliki
  USERS ||--o{ ITEMS : memiliki
  CATEGORIES ||--o{ ITEMS : mengelompokkan
  USERS {
    int id PK
    varchar name
    varchar email UK
    varchar password_hash
  }
  CATEGORIES {
    int id PK
    int user_id FK
    varchar name
  }
  ITEMS {
    int id PK
    int user_id FK
    int category_id FK
    varchar name
    decimal quantity
    varchar unit
    varchar storage_location
    date acquired_at
    date expires_at
    datetime reminder_at
    varchar photo_name
  }
~~~

Kategori dan barang menyimpan `user_id`. Foreign key gabungan pada tabel `items` memastikan kategori yang dipilih dimiliki oleh pengguna yang sama. Pengingat disimpan sebagai waktu barang; jadwal notifikasi sebenarnya berada pada perangkat.

## 3.6 Arsitektur

~~~mermaid
flowchart LR
  M[React Native + Expo Router + Redux Toolkit]
  M -->|JSON + JWT| API[Express REST API]
  API --> DB[(MySQL: users, categories, items)]
  M -->|kamera/galeri| PICKER[Expo Image Picker]
  PICKER -->|multipart/form-data| API
  API --> FILES[(Penyimpanan foto privat)]
  M -->|jadwal perangkat| NOTIF[Notifikasi lokal Expo]
~~~

## 3.7 Rancangan API

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/api/auth/register` | Mendaftarkan akun. |
| POST | `/api/auth/login` | Login dan memperoleh JWT. |
| GET | `/api/auth/me` | Mengambil profil akun yang sedang login. |
| POST | `/api/auth/logout` | Mencatat logout; token lokal dihapus di aplikasi. |
| GET, POST | `/api/categories` | Melihat atau membuat kategori milik pengguna. |
| PUT, DELETE | `/api/categories/:id` | Mengubah atau menghapus kategori milik pengguna. |
| GET, POST | `/api/items` | Melihat atau menambah barang milik pengguna. |
| GET, PUT, DELETE | `/api/items/:id` | Mengambil, mengubah, atau menghapus barang milik pengguna. |
| POST, GET, DELETE | `/api/items/:id/photo` | Mengelola foto barang secara privat. |

## 3.8 Keamanan dan validasi

- Password di-hash sebelum disimpan.
- Query kategori, barang, dan foto dibatasi memakai ID pengguna dari JWT.
- Server memeriksa kategori barang, jumlah nonnegatif, panjang teks, tanggal, serta format JPEG/PNG.
- Upload dibatasi 5 MB dan nama file dibuat acak. Foto hanya dikirim lewat endpoint terautentikasi.
- Pengingat yang waktunya sudah lewat tidak dijadwalkan kembali oleh aplikasi.

## 3.9 Rencana pengujian

1. Register/login valid, login gagal, profil, logout, dan request tanpa token.
2. CRUD kategori dan barang; validasi jumlah, tanggal, dan kategori milik akun lain.
3. Pemilihan kamera/galeri, preview lokal, upload JPEG/PNG, penggantian, dan penghapusan foto.
4. Penolakan file bukan gambar atau lebih dari 5 MB.
5. Dua akun tidak dapat membaca atau mengubah kategori, barang, dan foto satu sama lain.
6. Pengingat lokal dengan izin diberikan, izin ditolak, dan pembatalan pengingat.
7. Black Box Testing dicatat dengan hasil aktual, bukan hanya hasil yang diharapkan.

## 3.10 Rencana pengerjaan

| Pertemuan | Target |
|---|---|
| 11 | Proposal, analisis kebutuhan, dan usulan desain. |
| 12 | ERD final, schema, REST API, CRUD, JWT, dan pengujian Postman. |
| 13 | Implementasi halaman React Native dan integrasi API. |
| 14 | Fitur kamera/galeri, upload foto, pengingat lokal, dan pengujian. |
| 15 | Perbaikan, dokumentasi, demo awal, dan finalisasi. |
| 16 | Presentasi dan demonstrasi UAS. |

## 3.11 Pemetaan dengan Praktikum 11

Implementasi kamera dan image picker mengikuti alur Modul Praktikum 11: preview lokal, upload multipart, validasi file, penyimpanan foto privat, dan pemeriksaan kepemilikan. Aplikasi menerapkan alur tersebut pada foto barang. Pengingat lokal menjadi fitur perangkat kedua sesuai standar minimum pedoman mini project.

## Referensi dan catatan

1. Program Studi Teknik Informatika, Universitas Muhammadiyah Sukabumi. *Pedoman Tugas Mini Project Mata Kuliah Mobile Programming, Pertemuan 11–16*.
2. *Modul Praktikum 11 — Camera, Image Picker, dan File Upload pada React Native*.
3. [Expo ImagePicker — SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/imagepicker/).
4. [Expo Notifications — SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/notifications/).
5. [Expo Router — Protected Routes](https://docs.expo.dev/router/advanced/protected/).
