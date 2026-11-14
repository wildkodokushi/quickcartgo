import React from "react"
import { Button } from "./Button"

type CounterProps = {
    count: number
    setCount: React.Dispatch<React.SetStateAction<number>>
}

export default function Counter({ count, setCount }: CounterProps) {
    const handlerDecrement = () => {
        setCount((prev) => (prev > 0 ? prev - 1 : 0))
    }

    const handlerIncrement = () => {
        setCount((prev) => (prev < 10 ? prev + 1 : 10))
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
                disabled={count >= 10}
            >
                +
            </Button>
        </span>
    )
}