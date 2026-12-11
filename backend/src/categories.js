import { Router } from "express";
import { db } from "./db.js";
import { requireAuth } from "./auth.js";

export const categories = Router();
categories.use(requireAuth);

categories.get("/", async (req, res) => {
  const [rows] = await db.execute(
    "SELECT id, name, created_at FROM categories WHERE user_id = ? ORDER BY name",
    [req.userId],
  );
  return res.json(rows);
});

categories.post("/", async (req, res) => {
  const name = String(req.body?.name ?? "").trim();
  if (!name || name.length > 100) {
    return res.status(400).json({ message: "Nama kategori wajib diisi (maks. 100 karakter)." });
  }
  try {
    const [result] = await db.execute(
      "INSERT INTO categories (user_id, name) VALUES (?, ?)",
      [req.userId, name],
    );
    return res.status(201).json({ id: result.insertId, name });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "Kategori tersebut sudah ada." });
    }
    throw error;
  }
});

categories.put("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const name = String(req.body?.name ?? "").trim();
  if (!Number.isSafeInteger(id) || id < 1 || !name || name.length > 100) {
    return res.status(400).json({ message: "ID atau nama kategori tidak valid." });
  }
  const [result] = await db.execute(
    "UPDATE categories SET name = ? WHERE id = ? AND user_id = ?",
    [name, id, req.userId],
  );
  if (!result.affectedRows) {
    return res.status(404).json({ message: "Kategori tidak ditemukan." });
  }
  return res.json({ id, name });
});

categories.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({ message: "ID kategori tidak valid." });
  }
  const [itemRows] = await db.execute(
    "SELECT id FROM items WHERE category_id = ? AND user_id = ? LIMIT 1",
    [id, req.userId],
  );
  if (itemRows.length) {
    return res.status(409).json({
      message: "Pindahkan atau hapus barang pada kategori ini terlebih dahulu.",
    });
  }
  const [result] = await db.execute(
    "DELETE FROM categories WHERE id = ? AND user_id = ?",
    [id, req.userId],
  );
  if (!result.affectedRows) {
    return res.status(404).json({ message: "Kategori tidak ditemukan." });
  }
  return res.json({ message: "Kategori dihapus." });
});
