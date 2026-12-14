import { useOrderStore } from "../store/useOrderStore"
import { Button } from "./Button"
import OrderCompositionList from "./OrderCompositionList"
import { useUiStore } from "../store/useUiStore"

export default function OrderComposition() {
    const openCheckout = useUiStore((state) => state.openCheckout)
    const composition = useOrderStore((state) => state.composition)

    const items = Object.values(composition)

    const totalPrice = (items.reduce((sum, item) => sum + item.price * item.count, 0)).toFixed(0)

    return (
        <aside className="panel hidden flex-col overflow-y-auto p-6 xl:flex">

            <div className="overflow-y-scroll scrollbar-none relative">
                <OrderCompositionList />
                <div className="sticky bottom-0 bg-linear-to-t from-white via-white/80 to-transparent w-full h-24 pointer-events-none"></div>
            </div>

            <div className="mt-auto flex flex-col items-center gap-3">
                {items.length > 0 && (
                    <div className="flex flex-col items-center gap-1">
                        <span>Итого</span>
                        <h3>{`$${totalPrice}`}</h3>
                    </div>
                )}
                <Button
                    variant='secondary'
                    className="w-full text-white"
                    onClick={openCheckout}
                    disabled={items.length === 0}
                >
                    <span>
                        {items.length === 0 ? 'Заказ от $50' : 'Продолжить'}
                    </span>
                </Button>
            </div>

        </aside>
    )
}