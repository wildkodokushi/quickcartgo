import { create } from "zustand";
import type { AuthUser } from "../api/auth";
import { persist } from "zustand/middleware";

interface AuthState {
    user: AuthUser | null
    token: string | null
    login: (user: AuthUser) => void
    logout: () => void
}

export const useAuthStore = create<AuthState>() (
    persist(
        (set) => ({
            user: null,
            token: null,

            login: (user) => set({ user, token: user.accessToken }),

            logout: () => set({ user: null, token: null})
        }),

        {
            name: 'auth-storage'
        }

    )
)