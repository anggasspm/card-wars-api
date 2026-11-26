import { Router } from "express";
import {
  buatKartu,
  ambilSemuaKartu,
  ambilKartuById,
  ambilStatistik,
  gantiKartu,
  ubahKartu,
  hapusKartu,
} from "../controllers/cardController.js";

const router = Router();

// ALAMAT TETAP (/STATS) HARUS DITULIS SEBELUM /:ID, KALAU TIDAK "STATS" DIANGGAP SEBAGAI ID
router.get("/stats", ambilStatistik);

router.route("/").get(ambilSemuaKartu).post(buatKartu);

router.route("/:id").get(ambilKartuById).put(gantiKartu).patch(ubahKartu).delete(hapusKartu);

export default router;
