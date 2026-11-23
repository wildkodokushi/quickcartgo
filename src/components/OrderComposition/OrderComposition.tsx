import { useOrderStore } from "../../store/useOrderStore"
import { Button } from "../Button"
import Counter from "../Counter"
import Image from "../Image"
import OrderCompositionEmpty from "../OrderCompositionEmpty"
import styles from './OrderComposition.module.scss'

export default function OrderComposition() {
    const composition = useOrderStore((state) => state.composition)
    const removeItem = useOrderStore((state) => state.removeItem)
    const clearComposition = useOrderStore((state) => state.clearComposition)
    const createOrder = useOrderStore((state) => state.createOrder)

    const items = Object.values(composition)

    const totalPrice = (items.reduce((sum, item) => sum + item.price * item.count, 0)).toFixed(0)

    return (
        <aside className="panel hidden flex-col overflow-y-auto p-6 xl:flex">

            {items.length > 0 && (
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-bold">Доставка 40 минут</h1>
                    <Button
                        variant='danger'
                        className="rounded-xl text-white"
                        onClick={() => clearComposition()}
                    >
                        <svg xmlns="http://w3.org" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </Button>
                </div>
            )}

            {items.length === 0 ? (
                <OrderCompositionEmpty text="Соберите корзину, а мы всё быстро привезём" />
            ) : (
                <ul className="mt-5 grid grid-cols-1 gap-2.5">
                    {items.map((item) => 
                        <li 
                            key={item.id}
                            className="relative flex gap-2"
                        >
                            <div className="max-w-[83px] aspect-square flex items-center rounded-xl bg-surface">
                                <Image 
                                    src={item.image} 
                                    alt={item.title} 
                                    title={item.title} 
                                />
                            </div>
                            <div className="flex w-full flex-col justify-between p-[5px]">
                                <p className="max-w-[150px] text-[12px]">
                                    {item.title}
                                </p>
                                <div className="flex items-center justify-between">
                                    <Counter product={item} showCount />
                                    <h3>
                                        {`$${(item.price).toFixed(0)}`}
                                    </h3>
                                </div>
                            </div>
                            <button
                                onClick={() => removeItem(item.id)}
                                className={`
                                    absolute right-[5px] top-[5px] cursor-pointer rounded-xl px-2 transition-colors hover:bg-surface
                                    ${styles.button}
                                `}
                            >
                                <span className="flex rotate-45 text-xl">
                                    +
                                </span>
                            </button>
                        </li>
                    )}
                </ul>
            )}

            <div className="mt-auto flex flex-col items-center gap-3">
                {items.length > 0 && (
                    <div className="flex flex-col items-center gap-1">
                        Итого
                        <h3>{`$${totalPrice}`}</h3>
                    </div>
                )}
                <Button
                    variant='secondary'
                    className="w-full text-white"
                    onClick={createOrder}
                    disabled={items.length === 0 ? true : false}
                >
                    {items.length === 0 ? (
                        <span>Заказ от $50</span>
                    ) : (
                        <span>Continue</span>
                    )}
                </Button>
            </div>

        </aside>
    )
}