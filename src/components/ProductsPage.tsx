import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router";
import { BASE_URL } from "../api/api";
import Loader from "../ui/Loader";
import Counter from "./Counter";
import { useState } from "react";
import type { ProductPreview } from "../types/types";
import { useOrder } from "../hooks/useOrder";
import type { OrderItem } from "../types/types";

interface ProductsResponse {
    products: ProductPreview[]
    total: number
    skip: number
    limit: number
}

async function getProducts(category: string): Promise<ProductPreview[]> {
    const url = category === 'all'
        ? `${BASE_URL}/products`
        : `${BASE_URL}/products/category/${category}`

    const res = await fetch(url)

    if(!res.ok) {
        throw new Error(`ERROR: ${res.status}`)
    }

    const data: ProductsResponse = await res.json()

    return data.products
}

function ProductsList() {
    const [count, setCount] = useState<Record<number, number>>({})

    const {updateOrderItem} = useOrder()

    const [searchParams] = useSearchParams()
    const currentCategory = searchParams.get('category') || 'all'

    const { data: products, isLoading, isError } = useQuery({
        queryKey: ['products', currentCategory],
        queryFn: () => getProducts(currentCategory),
        retry: false,
    })

    const handleUpdateCount = (product: ProductPreview, newCount: number) => {
        setCount((prev) => ({
            ...prev,
            [product.id]: newCount
        }))

        const newOrder: OrderItem = {
            id: product.id,
            title: product.title,
            price: product.price,
            image: product.images[0],
            count: newCount,
        }

        updateOrderItem(newOrder)
    } 

    return (
        <section>
            
            {isLoading && <Loader />}
            {isError && <div>Загрузка товаров...</div>}

            <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-x-3 gap-y-6">
                {products?.map((product) => {
                    const currentCount = count[product.id] || 0

                    return (
                        <li key={product.id} className="group flex flex-col justify-between">
                            <Link to={`/product/${product.id}`} className="block">
                                <div className="relative aspect-square w-full bg-[#f4f4f4] rounded-2xl !p-3 flex items-center justify-center overflow-hidden">
                                    {product.images?.[0] && (
                                        <img
                                            src={product.images[0]}
                                            alt={product.title}
                                            title={product.title}
                                            className="w-full h-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
                                        />
                                    )}
                                    {currentCount > 0 ? (
                                        <span className="absolute w-full h-full bg-gray-500/50 flex items-center justify-center rounded-none">
                                            <span className="animate-slide-up text-white text-[40px]">
                                                {currentCount}
                                            </span>
                                        </span>
                                    ) : (
                                        <span className="absolute left-2.5 bottom-2.5 bg-neutral-900 text-white text-[11px] font-semibold !px-2 !py-0.5 rounded-full">
                                            {product.category}
                                        </span>
                                    )}
                                </div>

                                <h3 className="!mt-2 text-[13px] leading-[1.3] font-normal text-neutral-900 line-clamp-2">
                                    {product.title}
                                </h3>
                                <span className="!mt-0.5 block text-[12px] text-neutral-400">
                                    {product.stock}
                                </span>
                            </Link>

                            <div className="!mt-2.5">
                                <Counter
                                    stock={product.stock}
                                    price={product.price}
                                    count={currentCount}
                                    onChange={(newCount) => handleUpdateCount(product, newCount)}
                                />
                            </div>
                        </li>
                    )
                })}
            </ul>
        </section>
    )
}


export default function ProductsPage() {
    return (
        <ProductsList />
    )
}