import { useOrderStore } from "../store/useOrderStore"
import type { CartProduct } from "../types/types"
import { Button } from "./Button"

type CounterProps = {
    product: CartProduct,
    showCount?: boolean
}

export default function Counter({ product, showCount=false }: CounterProps) {
    const count = useOrderStore((state) => state.composition[product.id]?.count || 0)
    const updateItem = useOrderStore((state) => state.updateItem)

    const handleDecrement = () => {
        if (count > 0) {
            updateItem(product, count - 1)
        }
    }

    const handleIncrement = () => {
        if (count < product.stock) {
            updateItem(product, count + 1)
        }
    }

    return (
        <span className="flex items-center gap-3 bg-[#f4f4f4] max-w-max rounded-full">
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
            <span>{showCount ? count : `$${product.price.toFixed(0)}`}</span>
            <Button 
                className="bg-transparent hover:bg-transparent !text-[#ff335f] text-[30px] leading-none font-normal"
                onClick={handleIncrement}
                disabled={count >= product.stock}
            >
                +
            </Button>
        </span>
    )
}