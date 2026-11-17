import React, { useState } from "react"
import { Button } from "./Button"
// import { BASE_URL } from "../api/api"
// import { useQuery } from "@tanstack/react-query"
// import { useParams } from "react-router"

// type ProductStock = {
//     stock: number
//     price: number
//     discountPercentage: number
// }

type CounterProps = {
    price: number
    stock: number
    onClick?: () => void
}

// async function getProductStockById(id: number): Promise<ProductStock> {
//     const res = await fetch(`${BASE_URL}/products/${id}`)

//     if(!res.ok) {
//         throw new Error(`Error: ${res.status}`)
//     }

//     return res.json()
// }

export default function Counter({ price, stock, onClick }: CounterProps) {
    const [count, setCount] = useState(0)
    // const { id } = useParams()

    // const { data: product, isLoading } = useQuery({
    //     queryKey: ['product', id],
    //     queryFn: () => getProductStockById(Number(id)),
    //     enabled: Boolean(id)
    // })

    // const limit = Number(product?.stock ?? 0)

    const handleDecrement = () => {
        setCount((prev) => (prev > 0 ? prev - 1 : 0))
    }

    const handleIncrement = () => {
        setCount((prev) => (prev < stock ? prev + 1 : stock))
    }

    const finalPrice = (Number(price) * count).toFixed(0)

    return (
        <span className="flex items-center gap-3 bg-[#f4f4f4] max-w-max rounded-full" onClick={onClick}>
            {count > 0 ? (
                <Button 
                    className="bg-transparent hover:bg-transparent text-[30px] leading-none font-normal"
                    onClick={handleDecrement}
                    disabled={count <= 0}
                >
                    -
                </Button>
            ) : (
                <span></span>
            )}
            <span>${count === 0 ? price.toFixed(0) : finalPrice}</span>
            <Button 
                className="bg-transparent hover:bg-transparent !text-[#ff335f] text-[30px] leading-none font-normal"
                onClick={handleIncrement}
                disabled={count >= stock}
            >
                +
            </Button>
        </span>
    )
}