import type { CartProduct, ProductPreview } from '../types/types'

const wholeFormatter = new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
})

const cents = new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
})

export function formatPrice(value: number): string {
    return Number.isInteger(value) ? wholeFormatter.format(value) : cents.format(value)
}

export function finalPrice(price: number, discountPercentage = 0): number {
    return Math.round(price * (100 - discountPercentage)) / 100
}

export function toCartProduct(product: ProductPreview): CartProduct {
    return {
        id: product.id,
        title: product.title,
        price: finalPrice(product.price, product.discountPercentage),
        stock: product.stock,
        image: product.thumbnail,
    }
}