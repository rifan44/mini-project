import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export const uploadsDirectory = fileURLToPath(
  new URL("../uploads/", import.meta.url),
);

export async function ensureUploadsDirectory() {
  await mkdir(uploadsDirectory, { recursive: true });
}

export async function savePhoto(name, buffer) {
  await ensureUploadsDirectory();
  await writeFile(join(uploadsDirectory, name), buffer, { flag: "wx" });
}

export async function readStoredPhoto(name) {
  return readFile(join(uploadsDirectory, name));
}

export async function removeStoredPhoto(name) {
  if (!name) return;
  try {
    await unlink(join(uploadsDirectory, name));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}
