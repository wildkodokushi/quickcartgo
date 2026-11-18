import { useOrder } from "../hooks/useOrder"
import { Button } from "./Button"

export default function Order() {
    const {orders} = useOrder()

    return (
        <aside className="sticky top-10 h-[calc(100dvh-5rem)] w-104 min-h-0 rounded-2xl flex-shrink-0 bg-white !p-6 hidden xl:flex flex-col">
            <ul>
                {orders.map((order) => 
                    <li key={order.id}>
                        <img src={order.image} alt="" />
                        {order.count}
                        {order.price}
                        {order.title}
                    </li>
                )}
            </ul>
            <Button
                variant='secondary'
                className="!mt-auto w-full text-white"
            >
                Continue
            </Button>
        </aside>
    )
}