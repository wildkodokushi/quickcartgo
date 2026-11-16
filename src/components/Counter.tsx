import React from "react"
import { Button } from "./Button"
import { BASE_URL } from "../api/api"
import { useQuery } from "@tanstack/react-query"
import { useParams } from "react-router"

type ProductStock = {
    stock: number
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

    const { data: product } = useQuery({
        queryKey: ['product'],
        queryFn: () => getProductStockById(Number(id))
    })

    const limit = product?.stock

    const handlerDecrement = () => {
        setCount((prev) => (prev > 0 ? prev - 1 : 0))
    }

    const handlerIncrement = () => {
        setCount((prev) => (prev < Number(limit) ? prev + 1 : Number(limit)))
    }

    return (
        <span className="flex items-center gap-3">
            <Button 
                className="bg-transparent hover:bg-inherit"
                onClick={handlerDecrement}
                disabled={count <= 0}
            >
                -
            </Button>
            <span>{count}</span>
            <Button 
                className="bg-transparent hover:bg-inherit"
                onClick={handlerIncrement}
                disabled={count >= Number(limit)}
            >
                +
            </Button>
        </span>
    )
}