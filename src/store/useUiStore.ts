import { create } from "zustand"
import { persist } from "zustand/middleware"

interface UiState {
    isProfileOpen: boolean
    isCheckoutOpen: boolean
    openProfile: () => void
    closeProfile: () => void
    openCheckout: () => void
    closeCheckout: () => void
}

export const useUiStore = create<UiState>() (
    persist(
        (set) => ({
            isProfileOpen: false,
            isCheckoutOpen: false,

            openProfile: () => set({ isProfileOpen: true, isCheckoutOpen: false }),
            closeProfile: () => set({ isProfileOpen: false }),

            openCheckout: () => set({ isCheckoutOpen: true, isProfileOpen: false }),
            closeCheckout: () => set({ isCheckoutOpen: false }),
        }),

        {
            name: 'ui-storage'
        }
    )
)