import { useNavigate } from "react-router"
import { useOrderStore } from "../store/useOrderStore"
import { Button } from "./Button"
import CartDrawer from "./CartDrawler"
import OrderCompositionList from "./OrderCompositionList"
import { useUiStore } from "../store/useUiStore"

export default function OrderComposition() {
    const navigate = useNavigate()

    const { openCart } = useUiStore()
    const composition = useOrderStore((state) => state.composition)

    const items = Object.values(composition)

    const totalPrice = (items.reduce((sum, item) => sum + item.price * item.count, 0)).toFixed(0)

    return (
        <aside className="panel hidden flex-col overflow-y-auto p-6 xl:flex">

            <OrderCompositionList />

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
                    onClick={openCart}
                    disabled={items.length === 0 ? true : false}
                >
                    {items.length === 0 ? (
                        <span>Заказ от $50</span>
                    ) : (
                        <span>Продолжить</span>
                    )}
                </Button>
            </div>

        </aside>
    )
}