import mongoose from "mongoose";
import Card, { DAFTAR_TIPE, DAFTAR_LAHAN } from "../models/Card.js";
import { kirimSukses, buatError } from "../utils/respon.js";

// FIELD YANG BOLEH DIISI DARI BODY REQUEST. FIELD LAIN (MISALNYA _ID) DIABAIKAN SUPAYA AMAN
const FIELD_KARTU = ["nama", "tipe", "lahan", "biaya", "serangan", "pertahanan", "biayaFloop", "efek", "deskripsi", "bintang", "gambar"];

// NILAI AWAL UNTUK FIELD OPSIONAL KETIKA KARTU DIGANTI TOTAL LEWAT PUT
const NILAI_AWAL = { serangan: 0, pertahanan: 0, biayaFloop: 0, efek: "tanpa", deskripsi: "", gambar: "" };

// FIELD YANG BOLEH DIPAKAI UNTUK MENGURUTKAN HASIL (?URUT=BIAYA)
const FIELD_URUT = ["nama", "biaya", "serangan", "pertahanan", "bintang", "createdAt"];

// ---------- FUNGSI BANTU ----------

// MEMASTIKAN ID DI ALAMAT URL ADALAH OBJECTID MONGODB YANG VALID
const pastikanIdValid = (id) => {
  if (!mongoose.isValidObjectId(id)) throw buatError(400, `ID '${id}' tidak valid.`);
};

// MENGAMBIL HANYA FIELD YANG DIIZINKAN DARI BODY
const ambilField = (body = {}) =>
  Object.fromEntries(FIELD_KARTU.filter((field) => body[field] !== undefined).map((field) => [field, body[field]]));

// MENGUBAH QUERY STRING MENJADI ANGKA. KALAU BUKAN ANGKA, KIRIM ERROR 400
const keAngka = (nilai, namaParam) => {
  const angka = Number(nilai);
  if (nilai === "" || Number.isNaN(angka)) throw buatError(400, `Query '${namaParam}' harus berupa angka.`);
  return angka;
};

// MEMBUAT OBJECT FILTER MONGODB DARI QUERY PARAMETER
const bangunFilter = ({ tipe, lahan, minBiaya, maxBiaya, cari }) => {
  const filter = {};

  if (tipe !== undefined) {
    if (!DAFTAR_TIPE.includes(tipe)) throw buatError(400, `Query 'tipe' harus salah satu dari: ${DAFTAR_TIPE.join(", ")}.`);
    filter.tipe = tipe;
  }

  if (lahan !== undefined) {
    if (!DAFTAR_LAHAN.includes(lahan)) throw buatError(400, `Query 'lahan' harus salah satu dari: ${DAFTAR_LAHAN.join(", ")}.`);
    filter.lahan = lahan;
  }

  // RENTANG BIAYA: MINBIAYA <= BIAYA <= MAXBIAYA
  if (minBiaya !== undefined || maxBiaya !== undefined) {
    filter.biaya = {};
    if (minBiaya !== undefined) filter.biaya.$gte = keAngka(minBiaya, "minBiaya");
    if (maxBiaya !== undefined) filter.biaya.$lte = keAngka(maxBiaya, "maxBiaya");
  }

  // PENCARIAN NAMA (BAGIAN NAMA SAJA CUKUP, HURUF BESAR/KECIL DIABAIKAN). KARAKTER KHUSUS REGEX DI-ESCAPE
  if (cari !== undefined) {
    filter.nama = { $regex: String(cari).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  }

  return filter;
};

// ---------- READ ----------

// GET /api/cards  (QUERY: tipe, lahan, minBiaya, maxBiaya, cari, urut, arah, halaman, batas)
export const ambilSemuaKartu = async (req, res, next) => {
  try {
    const { urut = "createdAt", arah = "asc", halaman = "1", batas = "10" } = req.query;

    // PARAMETER YANG DIKIRIM LEBIH DARI SEKALI (?TIPE=A&TIPE=B) ATAU BERUPA OBJECT DITOLAK
    const semuaString = Object.values(req.query).every((nilai) => typeof nilai === "string");
    if (!semuaString) throw buatError(400, "Setiap query parameter hanya boleh diisi satu nilai teks.");

    if (!FIELD_URUT.includes(urut)) throw buatError(400, `Query 'urut' harus salah satu dari: ${FIELD_URUT.join(", ")}.`);
    if (arah !== "asc" && arah !== "desc") throw buatError(400, "Query 'arah' harus asc atau desc.");

    const nomorHalaman = keAngka(halaman, "halaman");
    const jumlahPerHalaman = keAngka(batas, "batas");
    if (!Number.isInteger(nomorHalaman) || nomorHalaman < 1) throw buatError(400, "Query 'halaman' minimal 1.");
    if (!Number.isInteger(jumlahPerHalaman) || jumlahPerHalaman < 1 || jumlahPerHalaman > 50) {
      throw buatError(400, "Query 'batas' harus antara 1 sampai 50.");
    }

    const filter = bangunFilter(req.query);

    // KARTU DENGAN NILAI URUT SAMA DIURUTKAN LAGI DENGAN NAMA SUPAYA HASILNYA STABIL
    const [kartu, total] = await Promise.all([
      Card.find(filter)
        .sort({ [urut]: arah === "desc" ? -1 : 1, nama: 1 })
        .skip((nomorHalaman - 1) * jumlahPerHalaman)
        .limit(jumlahPerHalaman),
      Card.countDocuments(filter),
    ]);

    kirimSukses(res, 200, "Daftar kartu berhasil diambil.", kartu, {
      total,
      halaman: nomorHalaman,
      batas: jumlahPerHalaman,
      totalHalaman: Math.ceil(total / jumlahPerHalaman),
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/cards/:id
export const ambilKartuById = async (req, res, next) => {
  try {
    pastikanIdValid(req.params.id);

    const kartu = await Card.findById(req.params.id);
    if (!kartu) throw buatError(404, "Kartu tidak ditemukan.");

    kirimSukses(res, 200, "Kartu berhasil diambil.", kartu);
  } catch (error) {
    next(error);
  }
};

// GET /api/cards/stats  (RINGKASAN KOLEKSI MEMAKAI AGGREGATION MONGODB)
export const ambilStatistik = async (req, res, next) => {
  try {
    const [perLahan, perTipe, totalKartu, ringkasan, creatureTerkuat] = await Promise.all([
      Card.aggregate([{ $group: { _id: "$lahan", jumlah: { $sum: 1 } } }, { $sort: { jumlah: -1, _id: 1 } }]),
      Card.aggregate([{ $group: { _id: "$tipe", jumlah: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
      Card.countDocuments(),
      Card.aggregate([{ $group: { _id: null, totalBiaya: { $sum: "$biaya" } } }]),
      // CREATURE DENGAN SERANGAN TERTINGGI (KALAU SERI, DIAMBIL YANG NAMANYA LEBIH DULU SECARA ABJAD)
      Card.findOne({ tipe: "creature" }).sort({ serangan: -1, nama: 1 }),
    ]);

    // ARRAY HASIL AGGREGATE DIUBAH MENJADI OBJECT, MISALNYA { CREATURE: 8, SPELL: 4 }
    const keObject = (daftar) => Object.fromEntries(daftar.map(({ _id, jumlah }) => [_id, jumlah]));
    const { totalBiaya = 0 } = ringkasan[0] ?? {};

    kirimSukses(res, 200, "Statistik koleksi berhasil dihitung.", {
      totalKartu,
      // RATA-RATA BIAYA = TOTAL BIAYA DIBAGI JUMLAH KARTU (0 KALAU KOLEKSI KOSONG)
      rataBiaya: totalKartu > 0 ? Number((totalBiaya / totalKartu).toFixed(2)) : 0,
      perTipe: keObject(perTipe),
      perLahan: keObject(perLahan),
      creatureTerkuat,
    });
  } catch (error) {
    next(error);
  }
};

// ---------- CREATE ----------

// POST /api/cards
export const buatKartu = async (req, res, next) => {
  try {
    const kartu = await Card.create(ambilField(req.body));
    kirimSukses(res, 201, "Kartu berhasil ditambahkan.", kartu);
  } catch (error) {
    next(error);
  }
};

// ---------- UPDATE ----------

// PUT /api/cards/:id  (MENGGANTI SELURUH DATA KARTU, JADI FIELD WAJIB HARUS DIKIRIM LENGKAP)
export const gantiKartu = async (req, res, next) => {
  try {
    pastikanIdValid(req.params.id);

    const kartu = await Card.findById(req.params.id);
    if (!kartu) throw buatError(404, "Kartu tidak ditemukan.");

    // FIELD YANG TIDAK DIKIRIM DIKEMBALIKAN KE NILAI AWAL, FIELD WAJIB YANG HILANG AKAN DITOLAK VALIDASI
    const dataBaru = { ...NILAI_AWAL, bintang: undefined, ...ambilField(req.body) };
    FIELD_KARTU.forEach((field) => kartu.set(field, dataBaru[field]));
    await kartu.save();

    kirimSukses(res, 200, "Kartu berhasil diganti.", kartu);
  } catch (error) {
    next(error);
  }
};

// PATCH /api/cards/:id  (MENGUBAH SEBAGIAN FIELD SAJA)
export const ubahKartu = async (req, res, next) => {
  try {
    pastikanIdValid(req.params.id);

    const perubahan = ambilField(req.body);
    if (Object.keys(perubahan).length === 0) throw buatError(400, "Tidak ada field yang diubah.");

    const kartu = await Card.findById(req.params.id);
    if (!kartu) throw buatError(404, "Kartu tidak ditemukan.");

    kartu.set(perubahan);
    await kartu.save();

    kirimSukses(res, 200, "Kartu berhasil diperbarui.", kartu);
  } catch (error) {
    next(error);
  }
};

// ---------- DELETE ----------

// DELETE /api/cards/:id
export const hapusKartu = async (req, res, next) => {
  try {
    pastikanIdValid(req.params.id);

    const kartu = await Card.findByIdAndDelete(req.params.id);
    if (!kartu) throw buatError(404, "Kartu tidak ditemukan.");

    kirimSukses(res, 200, `Kartu "${kartu.nama}" berhasil dihapus.`, kartu);
  } catch (error) {
    next(error);
  }
};
