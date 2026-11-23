import { useQuery, useQueryClient } from "@tanstack/react-query"
import { BASE_URL } from "../api/api"
import { useParams } from "react-router"
import Counter from "./Counter"
import Image from "./Image"
import type { Product, ProductPreview } from "../types/types"
import { useOrderStore } from "../store/useOrderStore"

async function getProductById(id: number): Promise<Product> {
    const res = await fetch(`${BASE_URL}/products/${id}`)

    if(!res.ok) {
        throw new Error(`Error: ${res.status}`)
    }

    return res.json()
}

export default function ProductDetails() {
    const { id } = useParams()
    const productId = Number(id)
    const queryClient = useQueryClient()

    const count = useOrderStore((state) => state.composition[productId]?.count)

    const { data: product } = useQuery({
        queryKey: ['product', id],
        queryFn: () => getProductById(Number(id)),
        placeholderData: () => {
            const cachedLists = queryClient.getQueriesData<ProductPreview[]>({
                queryKey: ['products']
            })

            for (const [, productsList] of cachedLists) {
                const found = productsList?.find((item) => item.id === Number(id))

                if(found) {
                    return found as Product
                }
            }

            return undefined
        }
    })

    return (
        <section className="container flex h-[75vh] items-center">
            <div className="flex w-full justify-between gap-2">
                <div className="relative max-w-75">
                    {count > 0 && (
                        <div className="absolute flex h-full w-full items-center justify-center bg-gray-500/50">
                            <span className="animate-slide-up text-[40px] text-white">
                                {count}
                            </span>
                        </div>
                    )}
                    <ul className={`grid ${product?.images?.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
                        {product?.images?.map((image, index) => (
                            <li key={index} >
                                <Image 
                                    src={image} 
                                    alt={product.title}
                                    title={product.title}    
                                />
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="flex max-w-200 flex-col gap-5 py-10">
                    <h1 className="text-xl">{product?.title}</h1>
                    <div>
                        <h3>Описание:</h3>
                        <p>{product?.description}</p>
                    </div>
                    <div>
                        <h3>Категория: <span className="text-blue-700">{product?.category}</span></h3>
                    </div>
                    <div className="mt-auto flex justify-between">
                        <span>
                            <span> {product?.price} $</span>
                        </span>

                        {product && <Counter product={product} />}
                    </div>
                </div>
            </div>
        </section>
    )
}
