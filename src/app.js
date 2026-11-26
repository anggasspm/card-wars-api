import express from "express";
import cardRoutes from "./routes/cardRoutes.js";
import { notFound, errorHandler } from "./middlewares/errorHandler.js";

const app = express();

// MEMBACA BODY REQUEST BERFORMAT JSON
app.use(express.json());

// HALAMAN AWAL: PENANDA BAHWA SERVER HIDUP
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Card Wars API berjalan. Daftar kartu ada di /api/cards",
  });
});

app.use("/api/cards", cardRoutes);

// DUA MIDDLEWARE INI HARUS PALING BAWAH: PERTAMA UNTUK ROUTE TAK DIKENAL, KEDUA UNTUK SEMUA ERROR
app.use(notFound);
app.use(errorHandler);

export default app;
