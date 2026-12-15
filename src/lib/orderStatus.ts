import type { OrderStatus } from '../types/types'

export const ORDER_STATUSES: OrderStatus[] = ['new', 'processing', 'delivering', 'done', 'cancelled']

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
    new: 'Новый',
    processing: 'Собирается',
    delivering: 'В пути',
    done: 'Доставлен',
    cancelled: 'Отменён',
}

export function formatDate(iso: string): string {
    return new Date(iso).toLocaleString('ru-RU', {
        day: 'numeric',
        month: 'long',
        hour: '2-digit',
        minute: '2-digit',
    })
}