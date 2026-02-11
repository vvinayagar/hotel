import { configureStore } from "@reduxjs/toolkit";
import { staffAuthReducer } from "./authSlice";

export const store = configureStore({
  reducer: {
    staffAuth: staffAuthReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
