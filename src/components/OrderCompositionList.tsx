import { Button } from "./Button"
import { useOrderStore } from "../store/useOrderStore"
import Counter from "./Counter"
import Image from "./Image"
import OrderCompositionEmpty from "./OrderCompositionEmpty"
import { useNavigate } from "react-router"

export default function OrderCompositionList() {
    const composition = useOrderStore((state) => state.composition)
    const removeItem = useOrderStore((state) => state.removeItem)
    const clearComposition = useOrderStore((state) => state.clearComposition)

    const items = Object.values(composition)

    const navigate = useNavigate()

    return (
        <>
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
                    {items.map((item) => {
                        const totalPriceProduct = (item.price * item.count).toFixed(0)

                        return (
                            <li 
                                key={item.id}
                                className="relative group"
                            >
                                <div className="flex gap-2">
                                    <div 
                                        className="max-w-20.75 aspect-square flex items-center rounded-xl bg-surface cursor-pointer"
                                        onClick={() => navigate(`product/${item.id}`)}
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
                                                {`$${totalPriceProduct}`}
                                            </h3>
                                        </div>
                                    </div>
                                </div>
                                <button
                                    onClick={() => removeItem(item.id)}
                                    className='absolute right-1.25 top-1.25 opacity-0 group-hover:opacity-100 cursor-pointer rounded-xl px-2 transition-colors hover:bg-surface'
                                >
                                    <span className="flex rotate-45 text-xl">
                                        +
                                    </span>
                                </button>
                            </li>
                        )
                    })}
                </ul>
            )}
        </>
    )
}