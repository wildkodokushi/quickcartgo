import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { getAdminOrders, getAdminUsers, updateOrderStatus } from "../api/orders"
import { ORDER_STATUSES, ORDER_STATUS_LABELS, formatDate } from "../lib/orderStatus"
import { formatPrice } from "../lib/price"
import type { OrderStatus } from "../types/types"

type Tab = 'orders' | 'users'

export default function Dashboard() {
    const [tab, setTab] = useState<Tab>('orders')

    const queryClient = useQueryClient()

    const { data: orders, isLoading: isOrdersLoading } = useQuery({
        queryKey: ['orders', 'admin'],
        queryFn: getAdminOrders,
        enabled: tab === 'orders',
    })

    const { data: users, isLoading: isUsersLoading } = useQuery({
        queryKey: ['admin', 'users'],
        queryFn: getAdminUsers,
        enabled: tab === 'users',
    })

    const statusMutation = useMutation({
        mutationFn: ({ id, status }: { id: number; status: OrderStatus }) =>
            updateOrderStatus(id, status),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['orders', 'admin'] }),
    })

    return (
        <section className="flex flex-col gap-4">
            <div className="flex gap-2">
                {(['orders', 'users'] as Tab[]).map((item) => (
                    <button
                        key={item}
                        type="button"
                        onClick={() => setTab(item)}
                        className={`cursor-pointer rounded-full px-5 py-2 ${tab === item ? 'bg-accent text-white' : 'bg-surface'}`}
                    >
                        {item === 'orders' ? 'Заказы' : 'Пользователи'}
                    </button>
                ))}
            </div>

            {tab === 'orders' && (
                <>
                    {isOrdersLoading && <p>Загрузка...</p>}
                    {orders?.length === 0 && 
                        <div className="flex justify-center items-center h-[75vh]">
                            <p>Заказов пока нет</p>
                        </div>
                    }

                    <ul className="flex flex-col gap-3">
                        {orders?.map((order) => (
                            <li key={order.id} className="rounded-2xl bg-surface p-4">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <b>№{order.id} · {formatPrice(order.totalPrice)}</b>
                                    <select
                                        value={order.status}
                                        disabled={statusMutation.isPending}
                                        onChange={(e) =>
                                            statusMutation.mutate({ id: order.id, status: e.target.value as OrderStatus })
                                        }
                                        className="rounded-full bg-white px-3 py-1"
                                    >
                                        {ORDER_STATUSES.map((status) => (
                                            <option key={status} value={status}>
                                                {ORDER_STATUS_LABELS[status]}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <p className="text-sm text-neutral-500">
                                    {formatDate(order.createdAt)} · {order.contact.name}, {order.contact.phone}
                                    {order.userId === null && ' · гость'}
                                </p>
                                <p className="text-sm">
                                    {order.address.city}, {order.address.street}
                                    {order.address.apartment && `, кв. ${order.address.apartment}`}
                                </p>
                                <p className="mt-1 text-sm text-neutral-600">
                                    {order.items.map((item) => `${item.title} × ${item.quantity}`).join(', ')}
                                </p>
                            </li>
                        ))}
                    </ul>
                </>
            )}

            {tab === 'users' && (
                <>
                    {isUsersLoading && <p>Загрузка...</p>}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="text-neutral-500">
                                    <th className="p-2">ID</th>
                                    <th className="p-2">Имя</th>
                                    <th className="p-2">Логин</th>
                                    <th className="p-2">Роль</th>
                                    <th className="p-2">Заказов</th>
                                    <th className="p-2">Создан</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users?.map((user) => (
                                    <tr key={user.id} className="border-t border-surface">
                                        <td className="p-2">{user.id}</td>
                                        <td className="p-2">{user.firstname} {user.lastname}</td>
                                        <td className="p-2">{user.username}</td>
                                        <td className="p-2">{user.role}</td>
                                        <td className="p-2">{user.ordersCount}</td>
                                        <td className="p-2">{user.createdAt && formatDate(user.createdAt)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </section>
    )
}