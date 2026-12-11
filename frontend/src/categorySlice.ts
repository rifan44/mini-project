import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api, type Category } from "./api";
import { loginUser, logoutUser, registerUser } from "./authSlice";

type AuthLike = { auth: { token: string | null } };
type CategoryState = { items: Category[]; busy: boolean; error: string | null };
const initialState: CategoryState = { items: [], busy: false, error: null };

function tokenFrom(state: unknown) {
  const token = (state as AuthLike).auth.token;
  if (!token) throw new Error("Sesi berakhir. Silakan login kembali.");
  return token;
}

export const fetchCategories = createAsyncThunk<Category[], void, { state: unknown }>(
  "categories/fetch",
  async (_, thunkApi) => api<Category[]>("/api/categories", "GET", undefined, tokenFrom(thunkApi.getState())),
);

export const createCategory = createAsyncThunk<Category, string, { state: unknown }>(
  "categories/create",
  async (name, thunkApi) => api<Category>("/api/categories", "POST", { name }, tokenFrom(thunkApi.getState())),
);

export const updateCategory = createAsyncThunk<
  Category,
  { id: number; name: string },
  { state: unknown }
>("categories/update", async ({ id, name }, thunkApi) =>
  api<Category>("/api/categories/" + id, "PUT", { name }, tokenFrom(thunkApi.getState())),
);

export const deleteCategory = createAsyncThunk<number, number, { state: unknown }>(
  "categories/delete",
  async (id, thunkApi) => {
    await api<{ message: string }>("/api/categories/" + id, "DELETE", undefined, tokenFrom(thunkApi.getState()));
    return id;
  },
);

const categorySlice = createSlice({
  name: "categories",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.pending, (state) => { state.busy = true; state.error = null; })
      .addCase(fetchCategories.fulfilled, (state, action) => { state.busy = false; state.items = action.payload; })
      .addCase(fetchCategories.rejected, (state, action) => { state.busy = false; state.error = action.error.message || "Gagal memuat kategori."; })
      .addCase(createCategory.fulfilled, (state, action) => { state.items.push(action.payload); })
      .addCase(createCategory.rejected, (state, action) => { state.error = action.error.message || "Gagal membuat kategori."; })
      .addCase(updateCategory.fulfilled, (state, action) => {
        const index = state.items.findIndex((item) => item.id === action.payload.id);
        if (index >= 0) state.items[index] = action.payload;
      })
      .addCase(updateCategory.rejected, (state, action) => { state.error = action.error.message || "Gagal mengubah kategori."; })
      .addCase(deleteCategory.fulfilled, (state, action) => { state.items = state.items.filter((item) => item.id !== action.payload); })
      .addCase(deleteCategory.rejected, (state, action) => { state.error = action.error.message || "Gagal menghapus kategori."; })
      .addCase(logoutUser.fulfilled, () => initialState)
      .addCase(loginUser.fulfilled, () => initialState)
      .addCase(registerUser.fulfilled, () => initialState);
  },
});

export default categorySlice.reducer;
