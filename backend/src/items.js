import { Router } from "express";
import { db } from "./db.js";
import { requireAuth } from "./auth.js";
import { photos } from "./photos.js";
import { removeStoredPhoto } from "./photoStorage.js";

export const items = Router();
items.use(requireAuth);

const itemSelect =
  "SELECT i.id, i.category_id, c.name AS category_name, i.name, " +
  "i.description, i.quantity, i.unit, i.storage_location, i.acquired_at, " +
  "i.expires_at, i.reminder_at, i.photo_name, i.created_at, i.updated_at " +
  "FROM items i JOIN categories c ON c.id = i.category_id AND c.user_id = i.user_id ";

function optionalDate(value, includeTime = false) {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Date.parse(String(value));
  if (!Number.isFinite(parsed)) return undefined;
  if (!includeTime) return new Date(parsed).toISOString().slice(0, 10);
  return new Date(parsed).toISOString().slice(0, 19).replace("T", " ");
}

function parseItem(body = {}) {
  const name = String(body.name ?? "").trim();
  const description = String(body.description ?? "").trim();
  const categoryId = Number(body.category_id);
  const quantity = Number(body.quantity);
  const unit = String(body.unit ?? "pcs").trim();
  const storageLocation = String(body.storage_location ?? "").trim();
  const acquiredAt = optionalDate(body.acquired_at);
  const expiresAt = optionalDate(body.expires_at);
  const reminderAt = optionalDate(body.reminder_at, true);

  if (
    !name || name.length > 150 || description.length > 5000 ||
    !Number.isSafeInteger(categoryId) || categoryId < 1 ||
    !Number.isFinite(quantity) || quantity < 0 || quantity > 1000000 ||
    !unit || unit.length > 30 || storageLocation.length > 150 ||
    acquiredAt === undefined || expiresAt === undefined || reminderAt === undefined
  ) return null;

  return {
    name,
    description,
    categoryId,
    quantity,
    unit,
    storageLocation: storageLocation || null,
    acquiredAt,
    expiresAt,
    reminderAt,
  };
}

async function categoryBelongsToUser(categoryId, userId) {
  const [rows] = await db.execute(
    "SELECT id FROM categories WHERE id = ? AND user_id = ?",
    [categoryId, userId],
  );
  return rows.length > 0;
}

function normalizeRows(rows) {
  return rows.map((row) => ({ ...row, quantity: Number(row.quantity) }));
}

items.get("/", async (req, res) => {
  const [rows] = await db.execute(
    itemSelect + "WHERE i.user_id = ? ORDER BY i.name, i.id DESC",
    [req.userId],
  );
  return res.json(normalizeRows(rows));
});

items.post("/", async (req, res) => {
  const item = parseItem(req.body);
  if (!item) {
    return res.status(400).json({ message: "Periksa nama, kategori, jumlah, satuan, dan tanggal barang." });
  }
  if (!(await categoryBelongsToUser(item.categoryId, req.userId))) {
    return res.status(404).json({ message: "Kategori tidak ditemukan." });
  }
  const [result] = await db.execute(
    "INSERT INTO items (user_id, category_id, name, description, quantity, unit, " +
    "storage_location, acquired_at, expires_at, reminder_at) " +
    "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    [
      req.userId, item.categoryId, item.name, item.description || null,
      item.quantity, item.unit, item.storageLocation, item.acquiredAt,
      item.expiresAt, item.reminderAt,
    ],
  );
  const [rows] = await db.execute(
    itemSelect + "WHERE i.id = ? AND i.user_id = ?",
    [result.insertId, req.userId],
  );
  return res.status(201).json(normalizeRows(rows)[0]);
});

items.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({ message: "ID barang tidak valid." });
  }
  const [rows] = await db.execute(
    itemSelect + "WHERE i.id = ? AND i.user_id = ?",
    [id, req.userId],
  );
  if (!rows[0]) return res.status(404).json({ message: "Barang tidak ditemukan." });
  return res.json(normalizeRows(rows)[0]);
});

items.put("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const item = parseItem(req.body);
  if (!Number.isSafeInteger(id) || id < 1 || !item) {
    return res.status(400).json({ message: "ID atau data barang tidak valid." });
  }
  if (!(await categoryBelongsToUser(item.categoryId, req.userId))) {
    return res.status(404).json({ message: "Kategori tidak ditemukan." });
  }
  const [result] = await db.execute(
    "UPDATE items SET category_id = ?, name = ?, description = ?, quantity = ?, " +
    "unit = ?, storage_location = ?, acquired_at = ?, expires_at = ?, reminder_at = ? " +
    "WHERE id = ? AND user_id = ?",
    [
      item.categoryId, item.name, item.description || null, item.quantity,
      item.unit, item.storageLocation, item.acquiredAt, item.expiresAt,
      item.reminderAt, id, req.userId,
    ],
  );
  if (!result.affectedRows) {
    return res.status(404).json({ message: "Barang tidak ditemukan." });
  }
  const [rows] = await db.execute(
    itemSelect + "WHERE i.id = ? AND i.user_id = ?",
    [id, req.userId],
  );
  return res.json(normalizeRows(rows)[0]);
});

items.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({ message: "ID barang tidak valid." });
  }
  const [rows] = await db.execute(
    "SELECT photo_name FROM items WHERE id = ? AND user_id = ?",
    [id, req.userId],
  );
  if (!rows[0]) return res.status(404).json({ message: "Barang tidak ditemukan." });
  await db.execute("DELETE FROM items WHERE id = ? AND user_id = ?", [id, req.userId]);
  try {
    await removeStoredPhoto(rows[0].photo_name);
  } catch (error) {
    console.error("Gagal membersihkan foto barang yang dihapus:", error);
  }
  return res.json({ message: "Barang dan foto lampirannya dihapus." });
});

items.use("/:itemId/photo", photos);
