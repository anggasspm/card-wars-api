import mongoose from "mongoose";

// PILIHAN YANG BOLEH DIPAKAI UNTUK TIPE DAN LAHAN KARTU
export const DAFTAR_TIPE = ["creature", "spell"];
export const DAFTAR_LAHAN = ["Corn Fields", "Blue Plains", "Useless Swamp", "Nice Lands", "Rainbow"];

const bilanganBulat = {
  validator: Number.isInteger,
  message: "{PATH} harus bilangan bulat.",
};

const kartuSchema = new mongoose.Schema(
  {
    nama: {
      type: String,
      required: [true, "nama wajib diisi."],
      trim: true,
      maxlength: [20, "nama maksimal 20 karakter."],
    },
    tipe: {
      type: String,
      required: [true, "tipe wajib diisi."],
      enum: { values: DAFTAR_TIPE, message: "tipe harus creature atau spell." },
    },
    lahan: {
      type: String,
      required: [true, "lahan wajib diisi."],
      enum: { values: DAFTAR_LAHAN, message: `lahan harus salah satu dari: ${DAFTAR_LAHAN.join(", ")}.` },
    },
    biaya: {
      type: Number,
      required: [true, "biaya wajib diisi."],
      min: [0, "biaya minimal 0."],
      max: [6, "biaya maksimal 6."],
      validate: bilanganBulat,
    },
    serangan: { type: Number, default: 0, min: [0, "serangan minimal 0."], max: [30, "serangan maksimal 30."], validate: bilanganBulat },
    pertahanan: { type: Number, default: 0, min: [0, "pertahanan minimal 0."], max: [40, "pertahanan maksimal 40."], validate: bilanganBulat },
    biayaFloop: { type: Number, default: 0, min: [0, "biayaFloop minimal 0."], max: [6, "biayaFloop maksimal 6."], validate: bilanganBulat },
    efek: { type: String, trim: true, default: "tanpa" },
    deskripsi: { type: String, trim: true, default: "" },
    bintang: { type: Number, min: [1, "bintang minimal 1."], max: [5, "bintang maksimal 5."], validate: bilanganBulat },
    gambar: { type: String, trim: true, default: "" },
  },
  { timestamps: true, versionKey: false }
);

// NAMA KARTU HARUS UNIK, HURUF BESAR DAN KECIL DIANGGAP SAMA (STRENGTH 2 = CASE-INSENSITIVE)
kartuSchema.index({ nama: 1 }, { unique: true, collation: { locale: "en", strength: 2 } });

// ATURAN YANG MELIBATKAN BEBERAPA FIELD SEKALIGUS DIPERIKSA SEBELUM VALIDASI BIASA.
// DI SINI PAKAI FUNCTION BIASA, BUKAN ARROW, KARENA MONGOOSE MENGISI THIS DENGAN DOKUMEN KARTU YANG SEDANG DIVALIDASI
kartuSchema.pre("validate", function () {
  if (this.tipe === "spell") {
    // SPELL SELALU BERLAHAN RAINBOW DAN TIDAK PUNYA SERANGAN, PERTAHANAN, ATAU FLOOP
    this.lahan = "Rainbow";
    this.serangan = 0;
    this.pertahanan = 0;
    this.biayaFloop = 0;
  } else if (this.tipe === "creature") {
    if (this.lahan === "Rainbow") this.invalidate("lahan", "creature tidak boleh berlahan Rainbow.");
    if (this.pertahanan < 1) this.invalidate("pertahanan", "pertahanan creature minimal 1.");
  }

  // BINTANG DIHITUNG DARI BIAYA (MINIMAL 1, MAKSIMAL 5) KALAU TIDAK DIISI
  if (this.bintang === undefined && Number.isFinite(this.biaya)) {
    this.bintang = Math.max(1, Math.min(5, this.biaya));
  }
});

const Card = mongoose.model("Card", kartuSchema);

export default Card;
