export type Product = {
    id: number
    title: string
    description: string
    category: string
    price: number
    stock: number
    discountPercentage: number
    rating: number
    tags: string[]
    brand: string
    sku: string
    weight: number
    dimensions: {
        width: number
        height: number
        depth: number
    }
    warrantyInformation: string
    shippingInformation: string
    availabilityStatus: string
    reviews: string[]
    returnPolicy: string
    images: string[]
}

export type ProductPreview = Pick<
    Product,
    'id' | 'title' | 'price' | 'category' | 'stock' | 'images'
>

export type OrderItem = {
    id: number;
    title: string;
    price: number;
    image: string
    count: number;
}