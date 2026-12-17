import { useCallback, useEffect, useRef, useState } from "react"
import AddressMap, { type LatLon } from "./AddressMap"
import CityCard from "./CityCard"
import { Button } from "../Button"
import { LocateIcon } from "../../ui/icons"
import { reverseGeocode } from "../../api/geo"
import { DEFAULT_MAP_CENTER } from "../../config"
import { emptyAddress, selectHasAddress, useDeliveryStore } from "../../store/useDeliveryStore"
import { selectTotalCount, selectTotalPrice, useOrderStore } from "../../store/useOrderStore"
import { useOverlay } from "../../hooks/useOverlay"
import { formatPrice } from "../../lib/price"
import type { DeliveryAddress } from "../../types/types"

type Candidate = {
    city: string
    street: string
    lat: number
    lon: number
}

type View = {
    center: LatLon
    zoom: number
}

const coordsKey = (lat: number | null, lon: number | null) => `${lat}|${lon}`

const viewFor = (address: DeliveryAddress): View =>
    address.lat !== null && address.lon !== null
        ? { center: [address.lat, address.lon], zoom: address.street ? 16 : 11 }
        : { center: DEFAULT_MAP_CENTER, zoom: 10 }

// Панель для гостей вместо корзины: двигаете карту, пин в центре, адрес определяется сам
export default function MapPanel() {
    const address = useDeliveryStore((state) => state.address)
    const setAddress = useDeliveryStore((state) => state.setAddress)
    const hasAddress = useDeliveryStore(selectHasAddress)

    const totalPrice = useOrderStore(selectTotalPrice)
    const totalCount = useOrderStore(selectTotalCount)

    const { open } = useOverlay()

    const [view, setView] = useState<View>(() => viewFor(address))
    const [syncedKey, setSyncedKey] = useState(() => coordsKey(address.lat, address.lon))
    const [candidate, setCandidate] = useState<Candidate | null>(null)
    const [isResolving, setIsResolving] = useState(false)
    const [error, setError] = useState('')

    const controller = useRef<AbortController | null>(null)

    useEffect(() => () => controller.current?.abort(), [])

    // Адрес или город изменили снаружи (модалка, карточка города): карта летит туда
    const storeKey = coordsKey(address.lat, address.lon)

    if (storeKey !== syncedKey) {
        setSyncedKey(storeKey)
        setView(viewFor(address))
        setCandidate(null)
        setError('')
    }

    const resolvePoint = useCallback(async (lat: number, lon: number) => {
        controller.current?.abort()

        const current = new AbortController()
        controller.current = current

        setIsResolving(true)
        setError('')

        try {
            const place = await reverseGeocode(lat, lon, current.signal)

            setCandidate({ city: place.city ?? address.city, street: place.street, lat, lon })

            if (!place.street) {
                setError('Здесь нет адреса — сдвиньте карту ближе к дому')
            }
        } catch (err) {
            if (!current.signal.aborted) {
                setError(err instanceof Error ? err.message : 'Не удалось определить адрес')
            }
        } finally {
            if (!current.signal.aborted) setIsResolving(false)
        }
    }, [address.city])

    const handleLocate = () => {
        if (!navigator.geolocation) {
            setError('Геолокация недоступна в этом браузере')
            return
        }

        navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
                setView({ center: [coords.latitude, coords.longitude], zoom: 17 })
                void resolvePoint(coords.latitude, coords.longitude)
            },
            () => setError('Не удалось получить ваше местоположение'),
            { enableHighAccuracy: true, timeout: 10000 }
        )
    }

    const isSaved = hasAddress
        && candidate !== null
        && candidate.street === address.street
        && candidate.city === address.city

    const canConfirm = Boolean(candidate?.city && candidate.street) && !isSaved && !isResolving

    const handleConfirm = () => {
        if (!candidate || !canConfirm) return

        setSyncedKey(coordsKey(candidate.lat, candidate.lon))
        setAddress({
            ...emptyAddress,
            city: candidate.city,
            street: candidate.street,
            lat: candidate.lat,
            lon: candidate.lon,
        })
    }

    const showAddressBlock = isResolving || candidate !== null || error !== ''
    const showCard = showAddressBlock || totalCount > 0

    return (
        <aside className="panel hidden overflow-hidden xl:block">
            <div className="absolute inset-0">
                <AddressMap
                    center={view.center}
                    zoom={view.zoom}
                    onPick={(lat, lon) => void resolvePoint(lat, lon)}
                />
            </div>

            <CityCard />

            <button
                type="button"
                onClick={handleLocate}
                aria-label="Определить моё местоположение"
                className="absolute bottom-27 right-2.5 z-1000 flex size-8.5 cursor-pointer items-center justify-center rounded-sm border-2 border-black/20 bg-white hover:bg-neutral-100"
            >
                <LocateIcon className="size-4" />
            </button>

            {showCard && (
                <div className="absolute bottom-7 left-3 right-14 z-1000 flex flex-col gap-2 rounded-2xl bg-white p-3 shadow-lg">
                    {showAddressBlock && (
                        <>
                            <div className="min-w-0 px-1">
                                <p className="truncate font-semibold">
                                    {isResolving
                                        ? 'Определяем адрес...'
                                        : candidate?.street || 'Адрес не найден'}
                                </p>
                                {!isResolving && candidate?.street && candidate.city && (
                                    <p className="truncate text-sm text-neutral-500">{candidate.city}</p>
                                )}
                                {error && <p className="text-sm text-red-700">{error}</p>}
                            </div>

                            <Button
                                variant="secondary"
                                className="w-full py-3 text-base font-semibold text-white"
                                onClick={handleConfirm}
                                disabled={!canConfirm}
                            >
                                {isSaved ? 'Адрес сохранён' : 'Да, всё верно'}
                            </Button>
                        </>
                    )}

                    {totalCount > 0 && (
                        <Button
                            className="w-full py-3 text-base font-semibold"
                            onClick={() => open('/checkout')}
                        >
                            Корзина · {formatPrice(totalPrice)}
                        </Button>
                    )}
                </div>
            )}
        </aside>
    )
}