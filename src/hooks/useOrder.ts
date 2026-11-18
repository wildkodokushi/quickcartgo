import { useCallback } from "react"
import { useLocalStorage } from "./useLocalStorage"
import type { OrderItem } from "../types/types"

const LOCAL_STORAGE_KEY = 'orders'

export const useOrder = () => {
    const [orders, setOrder] = useLocalStorage<OrderItem[]>(LOCAL_STORAGE_KEY, [])

    const updateOrderItem = useCallback((item: OrderItem) => {
        setOrder((prevOrder) => {

            if(item.count <= 0) {
                return prevOrder.filter((i) => i.id !== item.id)
            }

            const existingIndex = prevOrder.findIndex((i) => i.id === item.id)

            if(existingIndex > -1) {
                const update = [...prevOrder]
                update[existingIndex] = item

                return update
            }

            return [...prevOrder, item]
        })
    }, [setOrder])

    return {
        orders,
        updateOrderItem
    }
}