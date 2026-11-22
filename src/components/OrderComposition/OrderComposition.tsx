import { useOrderStore } from "../../store/useOrderStore"
import { Button } from "../Button"
import Counter from "../Counter"
import styles from './OrderComposition.module.scss'

export default function OrderComposition() {
    const composition = useOrderStore((state) => state.composition)
    const removeItem = useOrderStore((state) => state.removeItem)
    const clearComposition = useOrderStore((state) => state.clearComposition)
    const createOrder = useOrderStore((state) => state.createOrder)

    const items = Object.values(composition)

    const totalPrice = (items.reduce((sum, item) => sum + item.price * item.count, 0)).toFixed(0)

    return (
        <aside className="sticky top-10 h-[calc(100dvh-6rem)] w-100 min-h-0 rounded-2xl flex-shrink-0 bg-white !p-6 hidden xl:flex flex-col">
            {items.length > 0 && (
                <Button
                    variant='danger'
                    className="w-full text-white"
                    onClick={() => clearComposition()}
                >
                    Clear
                </Button>
            )}
            <ul className="grid grid-cols-1 gap-2.5 !mt-5">
                {items.map((item) => 
                    <li 
                        key={item.id}
                        className="flex gap-2 relative"
                    >
                        <div className="max-w-[83px] bg-[#f4f4f4] rounded-xl">
                            <img src={item.image} alt="" />
                        </div>
                        <div className="flex flex-col justify-between !p-[5px] w-full">
                            <p>
                                {item.title}
                            </p>
                            <div className="flex justify-between items-center">
                                <Counter product={item} showCount />
                                <h3>{`$${(item.price).toFixed(0)}`}</h3>
                            </div>
                        </div>
                        <button
                            onClick={() => removeItem(item.id)}
                            className={`
                                absolute right-[5px] top-[5px] cursor-pointer hover:bg-[#f4f4f4] !px-2 rounded-xl
                                ${styles.button}
                            `}
                        >
                            <span className="flex rotate-[45deg] text-xl">
                                +
                            </span>
                        </button>
                    </li>
                )}
            </ul>
            <div className="!mt-auto flex flex-col items-center gap-3">
                {items.length > 0 && (
                    <div className="flex flex-col gap-1 items-center">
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
                        <span>Доставка 30 минут</span>
                    ) : (
                        <span>Continue</span>
                    )}
                </Button>
            </div>
        </aside>
    )
}