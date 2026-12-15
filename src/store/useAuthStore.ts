import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { AuthResponse, AuthUser } from "../types/types"

interface AuthState {
    user: AuthUser | null
    token: string | null
    login: (response: AuthResponse) => void
    logout: () => void
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            token: null,

            login: ({ user, accessToken }) => set({ user, token: accessToken }),

            logout: () => set({ user: null, token: null }),
        }),

        {
            name: 'auth-storage',
            version: 2,
            partialize: (state) => ({ user: state.user, token: state.token }),
            migrate: () => ({ user: null, token: null }) as unknown as AuthState,
        }
    )
)
