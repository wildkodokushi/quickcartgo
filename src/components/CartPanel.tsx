import { selectTotalPrice, useOrderStore, selectTotalCount } from "../store/useOrderStore"
import { selectHasAddress, useDeliveryStore } from "../store/useDeliveryStore"
import { Button } from "./Button"
import OrderCompositionList from "./OrderCompositionList"
import { useOverlay } from "../hooks/useOverlay"
import { formatPrice } from "../lib/price"
import { MIN_ORDER_SUM } from "../config"
import { useLocation } from "react-router"
import { CartIcon, PinIcon } from "../ui/icons"

export default function CartPanel() {
    const { open } = useOverlay()
    const isEmpty = useOrderStore((state) => Object.keys(state.composition).length === 0)
    const totalPrice = useOrderStore(selectTotalPrice)

    const street = useDeliveryStore((state) => state.address.street)
    const hasAddress = useDeliveryStore(selectHasAddress)
    const cartCount = useOrderStore(selectTotalCount)

    const {pathname} = useLocation()

    const isAdminArea = pathname.startsWith('/admin')

    const belowMinimum = totalPrice < MIN_ORDER_SUM

    const buttonLabel = isEmpty
        ? `Заказ от ${formatPrice(MIN_ORDER_SUM)}`
        : belowMinimum
            ? `Ещё ${formatPrice(MIN_ORDER_SUM - totalPrice)} до заказа`
            : 'Продолжить'

    return (
        <aside className="panel hidden flex-col overflow-y-auto p-6 xl:flex">

            {!isAdminArea && (
                <>
                    <Button
                        onClick={() => open('/address')}
                        aria-label="Адрес доставки"
                        className="flex max-h-max min-w-0 items-center gap-2 px-4 text-sm font-semibold xl:flex-1"
                    >
                        <PinIcon className="size-5 shrink-0" />
                        <span className="hidden truncate xl:inline">
                            {hasAddress ? street : 'Укажите адрес'}
                        </span>
                    </Button>
                    <Button
                        onClick={() => open('/checkout')}
                        aria-label="Корзина"
                        className="relative flex h-full items-center px-4 xl:hidden"
                    >
                        <CartIcon className="size-5" />
                        {cartCount > 0 && (
                            <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-accent px-1 text-center text-xs text-white">
                                {cartCount}
                            </span>
                        )}
                    </Button>
                </>
            )}

            <div className="overflow-y-scroll scrollbar-none relative pt-5">
                <OrderCompositionList />
                <div className="sticky bottom-0 bg-linear-to-t from-white via-white/80 to-transparent w-full h-24 pointer-events-none"></div>
            </div>

            <div className="mt-auto flex flex-col items-center gap-3">
                {!isEmpty && (
                    <div className="flex flex-col items-center gap-1">
                        <span>Итого</span>
                        <h3>{formatPrice(totalPrice)}</h3>
                    </div>
                )}
                <Button
                    variant='secondary'
                    className="w-full text-white"
                    onClick={() => open('/checkout')}
                    disabled={isEmpty || belowMinimum}
                >
                    <span>{buttonLabel}</span>
                </Button>
            </div>

        </aside>
    )
}