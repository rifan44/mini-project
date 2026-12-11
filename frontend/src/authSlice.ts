import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api, type LoginResponse, type User } from "./api";
import { clearToken, readToken, saveToken } from "./session";
import { cancelItemReminders } from "./notifications";

type AuthState = {
  token: string | null;
  user: User | null;
  initialized: boolean;
  busy: boolean;
  error: string | null;
};

const initialState: AuthState = {
  token: null,
  user: null,
  initialized: false,
  busy: false,
  error: null,
};

export const restoreSession = createAsyncThunk(
  "auth/restoreSession",
  async () => {
    const token = await readToken();
    if (!token) return null;
    try {
      const user = await api<User>("/api/auth/me", "GET", undefined, token);
      return { token, user };
    } catch {
      await clearToken();
      return null;
    }
  },
);

export const loginUser = createAsyncThunk(
  "auth/login",
  async (input: { email: string; password: string }) => {
    const result = await api<LoginResponse>("/api/auth/login", "POST", input);
    await saveToken(result.token);
    return result;
  },
);

export const registerUser = createAsyncThunk(
  "auth/register",
  async (input: { name: string; email: string; password: string }) => {
    await api<User>("/api/auth/register", "POST", input);
    const result = await api<LoginResponse>("/api/auth/login", "POST", {
      email: input.email,
      password: input.password,
    });
    await saveToken(result.token);
    return result;
  },
);

export const logoutUser = createAsyncThunk(
  "auth/logout",
  async (_arg, thunkApi) => {
    const state = thunkApi.getState() as { auth: AuthState };
    if (state.auth.token) {
      try {
        await api<{ message: string }>(
          "/api/auth/logout",
          "POST",
          {},
          state.auth.token,
        );
      } catch {
        // Sesi lokal tetap dibersihkan meski backend sedang tidak tersedia.
      }
    }
    await clearToken();
    await cancelItemReminders().catch(() => undefined);
  },
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.initialized = true;
        state.token = action.payload?.token ?? null;
        state.user = action.payload?.user ?? null;
      })
      .addCase(restoreSession.rejected, (state) => {
        state.initialized = true;
        state.token = null;
        state.user = null;
      })
      .addCase(loginUser.pending, (state) => {
        state.busy = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.busy = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.busy = false;
        state.error = action.error.message || "Login gagal.";
      })
      .addCase(registerUser.pending, (state) => {
        state.busy = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.busy = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.busy = false;
        state.error = action.error.message || "Registrasi gagal.";
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.token = null;
        state.user = null;
        state.error = null;
      });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
