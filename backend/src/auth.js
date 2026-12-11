import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "./db.js";

export const auth = Router();

const secret = process.env.JWT_SECRET;
if (!secret || secret.length < 32 || secret.startsWith("REPLACE_")) {
  throw new Error("JWT_SECRET belum dikonfigurasi di backend/.env");
}

function credentials(body = {}) {
  return {
    email: String(body.email ?? "").trim().toLowerCase(),
    password: body.password,
  };
}

auth.post("/register", async (req, res) => {
  const name = String(req.body?.name ?? "").trim();
  const { email, password } = credentials(req.body);
  if (
    !name ||
    name.length > 100 ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    typeof password !== "string" ||
    password.length < 8 ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    return res.status(400).json({
      message: "Nama, email valid, dan kata sandi minimal 8 karakter diperlukan.",
    });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  try {
    const [result] = await db.execute(
      "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
      [name, email, passwordHash],
    );
    return res.status(201).json({
      id: result.insertId,
      name,
      email,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "Email sudah terdaftar." });
    }
    throw error;
  }
});

auth.post("/login", async (req, res) => {
  const { email, password } = credentials(req.body);
  if (
    typeof password !== "string" ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    return res.status(401).json({ message: "Email atau kata sandi salah." });
  }

  const [rows] = await db.execute(
    "SELECT id, name, email, password_hash FROM users WHERE email = ?",
    [email],
  );
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ message: "Email atau kata sandi salah." });
  }

  const token = jwt.sign({ sub: String(user.id) }, secret, {
    algorithm: "HS256",
    expiresIn: "1h",
  });
  return res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email },
  });
});

export function requireAuth(req, res, next) {
  const header = req.get("Authorization") || "";
  if (!header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Token diperlukan." });
  }

  try {
    const payload = jwt.verify(header.slice(7), secret, {
      algorithms: ["HS256"],
    });
    const userId = Number(payload.sub);
    if (!Number.isSafeInteger(userId) || userId < 1) throw new Error();
    req.userId = userId;
  } catch {
    return res.status(401).json({ message: "Token tidak valid atau kedaluwarsa." });
  }

  return next();
}

auth.get("/me", requireAuth, async (req, res) => {
  const [rows] = await db.execute(
    "SELECT id, name, email FROM users WHERE id = ?",
    [req.userId],
  );
  if (!rows[0]) {
    return res.status(401).json({ message: "Akun tidak ditemukan." });
  }
  return res.json(rows[0]);
});

auth.post("/logout", requireAuth, (_req, res) => {
  // JWT stateless: logout membersihkan token pada client.
  return res.json({ message: "Logout berhasil pada perangkat ini." });
});
