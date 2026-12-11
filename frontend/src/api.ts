import { handleUnauthorized } from "./session";

export type ApiMethod = "GET" | "POST" | "PUT" | "DELETE";

export type User = { id: number; name: string; email: string };
export type Category = { id: number; name: string; created_at?: string };
export type InventoryItem = {
  id: number;
  category_id: number;
  category_name?: string;
  name: string;
  description: string | null;
  quantity: number;
  unit: string;
  storage_location: string | null;
  acquired_at: string | null;
  expires_at: string | null;
  reminder_at: string | null;
  photo_name: string | null;
  created_at?: string;
  updated_at?: string;
};

export type InventoryItemInput = Omit<
  InventoryItem,
  "id" | "category_name" | "photo_name" | "created_at" | "updated_at"
>;
export type LoginResponse = { token: string; user: User };
export type PhotoResponse = { uri: string | null };

const baseUrl = (
  process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000"
).replace(/\/$/, "");

export async function api<T>(
  path: string,
  method: ApiMethod = "GET",
  body?: Record<string, unknown> | FormData,
  token?: string | null,
): Promise<T> {
  const isMultipart = typeof FormData !== "undefined" && body instanceof FormData;
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = "Bearer " + token;
  if (body && !isMultipart) headers["Content-Type"] = "application/json";
  const response = await fetch(baseUrl + path, {
    method,
    headers,
    body: body ? (isMultipart ? (body as BodyInit) : JSON.stringify(body)) : undefined,
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    if (
      response.status === 401 &&
      !["/api/auth/login", "/api/auth/register", "/api/auth/logout"].includes(path)
    ) handleUnauthorized();
    throw new Error(data?.message || "Permintaan ke server gagal.");
  }
  return data as T;
}
