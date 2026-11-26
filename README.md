# Card Wars API

REST API untuk mengelola koleksi kartu Card Wars, dibuat dengan Node.js, ExpressJS, dan MongoDB sebagai Final Project Study Club Backend Basic. Kartunya terinspirasi dari game Card Wars (Cartoon Network). Ini project belajar buatan sendiri, bukan produk resmi.

## Deskripsi Aplikasi

Aplikasi ini adalah backend untuk menyimpan dan mengelola kartu. Setiap kartu punya data seperti nama, tipe (creature atau spell), lahan, biaya mana, serangan, dan pertahanan. Lewat API ini client bisa menambah kartu baru, melihat daftar kartu (dengan filter, pencarian, pengurutan, dan paginasi), mengubah data kartu, menghapus kartu, dan melihat statistik koleksi.

Data disimpan di MongoDB. Waktu pertama dijalankan, database bisa diisi dengan 12 kartu awal lewat perintah seed.

## Teknologi dan Dependencies

| Teknologi | Kegunaan |
|---|---|
| Node.js (versi 18 ke atas) | runtime JavaScript |
| ExpressJS 4 | framework server, routing, dan middleware |
| MongoDB (Atlas) | database |
| Mongoose 8 | menghubungkan Express ke MongoDB, membuat model, dan validasi data |
| dotenv | membaca pengaturan rahasia dari file `.env` |
| NPM | mengelola package |
| Git dan GitHub | version control |
| Postman | menguji API |

Daftar dependency ada di `package.json`: `express`, `mongoose`, dan `dotenv`.

## Cara Instalasi dan Menjalankan

1. Clone repository dan masuk ke foldernya.

   ```bash
   git clone https://github.com/USERNAME/card-wars-api.git
   cd card-wars-api
   ```

2. Pasang dependency.

   ```bash
   npm install
   ```

3. Siapkan database di MongoDB Atlas.
   - Buat akun dan cluster gratis (M0) di [mongodb.com/atlas](https://www.mongodb.com/atlas).
   - Di menu **Database Access**, buat user database (catat username dan password).
   - Di menu **Network Access**, tambahkan IP address kamu (untuk belajar boleh pilih "Allow access from anywhere").
   - Di menu **Database**, klik **Connect**, pilih **Drivers**, lalu salin connection string-nya.

4. Buat file `.env` dari contoh yang sudah ada, lalu isi connection string tadi.

   ```bash
   cp .env.example .env
   ```

   ```env
   PORT=3000
   MONGODB_URI=mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/cardwars?retryWrites=true&w=majority
   ```

   Kalau password mengandung karakter khusus (misalnya `@`), tulis dalam bentuk URL-encoded. Nama database (`cardwars`) boleh diganti, nanti dibuatkan otomatis.

5. Isi database dengan 12 kartu awal. Langkah ini opsional, tetapi dianjurkan supaya langsung ada data. Perhatian: perintah ini menghapus semua kartu yang sudah ada.

   ```bash
   npm run seed
   ```

6. Jalankan server.

   ```bash
   npm start
   ```

   Untuk development bisa pakai `npm run dev` (server restart otomatis saat file berubah). Server berjalan di `http://localhost:3000`.

## Daftar Endpoint

Alamat dasarnya `http://localhost:3000`.

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/` | cek apakah server hidup |
| GET | `/api/cards` | ambil daftar kartu, mendukung query parameter |
| GET | `/api/cards/stats` | statistik koleksi (jumlah per tipe dan lahan, rata-rata biaya, creature terkuat) |
| GET | `/api/cards/:id` | ambil satu kartu berdasarkan id |
| POST | `/api/cards` | tambah kartu baru |
| PUT | `/api/cards/:id` | ganti seluruh data kartu (semua field wajib dikirim lagi) |
| PATCH | `/api/cards/:id` | ubah sebagian data kartu |
| DELETE | `/api/cards/:id` | hapus kartu |

### Query parameter untuk `GET /api/cards`

| Parameter | Contoh | Keterangan |
|---|---|---|
| `tipe` | `?tipe=spell` | `creature` atau `spell` |
| `lahan` | `?lahan=Corn Fields` | Corn Fields, Blue Plains, Useless Swamp, Nice Lands, atau Rainbow |
| `minBiaya`, `maxBiaya` | `?minBiaya=2&maxBiaya=4` | rentang biaya mana |
| `cari` | `?cari=ang` | cari berdasarkan bagian nama (huruf besar/kecil diabaikan) |
| `urut` | `?urut=biaya` | urutkan berdasarkan `nama`, `biaya`, `serangan`, `pertahanan`, `bintang`, atau `createdAt` (bawaan) |
| `arah` | `?arah=desc` | `asc` (bawaan) atau `desc` |
| `halaman` | `?halaman=2` | nomor halaman, mulai dari 1 |
| `batas` | `?batas=5` | jumlah kartu per halaman, 1 sampai 50 (bawaan 10) |

Parameter bisa digabung, misalnya `/api/cards?tipe=creature&minBiaya=2&urut=serangan&arah=desc`.

### Format data kartu

```json
{
  "nama": "Ghost Bull",
  "tipe": "creature",
  "lahan": "Nice Lands",
  "biaya": 5,
  "serangan": 20,
  "pertahanan": 28,
  "biayaFloop": 6,
  "efek": "damageLajur20Sembuh28",
  "deskripsi": "Deal 20 Damage to creature in opposing lane and heal this creature 28 points.",
  "bintang": 5,
  "gambar": "ghost_bull"
}
```

| Field | Wajib | Aturan |
|---|---|---|
| `nama` | ya | teks, maksimal 20 karakter, harus unik (huruf besar/kecil dianggap sama) |
| `tipe` | ya | `creature` atau `spell` |
| `lahan` | ya | salah satu dari lima lahan. Creature tidak boleh Rainbow. Spell otomatis dijadikan Rainbow |
| `biaya` | ya | bilangan bulat 0 sampai 6 |
| `serangan` | tidak | bilangan bulat 0 sampai 30 (bawaan 0, spell selalu 0) |
| `pertahanan` | tidak | bilangan bulat 0 sampai 40. Creature minimal 1, spell selalu 0 |
| `biayaFloop` | tidak | bilangan bulat 0 sampai 6 (bawaan 0, spell selalu 0) |
| `efek`, `deskripsi`, `gambar` | tidak | teks bebas |
| `bintang` | tidak | 1 sampai 5. Kalau tidak diisi, dihitung dari biaya |

Database menambahkan `_id`, `createdAt`, dan `updatedAt` secara otomatis.

### Contoh request dan response

`POST /api/cards`

```json
{
  "nama": "Bubblegum Guard",
  "tipe": "creature",
  "lahan": "Nice Lands",
  "biaya": 2,
  "serangan": 4,
  "pertahanan": 10,
  "biayaFloop": 1
}
```

Response `201 Created`:

```json
{
  "success": true,
  "message": "Kartu berhasil ditambahkan.",
  "data": {
    "_id": "6740f0c2a1b2c3d4e5f60718",
    "nama": "Bubblegum Guard",
    "tipe": "creature",
    "lahan": "Nice Lands",
    "biaya": 2,
    "serangan": 4,
    "pertahanan": 10,
    "biayaFloop": 1,
    "efek": "tanpa",
    "deskripsi": "",
    "bintang": 2,
    "gambar": "",
    "createdAt": "2026-11-17T08:00:00.000Z",
    "updatedAt": "2026-11-17T08:00:00.000Z"
  }
}
```

Contoh response error `400 Bad Request` (misalnya biaya 99):

```json
{
  "success": false,
  "message": "Data tidak valid.",
  "errors": ["biaya maksimal 6."]
}
```

### HTTP status code yang dipakai

| Kode | Arti di API ini |
|---|---|
| 200 | permintaan berhasil (ambil, ubah, hapus) |
| 201 | kartu berhasil dibuat |
| 400 | data atau query tidak valid, id bukan ObjectId, atau JSON rusak |
| 404 | kartu atau route tidak ditemukan |
| 409 | nama kartu sudah dipakai |
| 500 | error tak terduga di server |

## Pengujian dengan Postman

Semua endpoint diuji lewat Postman. Koleksinya ada di `postman/Card-Wars-API.postman_collection.json`: 28 request dan 60 assertion yang mencakup keempat operasi CRUD, path parameter, query parameter, dan error handling (400, 404, 409).

Cara memakainya:

1. Pastikan server sudah jalan (`npm start`), sebaiknya setelah `npm run seed`.
2. Di Postman pilih **Import**, lalu pilih file koleksi di atas.
3. Variabel `baseUrl` sudah diisi `http://localhost:3000`. Ubah kalau port-nya berbeda.
4. Klik kanan koleksi, pilih **Run collection**, lalu **Run**. Semua test akan terlihat hijau kalau API berjalan benar.

Request di dalam koleksi saling berhubungan: request "Tambah kartu creature" menyimpan id kartu yang baru dibuat, lalu id itu dipakai untuk request ambil, ubah, dan hapus. Jadi jalankan dari atas ke bawah. Di akhir koleksi, kartu uji dihapus lagi, sehingga data awal tidak berubah.

Hasil menjalankan koleksi di Postman (28 request, 60 test lulus, 0 gagal):

![Hasil pengujian Postman](docs/postman_run_result.png)

## Struktur Folder

```
server.js                      titik masuk: sambung database, lalu jalankan server
src/
  app.js                       pengaturan Express, middleware, dan routes
  config/db.js                 koneksi ke MongoDB
  models/Card.js               skema Mongoose dan aturan validasi kartu
  routes/cardRoutes.js         daftar endpoint /api/cards
  controllers/cardController.js  logika tiap endpoint (CRUD, filter, statistik)
  middlewares/errorHandler.js  penanganan route tak dikenal dan semua error
  utils/respon.js              bentuk response yang seragam
  data/kartuAwal.js            12 kartu awal
  seed/seed.js                 mengisi database dengan kartu awal
postman/                       koleksi Postman untuk pengujian
```

Pembagian tugasnya: `routes` hanya menghubungkan alamat ke fungsi, `controllers` berisi logika, `models` mengatur bentuk dan validasi data, dan `middlewares` menangani error di satu tempat. Setiap fungsi controller memakai `try...catch`, lalu error diteruskan ke `errorHandler` lewat `next(error)`.
