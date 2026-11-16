import { useQuery, useQueryClient } from "@tanstack/react-query"
import { BASE_URL } from "../api/api"
import { useParams } from "react-router"
import { Button } from "./Button"
import Counter from "./Counter"
import { useState } from "react"

type Product = {
    id: number
    title: string
    description: string
    category: string
    price: number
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


async function getProductById(id: number): Promise<Product> {
    const res = await fetch(`${BASE_URL}/products/${id}`)

    if(!res.ok) {
        throw new Error(`Error: ${res.status}`)
    }

    return res.json()
}

export default function ProductDetails() {
    const [count, setCount] = useState(0)

    const { id } = useParams()
    const queryClient = useQueryClient()

    const { data: product } = useQuery({
        queryKey: ['product', id],
        queryFn: () => getProductById(Number(id)),
        placeholderData: () => {
            const product = queryClient.getQueryData<Product[]>(['product'])
            
            return product?.find((post: Product) => post.id === Number(id)) 
        }
    })

    // const discountedPrice = (Number(product?.price) * (1 - Number(product?.discountPercentage) / 100)).toFixed(2)

    return (
        <div className="container h-[75vh] flex items-center">
            <div className="flex justify-between gap-2 w-full">
                <div className="max-w-75 relative">
                    {count > 0 && (
                        <div className="w-full h-full flex justify-center items-center absolute bg-blue-700/20">
                            <span className="text-[48px]">
                                {count}
                            </span>
                        </div>
                    )}
                    <ul className={`grid ${product?.images?.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
                        {product?.images?.map((image, index) => (
                            <li key={index} >
                                <img 
                                    src={image} 
                                    alt={product?.title}    
                                />
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="flex flex-col gap-5 !py-10 max-w-200">
                    <h1 className="text-xl">{product?.title}</h1>
                    <div>
                        <h3>Описание:</h3>
                        <p>{product?.description}</p>
                    </div>
                    <div>
                        <h3>Категория: <span className="text-blue-700">{product?.category}</span></h3>
                    </div>
                    <div className="flex justify-between !mt-auto">
                        <span>
                            {/* <span className="line-through opacity-50">
                                {discountedPrice} 
                            </span> */}
                            <span> {product?.price} $</span>
                        </span>
                        {count === 0 ? (
                            <Button 
                                variant='secondary'
                                onClick={() => setCount(1)}
                                
                            >
                                Добавить в корзину
                            </Button>
                        ) : (
                            <Counter count={count} setCount={setCount} />
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}