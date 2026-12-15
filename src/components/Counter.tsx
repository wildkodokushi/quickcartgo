import { useOrderStore } from "../store/useOrderStore"
import type { CartProduct } from "../types/types"
import { formatPrice } from "../lib/price"
import { Button } from "./Button"

type VariantType = 'card' | 'cart'

type CounterProps = {
    product: CartProduct,
    showCount?: boolean,
    className?: string
    variant?: VariantType
}

const buttonStyles = 'bg-transparent text-[30px] leading-none hover:bg-transparent !px-1 !py-0 text-current'

export default function Counter({ product, showCount = false, className = '', variant = 'cart' }: CounterProps) {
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

    const variants: Record<VariantType, string> = {
        card: `bg-accent/5 hover:bg-accent/10 text-accent ${count > 0 ? 'bg-accent/100 text-white hover:bg-accent/90' : ''}`,
        cart: 'bg-surface hover:bg-black/10'
    }

    return (
        <div className={`
            flex max-w-max items-center rounded-full px-1
            ${variants[variant]}
            ${className}
        `}>
            {count > 0 ? (
                <Button
                    className={buttonStyles}
                    onClick={handleDecrement}
                    aria-label="Убрать один"
                >
                    -
                </Button>
            ) : (
                <span></span>
            )}
            <span className={`
                    ${count > 0 ? 'text-white' : 'text-black'}
                    ${variant === 'cart' ? 'text-black!' : ''}
                `}
            >
                {showCount ? count : formatPrice(product.price)}
            </span>
            <Button
                className={buttonStyles}
                onClick={handleIncrement}
                disabled={count >= product.stock}
                aria-label="Добавить один"
            >
                +
            </Button>
        </div>
    )
}