import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router";
import { BASE_URL, searchProducts } from "../api/api";
import Loader from "../ui/Loader";
import Counter from "./Counter";
import Image from "./Image";
import NotFound from "./NotFound";
import type { ProductPreview } from "../types/types";
import { useOrderStore } from "../store/useOrderStore";

interface ProductsResponse {
    products: ProductPreview[]
    total: number
    skip: number
    limit: number
}

async function getProducts(category: string): Promise<ProductPreview[]> {
    const url = category === 'all'
        ? `${BASE_URL}/products?limit=0`
        : `${BASE_URL}/products/category/${category}`

    const res = await fetch(url)

    if(!res.ok) {
        throw new Error(`ERROR: ${res.status}`)
    }

    const data: ProductsResponse = await res.json()

    return data.products
}

function ProductsList() {
    const composition = useOrderStore((state) => state.composition)

    const [searchParams] = useSearchParams()
    const currentCategory = searchParams.get('category') || 'all'
    const currentSearch = searchParams.get('q') || ''

    const { data: products, isLoading, isError } = useQuery({
        queryKey: currentSearch
            ? ['products', 'search', currentSearch]
            : ['products', currentCategory],
        queryFn: () => 
            currentSearch
                ? searchProducts(currentSearch)
                : getProducts(currentCategory),
        retry: false,
    })

    return (
        <section>

            {isLoading && <Loader />}
            {isError && 
                <div className="flex justify-center items-center h-[70vh]">
                    Загрузка товаров...
                </div>
            }

            {!isLoading && !isError && products?.length === 0 && (
                <NotFound text='Ничего такого не нашлось' />
            )}

            <ul className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                {products?.map((product) => {
                    const currentCount = composition[product.id]?.count || 0

                    return (
                        <li key={product.id} className="group flex flex-col justify-between">
                            <Link to={`/product/${product.id}`} className="block">
                                <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl bg-surface p-3">
                                    {product.images?.[0] && (
                                        <Image
                                            src={product.images[0]}
                                            alt={product.title}
                                            title={product.title}
                                        />
                                    )}
                                    {currentCount > 0 ? (
                                        <span className="absolute flex h-full w-full items-center justify-center rounded-none bg-gray-500/50">
                                            <span className="animate-slide-up text-[40px] text-white select-none">
                                                {currentCount}
                                            </span>
                                        </span>
                                    ) : (
                                        <span className="absolute capitalize whitespace-nowrap bottom-2.5 left-2.5 rounded-full bg-neutral-900 px-2 py-0.5 text-[11px] font-semibold text-white">
                                            {product.tags[0]}
                                        </span>
                                    )}
                                </div>

                                <h3 className="mt-2 line-clamp-2 text-[13px] font-normal leading-[1.3] text-neutral-900">
                                    {product.title}
                                </h3>
                                <span className="mt-0.5 block text-[12px] text-neutral-400">
                                    {product.stock}
                                </span>
                            </Link>

                            <div className="mt-2.5">
                                <Counter 
                                    product={product} 
                                    variant='card'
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
