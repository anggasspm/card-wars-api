// DIPAKAI KALAU TIDAK ADA ROUTE YANG COCOK DENGAN ALAMAT YANG DIMINTA
export const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} tidak ditemukan.`,
  });
};

// SEMUA ERROR DARI CONTROLLER (VIA NEXT(ERROR)) BERKUMPUL DI SINI, LALU DIUBAH JADI RESPONSE YANG RAPI.
// EXPRESS MENGENALI MIDDLEWARE ERROR DARI JUMLAH PARAMETERNYA, YAITU EMPAT.
export const errorHandler = (err, req, res, next) => {
  // VALIDASI MONGOOSE GAGAL (MISALNYA BIAYA 99 ATAU NAMA KOSONG)
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((item) => item.message);
    return res.status(400).json({ success: false, message: "Data tidak valid.", errors });
  }

  // FORMAT NILAI SALAH (MISALNYA ID BUKAN OBJECTID)
  if (err.name === "CastError") {
    return res.status(400).json({ success: false, message: `Nilai '${err.value}' tidak valid untuk ${err.path}.` });
  }

  // NAMA KARTU SUDAH DIPAKAI (UNIQUE INDEX MONGODB)
  if (err.code === 11000) {
    const nama = err.keyValue?.nama ?? "";
    return res.status(409).json({ success: false, message: `Kartu dengan nama "${nama}" sudah ada.` });
  }

  // BODY JSON YANG DIKIRIM RUSAK
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, message: "Body request bukan JSON yang valid." });
  }

  // ERROR YANG SENGAJA DIBUAT DI CONTROLLER MEMBAWA STATUS-NYA SENDIRI
  if (err.status) {
    return res.status(err.status).json({ success: false, message: err.message });
  }

  // SISANYA ERROR TAK TERDUGA. DETAILNYA HANYA DITULIS DI TERMINAL, TIDAK DIKIRIM KE CLIENT
  console.error(err);
  res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
};
