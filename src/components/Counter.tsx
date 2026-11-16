import React from "react"
import { Button } from "./Button"
import { BASE_URL } from "../api/api"
import { useQuery } from "@tanstack/react-query"
import { useParams } from "react-router"

type ProductStock = {
    stock: number
    price: number
    discountPercentage: number
}

type CounterProps = {
    count: number
    setCount: React.Dispatch<React.SetStateAction<number>>
}

async function getProductStockById(id: number): Promise<ProductStock> {
    const res = await fetch(`${BASE_URL}/products/${id}`)

    if(!res.ok) {
        throw new Error(`Error: ${res.status}`)
    }

    return res.json()
}

export default function Counter({ count, setCount }: CounterProps) {
    const { id } = useParams()

    const { data: product, isLoading } = useQuery({
        queryKey: ['product', id],
        queryFn: () => getProductStockById(Number(id)),
        enabled: Boolean(id)
    })

    const limit = Number(product?.stock ?? 0)

    const handleDecrement = () => {
        setCount((prev) => (prev > 0 ? prev - 1 : 0))
    }

    const handleIncrement = () => {
        setCount((prev) => (prev < limit ? prev + 1 : limit))
    }

    return (
        <span className="flex items-center gap-3 bg-blue-700/50 rounded-full">
            <Button 
                className="bg-transparent hover:bg-transparent text-[35px]"
                onClick={handleDecrement}
                disabled={count <= 0}
            >
                -
            </Button>
            <span>{Number(product?.price) * count}</span>
            <Button 
                className="bg-transparent hover:bg-transparent text-[35px]"
                onClick={handleIncrement}
                disabled={isLoading || count >= limit}
            >
                +
            </Button>
        </span>
    )
}