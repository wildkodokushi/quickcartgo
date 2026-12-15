import { useEffect, useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import Drawer from "../components/Drawer"
import { Button } from "../components/Button"
import OrderCompositionList from "../components/OrderCompositionList"
import TextField from "../ui/TextField"
import { createOrder } from "../api/orders"
import { useOrderStore, selectTotalPrice } from "../store/useOrderStore"
import { selectHasAddress, useDeliveryStore } from "../store/useDeliveryStore"
import { useAuthStore } from "../store/useAuthStore"
import { useOverlay } from "../hooks/useOverlay"
import { formatPrice } from "../lib/price"
import { DELIVERY_MINUTES, MIN_ORDER_SUM } from "../config"
import type { Order } from "../types/types"

const sectionStyles = 'rounded-2xl bg-white p-4'

const countDigits = (value: string) => value.replace(/\D/g, '').length

export default function CheckoutDrawer() {
    const { open, close } = useOverlay()
    const queryClient = useQueryClient()

    const user = useAuthStore((state) => state.user)

    const composition = useOrderStore((state) => state.composition)
    const clearComposition = useOrderStore((state) => state.clearComposition)
    const totalPrice = useOrderStore(selectTotalPrice)

    const address = useDeliveryStore((state) => state.address)
    const contact = useDeliveryStore((state) => state.contact)
    const setContact = useDeliveryStore((state) => state.setContact)
    const hasAddress = useDeliveryStore(selectHasAddress)

    const [placedOrder, setPlacedOrder] = useState<Order | null>(null)
    const [error, setError] = useState('')

    const items = Object.values(composition)

    useEffect(() => {
        if (user && !contact.name) {
            setContact({ name: user.firstname })
        }
    }, [user, contact.name, setContact])

    const mutation = useMutation({
        mutationFn: createOrder,
        onSuccess: (order) => {
            clearComposition()
            setPlacedOrder(order)
            queryClient.invalidateQueries({ queryKey: ['orders'] })
        },
        onError: (err) => setError(err.message),
    })

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setError('')

        if (!hasAddress) {
            setError('Укажите адрес доставки')
            return
        }

        if (!contact.name.trim()) {
            setError('Укажите, как к вам обращаться')
            return
        }

        if (countDigits(contact.phone) < 10) {
            setError('Укажите телефон для связи с курьером')
            return
        }

        if (totalPrice < MIN_ORDER_SUM) {
            setError(`Минимальная сумма заказа ${formatPrice(MIN_ORDER_SUM)}`)
            return
        }

        mutation.mutate({
            items: items.map((item) => ({ productId: item.id, quantity: item.count })),
            contact: { name: contact.name.trim(), phone: contact.phone.trim() },
            address,
        })
    }

    if (placedOrder) {
        return (
            <Drawer onClose={close} title={`Заказ №${placedOrder.id} оформлен`}>
                <div className="flex flex-col gap-4">
                    <div className={sectionStyles}>
                        <p>Привезём за {DELIVERY_MINUTES} минут по адресу:</p>
                        <p className="mt-1 font-semibold">
                            {placedOrder.address.city}, {placedOrder.address.street}
                        </p>
                        <p className="mt-3">Сумма заказа: <b>{formatPrice(placedOrder.totalPrice)}</b></p>
                    </div>
                    <Button
                        variant="secondary"
                        className="w-full text-white"
                        onClick={close}
                    >
                        Отлично
                    </Button>
                </div>
            </Drawer>
        )
    }

    const detailsLine = [
        address.apartment && `кв. ${address.apartment}`,
        address.entrance && `подъезд ${address.entrance}`,
        address.floor && `этаж ${address.floor}`,
        address.intercom && `домофон ${address.intercom}`,
    ].filter(Boolean).join(', ')

    return (
        <Drawer
            onClose={close}
            title={hasAddress ? address.street : 'Оформление заказа'}
            widthClassName="sm:w-[520px]"
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className={sectionStyles}>
                    <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                            <h2 className="text-base">Адрес доставки</h2>
                            {hasAddress ? (
                                <>
                                    <p className="truncate">{address.city}, {address.street}</p>
                                    {detailsLine && <p className="text-sm text-neutral-500">{detailsLine}</p>}
                                </>
                            ) : (
                                <p className="text-neutral-500">Адрес пока не указан</p>
                            )}
                        </div>
                        <Button
                            className="shrink-0 px-4 text-sm"
                            onClick={() => open('/address')}
                        >
                            {hasAddress ? 'Изменить' : 'Указать'}
                        </Button>
                    </div>
                </div>

                <div className={`${sectionStyles} flex flex-col gap-3`}>
                    <h2 className="text-base">Кому привезти</h2>
                    <TextField
                        label="Имя"
                        value={contact.name}
                        autoComplete="name"
                        onChange={(e) => setContact({ name: e.target.value })}
                    />
                    <TextField
                        label="Телефон"
                        type="tel"
                        value={contact.phone}
                        autoComplete="tel"
                        placeholder="+7"
                        onChange={(e) => setContact({ phone: e.target.value })}
                    />
                    {!user && (
                        <p className="px-2 text-sm text-neutral-500">
                            Заказ можно оформить без регистрации.{' '}
                            <button
                                type="button"
                                className="cursor-pointer text-accent hover:underline"
                                onClick={() => open('/login')}
                            >
                                Войти
                            </button>
                            , чтобы видеть историю заказов.
                        </p>
                    )}
                </div>

                <div className={sectionStyles}>
                    <OrderCompositionList showHeader={false} emptyClassName="h-48" />
                </div>

                <div className={`${sectionStyles} flex flex-col gap-4`}>
                    <div className="flex items-center justify-between">
                        <span>Итого</span>
                        <span className="font-bold">{formatPrice(totalPrice)}</span>
                    </div>

                    {error && <div className="text-red-700">{error}</div>}

                    <Button
                        type="submit"
                        variant="secondary"
                        className="w-full text-2xl text-white"
                        isLoading={mutation.isPending}
                        disabled={items.length === 0 || totalPrice < MIN_ORDER_SUM}
                    >
                        Оформить заказ
                    </Button>
                    {items.length > 0 && totalPrice < MIN_ORDER_SUM && (
                        <p className="text-center text-sm text-neutral-500">
                            Минимальная сумма заказа — {formatPrice(MIN_ORDER_SUM)}
                        </p>
                    )}
                </div>
            </form>
        </Drawer>
    )
}