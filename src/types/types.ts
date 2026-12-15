export type Review = {
    rating: number
    comment: string
    date: string
    reviewerName: string
}

export type Product = {
    id: number
    title: string
    description: string
    category: string
    price: number
    discountPercentage: number
    rating: number
    stock: number
    tags: string[]
    brand?: string
    sku: string
    weight: number
    shippingInformation: string
    availabilityStatus: string
    reviews: Review[]
    returnPolicy: string
    thumbnail: string
    images: string[]
}

export type ProductPreview = Pick<
    Product,
    'id' | 'title' | 'price' | 'discountPercentage' | 'category' | 'stock' | 'tags' | 'brand' | 'thumbnail'
>

export type CartProduct = {
    id: number
    title: string
    price: number
    stock: number
    image?: string
}

export type OrderItem = {
    id: number
    title: string
    price: number
    image: string
    count: number
    stock: number
}

export type OrderComposition = Record<number, OrderItem>

export type Role = 'admin' | 'user'

export type AuthUser = {
    id: number
    firstname: string
    lastname: string
    username: string
    role: Role
    createdAt?: string
}

export type AuthResponse = {
    user: AuthUser
    accessToken: string
}

export type DeliveryAddress = {
    city: string
    street: string
    apartment: string
    floor: string
    entrance: string
    intercom: string
    comment: string
    lat: number | null
    lon: number | null
}

export type Contact = {
    name: string
    phone: string
}

export type OrderStatus = 'new' | 'processing' | 'delivering' | 'done' | 'cancelled'

export type Order = {
    id: number
    userId: number | null
    status: OrderStatus
    totalPrice: number
    createdAt: string
    contact: Contact
    address: DeliveryAddress
    items: {
        productId: number
        title: string
        image: string
        price: number
        quantity: number
    }[]
}

export type AdminUser = AuthUser & {
    ordersCount: number
}