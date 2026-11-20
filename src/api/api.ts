import type { SearchResponse } from "../components/Search"
import type { ProductPreview } from "../types/types"

export const BASE_URL = 'https://dummyjson.com'

export async function searchProducts(value: string): Promise<ProductPreview[]> {
    const res = await fetch(`${BASE_URL}/products/search?q=${encodeURIComponent(value)}`)

    if(!res.ok) {
        throw new Error(`ERROR: ${res.status}`)
    }

    const data: SearchResponse = await res.json()

    return data.products
}