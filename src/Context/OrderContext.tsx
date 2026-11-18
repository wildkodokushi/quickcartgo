import { createContext, useContext } from "react";
import type { OrderItem } from "../types/types";

type OrderContextType = {
    order: OrderItem[]
    addOrder: (newOrder: OrderItem) => void
}

export const OrderContext = createContext<OrderContextType | null>(null)

export default function useOrderContext() {
    const context = useContext(OrderContext)

    if(!context) {
        throw new Error('Error Context')
    }

    return context
}