import { useOrderStore } from "../store/useOrderStore"
import type { CartProduct } from "../types/types"
import { Button } from "./Button"

type CounterProps = {
    product: CartProduct,
    showCount?: boolean
}

const buttonStyles = 'bg-transparent text-[30px] leading-none font-normal hover:bg-transparent !px-1 !py-0'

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
        <div className="flex max-w-max items-center rounded-full bg-surface px-1">
            {count > 0 ? (
                <Button 
                    className={`${buttonStyles}`}
                    onClick={handleDecrement}
                    disabled={count <= 0}
                >
                    -
                </Button>
            ) : (
                <span></span>
            )}
            <span>
                {showCount ? count : `$${product.price.toFixed(0)}`}
            </span>
            <Button 
                className={`${buttonStyles} text-accent`}
                onClick={handleIncrement}
                disabled={count >= product.stock}
            >
                +
            </Button>
        </div>
    )
}