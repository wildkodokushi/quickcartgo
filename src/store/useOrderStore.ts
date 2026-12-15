import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { CartProduct, OrderComposition } from "../types/types"

export interface OrderState {
    composition: OrderComposition
    updateItem: (product: CartProduct, count: number) => void
    removeItem: (productId: number) => void
    clearComposition: () => void
}

const withoutItem = (composition: OrderComposition, productId: number): OrderComposition => {
    const next = { ...composition }

    delete next[productId]

    return next
}

export const useOrderStore = create<OrderState>()(
    persist(
        (set) => ({
            composition: {},

            updateItem: (product, count) =>
                set((state) => {
                    if (count <= 0) {
                        return { composition: withoutItem(state.composition, product.id) }
                    }

                    return {
                        composition: {
                            ...state.composition,
                            [product.id]: {
                                id: product.id,
                                title: product.title,
                                price: product.price,
                                stock: product.stock,
                                image: product.image ?? '',
                                count
                            }
                        }
                    }
                }),

            removeItem: (productId) =>
                set((state) => ({ composition: withoutItem(state.composition, productId) })),

            clearComposition: () => set({ composition: {} }),
        }),

        {
            name: 'order-storage',
            version: 2,
            partialize: (state) => ({ composition: state.composition }),
            migrate: () => ({ composition: {} }) as unknown as OrderState,
        }
    )
)

export const selectTotalPrice = (state: OrderState) =>
    Object.values(state.composition).reduce((sum, item) => sum + item.price * item.count, 0)

export const selectTotalCount = (state: OrderState) =>
    Object.values(state.composition).reduce((sum, item) => sum + item.count, 0)
