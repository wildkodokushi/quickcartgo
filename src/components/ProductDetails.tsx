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
    stock: number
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

    return (
        <div className="container h-[75vh] flex items-center">
            <div className="flex gap-2">
                <ul className="grid grid-cols-2">
                    {product?.images?.map((image, index) => (
                        <li key={index} >
                            <img 
                                src={image} 
                                alt={product?.title} 
                                className="max-w-50"    
                            />
                        </li>
                    ))}
                </ul>
                <div className="flex flex-col gap-5 !py-10">
                    <h1 className="text-xl font-extrabold">{product?.title}</h1>
                    <div>
                        <span className="font-bold">Описание:</span>
                        <p>{product?.description}</p>
                    </div>
                    <div>
                        <span className="font-bold">Категория: <span className="text-blue-700">{product?.category}</span></span>
                    </div>
                    <div>
                        <span className="font-bold">Остаток:</span>
                        <span>{product?.stock}</span>
                    </div>
                    <div className="flex justify-between !mt-auto">
                        {product?.price}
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