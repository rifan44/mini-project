# Personal Inventory API

REST API untuk aplikasi InventarisKu. Backend memakai Express, MySQL, JWT, bcrypt, dan Multer. Data kategori, barang, dan foto dibatasi berdasarkan pengguna yang terautentikasi.

## Persiapan

1. Aktifkan MySQL.
2. Impor `schema.sql` untuk membuat database baru `personal_inventory_db` dan tabelnya.
3. Pastikan `.env` memuat koneksi MySQL, `DB_NAME=personal_inventory_db`, dan `JWT_SECRET` acak minimal 32 karakter.
4. Jalankan `npm install`, lalu `npm run dev`.
5. Periksa `GET http://localhost:3000/health`.

## Endpoint

| Method | Path | Akses |
|---|---|---|
| GET | `/health` | Publik; cek koneksi MySQL |
| POST | `/api/auth/register` | Publik |
| POST | `/api/auth/login` | Publik; mengembalikan JWT |
| GET | `/api/auth/me` | Bearer JWT |
| POST | `/api/auth/logout` | Bearer JWT; client menghapus token |
| GET, POST | `/api/categories` | Bearer JWT |
| PUT, DELETE | `/api/categories/:id` | Bearer JWT; penghapusan ditolak bila masih dipakai barang |
| GET, POST | `/api/items` | Bearer JWT |
| GET, PUT, DELETE | `/api/items/:id` | Bearer JWT |
| POST | `/api/items/:itemId/photo` | Bearer JWT + multipart field `photo` |
| GET | `/api/items/:itemId/photo` | Bearer JWT; foto sebagai data URI atau `null` |
| DELETE | `/api/items/:itemId/photo` | Bearer JWT |

Query selalu menggunakan pemilik dari token. Foreign key gabungan memastikan kategori barang dimiliki pengguna yang sama. Foto JPEG/PNG dibatasi 5 MB, disimpan di `uploads/`, dan tidak disajikan sebagai route publik.

`Personal_Inventory.postman_collection.json` berisi contoh request API. Jangan menyimpan kredensial, token aktif, atau `.env` dalam koleksi yang dibagikan.
