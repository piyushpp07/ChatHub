import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useAuthStore = create(
  persist(
    (set) => ({
      authName: "",
      updateAuthName: (name) => set({ authName: name }),
      setAuthName: (name) => set({ authName: name }),
    }),
    {
      name: "auth-store", // localStorage key
    }
  )
);
