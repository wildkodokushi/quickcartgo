import { create } from "zustand";
import type { CartProduct, Order, OrderComposition } from "../types/types";
import { persist } from "zustand/middleware";

interface OrderState {
    composition: OrderComposition
    orders: Order[]
    updateItem: (product: CartProduct, count: number) => void
    removeItem: (product: number) => void
    clearComposition: () => void
    createOrder: () => void
}

export const useOrderStore = create<OrderState>() (
    persist(
        (set) => ({
            composition: {},
            orders: [],

            updateItem: (product, count) => 
                set((state) => {
                    if(count <= 0) {
                        const { [product.id]: _, ...rest } = state.composition

                        return { composition: rest }
                    }

                    return {
                        composition: {
                            ...state.composition,
                            [product.id]: {
                                id: product.id,
                                title: product.title,
                                price: product.price,
                                stock: product.stock,
                                image: product.images?.[0] || product.image || '',
                                count
                            }
                        }
                    }
                }),

            removeItem: (productId) => 
                set((state) => {
                    const { [productId]: _, ...rest } = state.composition

                    return { composition: rest }
                }),

            clearComposition: () => {
                alert('Все товары исчезнут из корзины, вы уверенны?')
                set({ composition: {} })
            },

            createOrder: () => 
                set((state) => {
                    const itemsList = Object.values(state.composition)

                    if(itemsList.length === 0) return state

                    const totalPrice = itemsList.reduce(
                        (sum, item) => sum + item.price * item.count,
                        0
                    )

                    const newOrder: Order = {
                        id: crypto.randomUUID(),
                        createdAt: new Date().toISOString(),
                        items: itemsList,
                        totalPrice
                    }

                    return {
                        orders: [newOrder, ...state.orders],
                        composition: {}
                    }
                }),
        }),

        {
            name: 'order-storage'
        }
    )
)