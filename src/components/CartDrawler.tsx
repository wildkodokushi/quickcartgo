import { useNavigate } from "react-router"
import { useOrderStore } from "../store/useOrderStore"
import { useUiStore } from "../store/useUiStore"
import OrderCompositionList from "./OrderCompositionList"
import Drawer from "./Drawler"

export default function CartDrawer() {
    const { isCartOpen, closeCart } = useUiStore()

    const composition = useOrderStore((state) => state.composition)
    const createOrder = useOrderStore((state) => state.createOrder)

    const navigate = useNavigate()

    const handleCheckout = () => {
        createOrder()
        closeCart()
        navigate('/products')
    }

    return (
        <Drawer
            isOpen={isCartOpen}
            onClose={closeCart}
        >
            <div>
                <OrderCompositionList />
            </div>
        </Drawer>
    )
}