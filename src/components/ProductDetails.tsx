import { useQuery, useQueryClient } from "@tanstack/react-query"
import { BASE_URL } from "../api/api"
import { useParams } from "react-router"
import { Button } from "./Button"
import Counter from "./Counter"
import { useState } from "react"

type Product = {
    id: number
    title: string
    price: number
    description: string
    category: string
    image: string
}


async function getProductById(id: number): Promise<Product> {
    const response = await fetch(`${BASE_URL}/products/${id}`)

    if(!response.ok) {
        throw new Error(`Error: ${response.status}`)
    }

    return response.json()
}

export default function ProductDetails() {
    const [count, setCount] = useState(0)

    const { id } = useParams()
    const queryClient = useQueryClient()

    const { data: product } = useQuery({
        queryKey: ['post', id],
        queryFn: () => getProductById(Number(id)),
        placeholderData: () => {
            const posts = queryClient.getQueryData<Product[]>(['product'])
            
            return posts?.find((post: Product) => post.id === Number(id)) 
        }
    })

    return (
        <div className="container h-[75vh] flex items-center">
            <div className="flex gap-2">
                <img src={product?.image} alt={product?.title} />
                <div className="flex flex-col gap-5 !py-10">
                    <h1 className="text-xl font-extrabold">{product?.title}</h1>
                    <div>
                        <span className="font-bold">Описание:</span>
                        <p>{product?.description}</p>
                    </div>
                    <div>
                        <span className="font-bold">Категория: <span className="text-blue-700">{product?.category}</span></span>
                    </div>
                    <div className="flex justify-between !mt-auto">
                        {product?.price}
                        {count === 0 && 
                            <Button 
                                variant='secondary'
                                onClick={() => setCount(1)}
                                
                            >
                                Добавить в корзину
                            </Button>
                        }
                        {count > 0 && 
                            <Counter count={count} setCount={setCount} />
                        }
                    </div>
                </div>
            </div>
        </div>
    )
}