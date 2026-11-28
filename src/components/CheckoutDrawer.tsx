import Drawer from "./Drawer"
import { Button } from "./Button"
import OrderCompositionList from "./OrderCompositionList"
import { useOrderStore } from "../store/useOrderStore"
import { useUiStore } from "../store/useUiStore"

const address = 'улица Баранова, 58'

const sectionStyles = 'bg-white p-4 rounded-2xl'

export default function CheckoutDrawer() {
    const {isCheckoutOpen, closeCheckout} = useUiStore()
    const composition = useOrderStore((state) => state.composition)

    const items = Object.values(composition)

    const totalPrice = (items.reduce((sum, item) => sum + item.price * item.count, 0)).toFixed(0)

    return (
        <Drawer
            isOpen={isCheckoutOpen}
            onClose={closeCheckout}
        >
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-black">{address}</h1>
                <Button
                    className="bg-white"
                    onClick={closeCheckout}
                >
                    <svg xmlns="http://w3.org" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </Button>
            </div>

            <div className="mt-5 flex flex-col gap-4">
                <div className={`${sectionStyles}`}>
                    <OrderCompositionList />
                </div>
                <div className={`${sectionStyles}`}>
                    <h2>Скидки и выгода</h2>
                </div>
                <div className={`${sectionStyles}`}>
                    <h2>Добавить к заказу?</h2>
                </div>
                <div className={`${sectionStyles} flex flex-col gap-5`}>
                    <div className="flex items-center justify-between">
                        <span>Итого</span>
                        <span>${totalPrice}</span>
                    </div>
                    <Button
                        variant='secondary'
                        className="text-white flex flex-col text-2xl w-full"
                    >
                        Продолжить
                        <code className="text-sm">К адресу и оплате</code>
                    </Button>
                </div>
            </div>
        </Drawer>
    )
}