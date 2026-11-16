import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router";
import { Button } from "./Button";
import { BASE_URL } from "../api/api";
import Loader from "../ui/Loader";
import Filter from "./Filter";
import Counter from "./Counter";
import { useState } from "react";

type Product = {
    id: number
    title: string
    price: number
    category: string
    images: string[]
}

interface ProductsResponse {
    products: Product[]
    total: number
    skip: number
    limit: number
}

async function getProducts(category: string): Promise<Product[]> {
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
    const [count, setCount] = useState(0)

    const [searchParams] = useSearchParams()
    const currentCategory = searchParams.get('category') || 'all'

    const { data: products, isLoading, isError } = useQuery({
        queryKey: ['products', currentCategory],
        queryFn: () => getProducts(currentCategory),
        retry: false,
    })

    return (
        <section className="container">
            <Filter />
            
            {isLoading && <Loader />}
            {isError && <div>Загрузка товаров...</div>}

            <ul className="grid grid-cols-3 gap-2">
                {products?.map((item) =>
                    <Link to={`/product/${item.id}`} key={item.id}>
                        <li className="bg-gray-800/80 border border-gray-700/80 rounded-xl flex flex-col justify-between !p-4 h-full transition-all duration-200 hover:border-gray-600 hover:shadow-lg hover:shadow-black/40">
                            <div>
                                <div className="relative flex items-center justify-center bg-white rounded-lg !p-4 h-56 overflow-hidden">
                                    {item.images?.map((image, index) => (
                                        <img
                                            key={index}
                                            src={image}
                                            alt={item.title}
                                            title={item.title}
                                            className="max-h-full max-w-full object-contain transition-transform duration-300 hover:scale-105"
                                        />
                                    ))}
                                    <span className="absolute bg-red-700 text-white text-xs font-medium !px-2.5 !py-1 rounded-md right-2.5 top-2.5 shadow-sm">
                                        {item.category}
                                    </span>
                                </div>

                                <h3 className="!mt-4 font-bold text-amber-50 text-sm uppercase line-clamp-2 min-h-[2.5rem]">
                                    {item.title}
                                </h3>
                            </div>

                            <div className="!mt-4 !pt-3 border-t border-gray-700/60 flex items-center justify-between gap-2">
                                <div>
                                    <span className="font-bold text-xl text-white">{item.price} </span>
                                    <span className="text-xs text-gray-400 ml-1">₽</span>
                                </div>

                                {count === 0 ? (
                                    <Button 
                                        variant="primary" 
                                        className="shrink-0"
                                        disabled={isLoading}
                                    >
                                        В корзину
                                    </Button>
                                ) : (
                                    <Counter 
                                        count={count}
                                        setCount={setCount}
                                    />
                                )}
                            </div>
                        </li>
                    </Link>
                )}
            </ul>
        </section>
    )
}


export default function ProductsPage() {
    return (
        <ProductsList />
    )
}