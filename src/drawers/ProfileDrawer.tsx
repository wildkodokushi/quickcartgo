import { Link } from "react-router"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import Drawer from "../components/Drawer"
import { Button } from "../components/Button"
import { getMyOrders } from "../api/orders"
import { useAuthStore } from "../store/useAuthStore"
import { selectHasAddress, useDeliveryStore } from "../store/useDeliveryStore"
import { useOverlay } from "../hooks/useOverlay"
import { formatPrice } from "../lib/price"
import { ORDER_STATUS_LABELS, formatDate } from "../lib/orderStatus"

export default function ProfileDrawer() {
    const user = useAuthStore((state) => state.user)
    const logout = useAuthStore((state) => state.logout)

    const address = useDeliveryStore((state) => state.address)
    const hasAddress = useDeliveryStore(selectHasAddress)

    const queryClient = useQueryClient()
    const { open, close } = useOverlay()

    const { data: orders, isLoading, isError } = useQuery({
        queryKey: ['orders', 'my'],
        queryFn: getMyOrders,
        enabled: Boolean(user),
    })

    const handleLogout = () => {
        logout()
        queryClient.removeQueries({ queryKey: ['orders'] })
        close()
    }

    if (!user) return null

    return (
        <Drawer onClose={close} title="Профиль">
            <div className="flex flex-col gap-4 h-full">
                <div className="rounded-2xl bg-white p-4">
                    <h2 className="text-xl">{user.firstname} {user.lastname}</h2>
                    <p className="text-neutral-500">@{user.username}</p>
                    {user.role === 'admin' && (
                        <Link
                            to="/admin"
                            className="mt-2 inline-block rounded-full bg-accent px-4 py-1 text-sm text-white"
                        >
                            Панель администратора
                        </Link>
                    )}
                </div>

                <div className="flex items-center justify-between gap-3 rounded-2xl bg-white p-4">
                    <div className="min-w-0">
                        <h2 className="text-base">Адрес доставки</h2>
                        <p className="truncate text-neutral-500">
                            {hasAddress ? `${address.city}, ${address.street}` : 'Не указан'}
                        </p>
                    </div>
                    <Button
                        className="shrink-0 px-4 text-sm"
                        onClick={() => open('/address')}
                    >
                        {hasAddress ? 'Изменить' : 'Указать'}
                    </Button>
                </div>

                <div className="rounded-2xl bg-white p-4">
                    <h2 className="mb-3 text-base">Мои заказы</h2>

                    {isLoading && <p className="text-neutral-500">Загрузка...</p>}
                    {isError && <p className="text-red-700">Не удалось загрузить заказы</p>}
                    {orders?.length === 0 && <p className="text-neutral-500">Заказов пока нет</p>}

                    <ul className="flex flex-col gap-3">
                        {orders?.map((order) => (
                            <li key={order.id} className="rounded-xl bg-surface p-3 text-sm">
                                <div className="flex justify-between">
                                    <b>Заказ №{order.id}</b>
                                    <span>{formatPrice(order.totalPrice)}</span>
                                </div>
                                <div className="flex justify-between text-neutral-500">
                                    <span>{formatDate(order.createdAt)}</span>
                                    <span>{ORDER_STATUS_LABELS[order.status]}</span>
                                </div>
                                <p className="mt-1 line-clamp-2 text-neutral-600">
                                    {order.items.map((item) => `${item.title} × ${item.quantity}`).join(', ')}
                                </p>
                            </li>
                        ))}
                    </ul>
                </div>

                <Button
                    variant="danger"
                    className="w-full text-white mt-auto"
                    onClick={handleLogout}
                >
                    Выйти
                </Button>
            </div>
        </Drawer>
    )
}