import { Button } from "./Button"
import { useOrderStore } from "../store/useOrderStore"
import Counter from "./Counter"
import Image from "./Image"
import OrderCompositionEmpty from "./OrderCompositionEmpty"
import { useOverlay } from "../hooks/useOverlay"
import { formatPrice } from "../lib/price"
import { DELIVERY_MINUTES } from "../config"
import { CloseIcon } from "../ui/icons"

type OrderCompositionListProps = {
    showHeader?: boolean
    emptyClassName?: string
}

export default function OrderCompositionList({ showHeader = true, emptyClassName }: OrderCompositionListProps) {
    const composition = useOrderStore((state) => state.composition)
    const removeItem = useOrderStore((state) => state.removeItem)
    const clearComposition = useOrderStore((state) => state.clearComposition)

    const items = Object.values(composition)

    const { open } = useOverlay()

    const handleClear = () => {
        if (window.confirm('Все товары исчезнут из корзины, вы уверены?')) {
            clearComposition()
        }
    }

    return (
        <>
            {showHeader && items.length > 0 && (
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-bold">Доставка {DELIVERY_MINUTES} минут</h1>
                    <Button
                        variant='danger'
                        className="rounded-xl text-white"
                        onClick={handleClear}
                        aria-label="Очистить корзину"
                    >
                        <CloseIcon />
                    </Button>
                </div>
            )}

            {items.length === 0 ? (
                <OrderCompositionEmpty
                    text="Соберите корзину, а мы всё быстро привезём"
                    className={emptyClassName}
                />
            ) : (
                <ul className={`grid grid-cols-1 gap-2.5 ${showHeader ? 'mt-5' : ''}`}>
                    {items.map((item) => (
                        <li
                            key={item.id}
                            className="relative group"
                        >
                            <div className="flex gap-2">
                                <div
                                    className="max-w-20.75 aspect-square flex items-center rounded-xl bg-surface cursor-pointer"
                                    onClick={() => open(`/product/${item.id}`)}
                                >
                                    <Image
                                        src={item.image}
                                        alt={item.title}
                                        title={item.title}
                                    />
                                </div>
                                <div className="flex w-full flex-col justify-between p-1.25">
                                    <p className="max-w-37.5 text-[12px]">
                                        {item.title}
                                    </p>
                                    <div className="flex items-center justify-between">
                                        <Counter product={item} showCount />
                                        <h3>
                                            {formatPrice(item.price * item.count)}
                                        </h3>
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={() => removeItem(item.id)}
                                aria-label="Удалить из корзины"
                                className='absolute right-1.25 top-1.25 opacity-0 group-hover:opacity-100 cursor-pointer rounded-xl px-2 transition-colors hover:bg-surface'
                            >
                                <span className="flex rotate-45 text-xl">
                                    +
                                </span>
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </>
    )
}