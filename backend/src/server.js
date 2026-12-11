import "dotenv/config";
import express from "express";
import cors from "cors";
import multer from "multer";
import { db } from "./db.js";
import { auth } from "./auth.js";
import { categories } from "./categories.js";
import { items } from "./items.js";

const app = express();
const port = Number(process.env.PORT || 3000);

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/health", async (_req, res) => {
  await db.query("SELECT 1");
  return res.json({ status: "ok" });
});

app.use("/api/auth", auth);
app.use("/api/categories", categories);
app.use("/api/items", items);

app.use((error, _req, res, _next) => {
  if (error?.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Format JSON tidak valid." });
  }
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({ message: "Ukuran foto maksimal 5 MB." });
    }
    if (error.code === "LIMIT_UNEXPECTED_FILE") {
      return res.status(400).json({ message: "Gunakan satu file dengan field bernama 'photo'." });
    }
    return res.status(400).json({ message: "Upload tidak valid." });
  }
  console.error(error);
  return res.status(500).json({ message: "Terjadi kesalahan pada server." });
});

app.listen(port, () => {
  console.log("Personal Inventory API berjalan pada http://localhost:" + port);
});
