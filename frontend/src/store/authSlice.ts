import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { StaffRole } from "../types";
import type { RootState } from "./store";
import { loadStaffAuthSession, type StaffAuthSession } from "./staffAuthStorage";

interface StaffAuthState {
  accessToken: string | null;
  username: string | null;
  role: StaffRole | null;
  expiresAtUtc: string | null;
}

const persistedSession = loadStaffAuthSession();

const initialState: StaffAuthState = {
  accessToken: persistedSession?.accessToken ?? null,
  username: persistedSession?.username ?? null,
  role: persistedSession?.role ?? null,
  expiresAtUtc: persistedSession?.expiresAtUtc ?? null,
};

const staffAuthSlice = createSlice({
  name: "staffAuth",
  initialState,
  reducers: {
    setStaffSession(state, action: PayloadAction<StaffAuthSession>) {
      state.accessToken = action.payload.accessToken;
      state.username = action.payload.username;
      state.role = action.payload.role;
      state.expiresAtUtc = action.payload.expiresAtUtc;
    },
    clearStaffSession(state) {
      state.accessToken = null;
      state.username = null;
      state.role = null;
      state.expiresAtUtc = null;
    },
  },
});

export const { setStaffSession, clearStaffSession } = staffAuthSlice.actions;

export const selectStaffAccessToken = (state: RootState) => state.staffAuth.accessToken;
export const selectStaffUsername = (state: RootState) => state.staffAuth.username;
export const selectStaffRole = (state: RootState) => state.staffAuth.role;
export const selectStaffIsAuthenticated = (state: RootState) => state.staffAuth.accessToken !== null;
export const selectStaffIsAdmin = (state: RootState) => state.staffAuth.role === "Admin";

export const staffAuthReducer = staffAuthSlice.reducer;
