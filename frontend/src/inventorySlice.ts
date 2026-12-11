import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api, type InventoryItem, type InventoryItemInput } from "./api";
import { loginUser, logoutUser, registerUser } from "./authSlice";

type AuthLike = { auth: { token: string | null } };
type InventoryState = { items: InventoryItem[]; busy: boolean; loaded: boolean; error: string | null };
const initialState: InventoryState = { items: [], busy: false, loaded: false, error: null };

function tokenFrom(state: unknown) {
  const token = (state as AuthLike).auth.token;
  if (!token) throw new Error("Sesi berakhir. Silakan login kembali.");
  return token;
}

export const fetchItems = createAsyncThunk<InventoryItem[], void, { state: unknown }>(
  "inventory/fetch",
  async (_, thunkApi) => api<InventoryItem[]>("/api/items", "GET", undefined, tokenFrom(thunkApi.getState())),
);

export const fetchItem = createAsyncThunk<InventoryItem, number, { state: unknown }>(
  "inventory/fetchOne",
  async (id, thunkApi) => api<InventoryItem>("/api/items/" + id, "GET", undefined, tokenFrom(thunkApi.getState())),
);

export const createItem = createAsyncThunk<InventoryItem, InventoryItemInput, { state: unknown }>(
  "inventory/create",
  async (input, thunkApi) => api<InventoryItem>("/api/items", "POST", input, tokenFrom(thunkApi.getState())),
);

export const updateItem = createAsyncThunk<
  InventoryItem,
  { id: number; data: InventoryItemInput },
  { state: unknown }
>("inventory/update", async ({ id, data }, thunkApi) =>
  api<InventoryItem>("/api/items/" + id, "PUT", data, tokenFrom(thunkApi.getState())),
);

export const deleteItem = createAsyncThunk<number, number, { state: unknown }>(
  "inventory/delete",
  async (id, thunkApi) => {
    await api<{ message: string }>("/api/items/" + id, "DELETE", undefined, tokenFrom(thunkApi.getState()));
    return id;
  },
);

const inventorySlice = createSlice({
  name: "inventory",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchItems.pending, (state) => { state.busy = true; state.error = null; })
      .addCase(fetchItems.fulfilled, (state, action) => { state.busy = false; state.loaded = true; state.items = action.payload; })
      .addCase(fetchItems.rejected, (state, action) => { state.busy = false; state.loaded = true; state.error = action.error.message || "Gagal memuat barang."; })
      .addCase(fetchItem.pending, (state) => { state.busy = true; state.error = null; })
      .addCase(fetchItem.fulfilled, (state, action) => {
        state.busy = false;
        const index = state.items.findIndex((item) => item.id === action.payload.id);
        if (index < 0) state.items.push(action.payload); else state.items[index] = action.payload;
      })
      .addCase(fetchItem.rejected, (state, action) => { state.busy = false; state.error = action.error.message || "Gagal memuat barang."; })
      .addCase(createItem.pending, (state) => { state.busy = true; state.error = null; })
      .addCase(createItem.fulfilled, (state, action) => { state.busy = false; state.items.push(action.payload); })
      .addCase(createItem.rejected, (state, action) => { state.busy = false; state.error = action.error.message || "Gagal menyimpan barang."; })
      .addCase(updateItem.pending, (state) => { state.busy = true; state.error = null; })
      .addCase(updateItem.fulfilled, (state, action) => {
        state.busy = false;
        const index = state.items.findIndex((item) => item.id === action.payload.id);
        if (index >= 0) state.items[index] = action.payload;
      })
      .addCase(updateItem.rejected, (state, action) => { state.busy = false; state.error = action.error.message || "Gagal mengubah barang."; })
      .addCase(deleteItem.pending, (state) => { state.busy = true; state.error = null; })
      .addCase(deleteItem.fulfilled, (state, action) => { state.busy = false; state.items = state.items.filter((item) => item.id !== action.payload); })
      .addCase(deleteItem.rejected, (state, action) => { state.busy = false; state.error = action.error.message || "Gagal menghapus barang."; })
      .addCase(logoutUser.fulfilled, () => initialState)
      .addCase(loginUser.fulfilled, () => initialState)
      .addCase(registerUser.fulfilled, () => initialState);
  },
});

export default inventorySlice.reducer;
