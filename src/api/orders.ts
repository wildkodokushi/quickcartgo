import type { AdminUser, DeliveryAddress, Contact, Order, OrderStatus } from '../types/types'
import { apiRequest } from './http'

export type CreateOrderPayload = {
    items: { productId: number; quantity: number }[]
    contact: Contact
    address: DeliveryAddress
}

export function createOrder(payload: CreateOrderPayload): Promise<Order> {
    return apiRequest<Order>('/orders', { method: 'POST', body: payload })
}

export function getMyOrders(): Promise<Order[]> {
    return apiRequest<Order[]>('/orders/my')
}

export function getAdminUsers(): Promise<AdminUser[]> {
    return apiRequest<AdminUser[]>('/admin/users')
}

export function getAdminOrders(): Promise<Order[]> {
    return apiRequest<Order[]>('/admin/orders')
}

export function updateOrderStatus(id: number, status: OrderStatus): Promise<void> {
    return apiRequest<void>(`/admin/orders/${id}/status`, {
        method: 'PATCH',
        body: { status },
    })
}