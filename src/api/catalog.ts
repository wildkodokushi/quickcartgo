import { CATALOG_URL, PAGE_SIZE } from '../config'
import type { Product, ProductPreview } from '../types/types'

const PREVIEW_FIELDS = 'title,price,discountPercentage,category,stock,thumbnail,tags,brand'

export type ProductsPage = {
    products: ProductPreview[]
    total: number
    skip: number
    limit: number
}

export type Category = {
    slug: string
    name: string
}

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
    const res = await fetch(url, { signal })

    if (!res.ok) {
        throw new Error(`ERROR: ${res.status}`)
    }

    return res.json()
}

type PageParams = {
    category: string
    query: string
    skip: number
    signal?: AbortSignal
}

export function fetchProductsPage({ category, query, skip, signal }: PageParams): Promise<ProductsPage> {
    const params = `limit=${PAGE_SIZE}&skip=${skip}&select=${PREVIEW_FIELDS}`

    let url = `${CATALOG_URL}/products?${params}`

    if (query) {
        url = `${CATALOG_URL}/products/search?q=${encodeURIComponent(query)}&${params}`
    } else if (category !== 'all') {
        url = `${CATALOG_URL}/products/category/${encodeURIComponent(category)}?${params}`
    }

    return getJson<ProductsPage>(url, signal)
}

export async function searchSuggestions(query: string, signal?: AbortSignal): Promise<ProductPreview[]> {
    const data = await getJson<ProductsPage>(
        `${CATALOG_URL}/products/search?q=${encodeURIComponent(query)}&limit=8&select=${PREVIEW_FIELDS}`,
        signal
    )

    return data.products
}

export function getCategories(): Promise<Category[]> {
    return getJson<Category[]>(`${CATALOG_URL}/products/categories`)
}

export function getProductById(id: number, signal?: AbortSignal): Promise<Product> {
    return getJson<Product>(`${CATALOG_URL}/products/${id}`, signal)
}