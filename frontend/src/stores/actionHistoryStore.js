import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useActionHistoryStore = create(
  persist(
    (set) => ({
      history: [],
      addHistory: (action, metadata = {}) =>
        set((state) => ({
          history: [
            {
              id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
              action,
              metadata,
              createdAt: new Date().toISOString()
            },
            ...state.history
          ].slice(0, 200)
        })),
      clearHistory: () => set({ history: [] })
    }),
    {
      name: "hunger-action-history"
    }
  )
);
