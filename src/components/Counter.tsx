import { Button } from "./Button"

type CounterProps = {
    price: number
    stock: number
    count: number
    onChange: (newCount: number) => void
}

export default function Counter({ price, stock, count, onChange }: CounterProps) {
    const handleDecrement = () => {
        if (count > 0) {
            onChange(count - 1)
        }
    }

    const handleIncrement = () => {
        if (count < stock) {
            onChange(count + 1)
        }
    }

    // const finalPrice = (Number(price) * count).toFixed(0)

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
            {/* <span>${count === 0 ? price.toFixed(0) : finalPrice}</span> */}
            <span>${price.toFixed(0)}</span>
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