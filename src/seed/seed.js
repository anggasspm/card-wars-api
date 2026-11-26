import "dotenv/config";
import Card from "../models/Card.js";
import { kartuAwal } from "../data/kartuAwal.js";
import { hubungkanDatabase, putuskanDatabase } from "../config/db.js";

// MENGISI DATABASE DENGAN 12 KARTU AWAL. DIJALANKAN DENGAN: NPM RUN SEED
// PERHATIAN: SEMUA KARTU YANG ADA DI KOLEKSI AKAN DIHAPUS DULU SUPAYA TIDAK DOBEL.
const jalankanSeed = async () => {
  try {
    await hubungkanDatabase();

    // PASTIKAN INDEX UNIK NAMA SUDAH ADA SEBELUM DATA MASUK
    await Card.init();
    await Card.deleteMany({});
    const hasil = await Card.insertMany(kartuAwal);

    console.log(`Seed selesai: ${hasil.length} kartu dimasukkan ke database.`);
  } catch (error) {
    console.error(`Seed gagal: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await putuskanDatabase();
  }
};

jalankanSeed();
