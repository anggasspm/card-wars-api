import "dotenv/config";
import app from "./src/app.js";
import { hubungkanDatabase } from "./src/config/db.js";

const PORT = process.env.PORT || 3000;

// URUTANNYA: SAMBUNGKAN DATABASE DULU, BARU SERVER MENERIMA REQUEST
const mulaiServer = async () => {
  try {
    await hubungkanDatabase();
    app.listen(PORT, () => console.log(`Server berjalan di http://localhost:${PORT}`));
  } catch (error) {
    console.error(`Gagal menjalankan server: ${error.message}`);
    process.exit(1);
  }
};

mulaiServer();
