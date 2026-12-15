import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { Contact, DeliveryAddress } from "../types/types"

export const emptyAddress: DeliveryAddress = {
    city: '',
    street: '',
    apartment: '',
    floor: '',
    entrance: '',
    intercom: '',
    comment: '',
    lat: null,
    lon: null,
}

export interface DeliveryState {
    address: DeliveryAddress
    contact: Contact
    setAddress: (address: DeliveryAddress) => void
    setContact: (contact: Partial<Contact>) => void
    resetAddress: () => void
}

export const useDeliveryStore = create<DeliveryState>()(
    persist(
        (set) => ({
            address: emptyAddress,
            contact: { name: '', phone: '' },

            setAddress: (address) => set({ address }),

            setContact: (contact) =>
                set((state) => ({ contact: { ...state.contact, ...contact } })),

            resetAddress: () => set({ address: emptyAddress }),
        }),

        {
            name: 'delivery-storage'
        }
    )
)

export const selectHasAddress = (state: DeliveryState) =>
    Boolean(state.address.city && state.address.street)