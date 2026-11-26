import { create } from "zustand"

interface UiState {
    isProfileOpen: boolean
    isCartOpen: boolean
    openProfile: () => void
    closeProfile: () => void
    openCart: () => void
    closeCart: () => void
}

export const useUiStore = create<UiState>()((set) => ({
    isProfileOpen: false,
    isCartOpen: false,

    openProfile: () => set({ isProfileOpen: true, isCartOpen: false }),
    closeProfile: () => set({ isProfileOpen: false }),

    openCart: () => set({ isCartOpen: true, isProfileOpen: false }),
    closeCart: () => set({ isCartOpen: false }),
}))