import mongoose from "mongoose";

// MENYAMBUNGKAN APLIKASI KE MONGODB. ALAMATNYA DIAMBIL DARI FILE .ENV (MONGODB_URI) SUPAYA TIDAK TERTULIS DI KODE.
export const hubungkanDatabase = async (uri = process.env.MONGODB_URI) => {
  if (!uri) {
    throw new Error("MONGODB_URI belum diisi. Salin .env.example menjadi .env lalu isi connection string MongoDB Atlas.");
  }

  await mongoose.connect(uri);
  console.log(`Terhubung ke MongoDB (database: ${mongoose.connection.name})`);
};

export const putuskanDatabase = () => mongoose.disconnect();
