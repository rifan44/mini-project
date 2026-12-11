import { Router } from "express";
import multer from "multer";
import { randomUUID } from "node:crypto";
import { db } from "./db.js";
import {
  readStoredPhoto,
  removeStoredPhoto,
  savePhoto,
} from "./photoStorage.js";

export const photos = Router({ mergeParams: true });

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
});

function fileType(buffer) {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { extension: "jpg" };
  }
  if (
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  ) return { extension: "png" };
  return null;
}

async function ownedItem(itemId, userId) {
  const [rows] = await db.execute(
    "SELECT id, photo_name FROM items WHERE id = ? AND user_id = ?",
    [itemId, userId],
  );
  return rows[0] || null;
}

photos.post("/", upload.single("photo"), async (req, res) => {
  const itemId = Number(req.params.itemId);
  if (!Number.isSafeInteger(itemId) || itemId < 1) {
    return res.status(400).json({ message: "ID barang tidak valid." });
  }
  const item = await ownedItem(itemId, req.userId);
  if (!item) return res.status(404).json({ message: "Barang tidak ditemukan." });
  if (!req.file) return res.status(400).json({ message: "Field file bernama 'photo' wajib diisi." });

  const detected = fileType(req.file.buffer);
  if (!detected) return res.status(415).json({ message: "Gunakan file JPEG atau PNG yang valid." });

  const photoName = randomUUID() + "." + detected.extension;
  await savePhoto(photoName, req.file.buffer);
  try {
    const [result] = await db.execute(
      "UPDATE items SET photo_name = ? WHERE id = ? AND user_id = ?",
      [photoName, itemId, req.userId],
    );
    if (!result.affectedRows) {
      await removeStoredPhoto(photoName);
      return res.status(404).json({ message: "Barang tidak ditemukan." });
    }
  } catch (error) {
    await removeStoredPhoto(photoName);
    throw error;
  }

  try {
    await removeStoredPhoto(item.photo_name);
  } catch (error) {
    console.error("Gagal membersihkan foto lama:", error);
  }
  return res.status(201).json({ message: "Foto barang berhasil diunggah.", photo_name: photoName });
});

photos.get("/", async (req, res) => {
  const itemId = Number(req.params.itemId);
  if (!Number.isSafeInteger(itemId) || itemId < 1) {
    return res.status(400).json({ message: "ID barang tidak valid." });
  }
  const item = await ownedItem(itemId, req.userId);
  if (!item) return res.status(404).json({ message: "Barang tidak ditemukan." });
  if (!item.photo_name) return res.json({ uri: null });
  const data = await readStoredPhoto(item.photo_name);
  const mime = item.photo_name.endsWith(".png") ? "image/png" : "image/jpeg";
  return res.json({ uri: "data:" + mime + ";base64," + data.toString("base64") });
});

photos.delete("/", async (req, res) => {
  const itemId = Number(req.params.itemId);
  if (!Number.isSafeInteger(itemId) || itemId < 1) {
    return res.status(400).json({ message: "ID barang tidak valid." });
  }
  const item = await ownedItem(itemId, req.userId);
  if (!item) return res.status(404).json({ message: "Barang tidak ditemukan." });
  await db.execute("UPDATE items SET photo_name = NULL WHERE id = ? AND user_id = ?", [itemId, req.userId]);
  try {
    await removeStoredPhoto(item.photo_name);
  } catch (error) {
    console.error("Gagal membersihkan foto barang yang dihapus:", error);
  }
  return res.json({ message: "Foto barang dihapus.", photo_name: null });
});
