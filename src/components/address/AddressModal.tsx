import { useCallback, useEffect, useRef, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { useLocation } from "react-router"
import Modal from "../Modal"
import { Button } from "../Button"
import TextField from "../../ui/TextField"
import { BackIcon, CloseIcon, LocateIcon } from "../../ui/icons"
import AddressMap, { type LatLon } from "./AddressMap"
import { reverseGeocode, searchAddresses, searchCities, type City } from "../../api/geo"
import { POPULAR_CITIES } from "../../lib/cities"
import { DEFAULT_MAP_CENTER } from "../../config"
import useDebounce from "../../hooks/useDebounce"
import { useOverlay } from "../../hooks/useOverlay"
import { emptyAddress, useDeliveryStore } from "../../store/useDeliveryStore"
import type { DeliveryAddress } from "../../types/types"

type Step = 'city' | 'details'

type View = {
    center: LatLon
    zoom: number
}

export default function AddressModal() {
    const { close } = useOverlay()
    const location = useLocation()

    const savedAddress = useDeliveryStore((state) => state.address)
    const setAddress = useDeliveryStore((state) => state.setAddress)

    const [draft, setDraft] = useState<DeliveryAddress>(savedAddress)
    const [step, setStep] = useState<Step>(
        location.state?.step === 'city' || !savedAddress.city ? 'city' : 'details'
    )
    const [cityQuery, setCityQuery] = useState('')
    const [isTyping, setIsTyping] = useState(false)
    const [isResolving, setIsResolving] = useState(false)
    const [geoError, setGeoError] = useState('')

    const [view, setView] = useState<View>(() =>
        savedAddress.lat !== null && savedAddress.lon !== null
            ? { center: [savedAddress.lat, savedAddress.lon], zoom: savedAddress.street ? 17 : 12 }
            : { center: DEFAULT_MAP_CENTER, zoom: 10 }
    )

    const reverseController = useRef<AbortController | null>(null)

    const debouncedCity = useDebounce(cityQuery.trim(), 600)
    const debouncedStreet = useDebounce(draft.street.trim(), 600)

    const { data: foundCities, isFetching: isFetchingCities, isError: isCitiesError } = useQuery({
        queryKey: ['geo', 'cities', debouncedCity],
        queryFn: ({ signal }) => searchCities(debouncedCity, signal),
        enabled: step === 'city' && debouncedCity.length >= 2,
        staleTime: 1000 * 60 * 10,
        retry: false,
    })

    const { data: suggestions, isFetching: isFetchingStreets } = useQuery({
        queryKey: ['geo', 'streets', draft.city, debouncedStreet],
        queryFn: ({ signal }) =>
            searchAddresses(
                { name: draft.city, lat: view.center[0], lon: view.center[1] },
                debouncedStreet,
                signal
            ),
        enabled: step === 'details' && isTyping && debouncedStreet.length >= 3,
        staleTime: 1000 * 60 * 10,
        retry: false,
    })

    useEffect(() => () => reverseController.current?.abort(), [])

    const cities = cityQuery.trim().length >= 2 ? (foundCities ?? []) : POPULAR_CITIES

    const pickCity = (city: City) => {
        if (!savedAddress.street) {
            setAddress({ ...emptyAddress, city: city.name, lat: city.lat, lon: city.lon })
        }

        setDraft((prev) => ({
            ...prev,
            city: city.name,
            street: '',
            lat: city.lat,
            lon: city.lon,
        }))
        setView({ center: [city.lat, city.lon], zoom: 12 })
        setCityQuery('')
        setIsTyping(false)
        setStep('details')
    }

    const resolvePoint = useCallback(async (lat: number, lon: number) => {
        reverseController.current?.abort()

        const controller = new AbortController()
        reverseController.current = controller

        setDraft((prev) => ({ ...prev, lat, lon }))
        setGeoError('')
        setIsTyping(false)
        setIsResolving(true)

        try {
            const place = await reverseGeocode(lat, lon, controller.signal)

            setDraft((prev) => ({
                ...prev,
                street: place.street,
                city: place.city ?? prev.city,
            }))
            setStep('details')

            if (!place.street) {
                setGeoError('Не нашли адрес в этой точке — введите улицу и дом вручную')
            }
        } catch (err) {
            if (!controller.signal.aborted) {
                setGeoError(err instanceof Error ? err.message : 'Не удалось определить адрес')
            }
        } finally {
            if (!controller.signal.aborted) setIsResolving(false)
        }
    }, [])

    const handleMapPick = (lat: number, lon: number) => {
        if (step === 'details') void resolvePoint(lat, lon)
    }

    const handleLocate = () => {
        if (!navigator.geolocation) {
            setGeoError('Геолокация недоступна в этом браузере')
            return
        }

        navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
                setView({ center: [coords.latitude, coords.longitude], zoom: 17 })
                void resolvePoint(coords.latitude, coords.longitude)
            },
            () => setGeoError('Не удалось получить ваше местоположение'),
            { enableHighAccuracy: true, timeout: 10000 }
        )
    }

    const pickSuggestion = (street: string, lat: number, lon: number) => {
        setDraft((prev) => ({ ...prev, street, lat, lon }))
        setView({ center: [lat, lon], zoom: 17 })
        setIsTyping(false)
        setGeoError('')
    }

    const updateField = (field: keyof DeliveryAddress, value: string) => {
        setDraft((prev) => ({ ...prev, [field]: value }))
    }

    const canSave = Boolean(draft.city && draft.street.trim())

    const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()

        if (!canSave) return

        setAddress({
            ...draft,
            street: draft.street.trim(),
            apartment: draft.apartment.trim(),
            floor: draft.floor.trim(),
            entrance: draft.entrance.trim(),
            intercom: draft.intercom.trim(),
            comment: draft.comment.trim(),
        })
        close()
    }

    return (
        <Modal onClose={close}>
            <div className="flex h-full flex-col md:flex-row">
                <div className="relative h-56 shrink-0 p-3 md:h-full md:flex-1 md:pr-0">
                    <div className="h-full overflow-hidden rounded-2xl">
                        <AddressMap
                            center={view.center}
                            zoom={view.zoom}
                            showPin={step === 'details'}
                            onPick={handleMapPick}
                        />
                    </div>
                    <button
                        type="button"
                        onClick={handleLocate}
                        aria-label="Определить моё местоположение"
                        className="absolute right-6 top-6 z-1000 flex size-10 cursor-pointer items-center justify-center rounded-full bg-white shadow-md hover:bg-surface"
                    >
                        <LocateIcon className="size-5" />
                    </button>
                </div>

                <div className="flex min-h-0 flex-1 flex-col p-6 md:max-w-120">
                    <div className="flex items-center justify-between gap-3">
                        {step === 'details' && !savedAddress.city ? (
                            <Button
                                className="size-10 !p-0"
                                aria-label="Назад к выбору города"
                                onClick={() => setStep('city')}
                            >
                                <BackIcon className="mx-auto size-5" />
                            </Button>
                        ) : (
                            <span className="size-10" />
                        )}
                        <h1 className="text-lg font-bold">Добавить адрес</h1>
                        <Button
                            className="size-10 !p-0"
                            aria-label="Закрыть"
                            onClick={close}
                        >
                            <CloseIcon className="mx-auto size-5" />
                        </Button>
                    </div>

                    {step === 'city' ? (
                        <div className="mt-6 flex min-h-0 flex-1 flex-col gap-4">
                            <TextField
                                label="Город"
                                value={cityQuery}
                                autoFocus
                                onChange={(e) => setCityQuery(e.target.value)}
                            />

                            <ul className="scrollbar-none min-h-0 flex-1 overflow-y-auto">
                                {cities.map((city) => (
                                    <li key={city.label}>
                                        <button
                                            type="button"
                                            onClick={() => pickCity(city)}
                                            className="w-full cursor-pointer rounded-xl px-4 py-2.5 text-left font-semibold hover:bg-surface"
                                        >
                                            {city.label}
                                        </button>
                                    </li>
                                ))}
                                {isFetchingCities && (
                                    <li className="px-4 py-2.5 text-neutral-400">Ищем...</li>
                                )}
                                {!isFetchingCities && isCitiesError && (
                                    <li className="px-4 py-2.5 text-red-700">Не удалось выполнить поиск</li>
                                )}
                                {!isFetchingCities && !isCitiesError && cityQuery.trim().length >= 2 && cities.length === 0 && (
                                    <li className="px-4 py-2.5 text-neutral-400">Город не найден</li>
                                )}
                            </ul>
                        </div>
                    ) : (
                        <form
                            onSubmit={handleSave}
                            className="mt-6 flex min-h-0 flex-1 flex-col gap-3"
                        >
                            <div className="scrollbar-none px-0.5 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto">
                                <TextField
                                    label="Город"
                                    value={draft.city}
                                    readOnly
                                    className="cursor-pointer"
                                    onClick={() => setStep('city')}
                                />

                                <div className="relative">
                                    <TextField
                                        label="Улица и дом"
                                        value={draft.street}
                                        autoFocus={!draft.street}
                                        placeholder={isResolving ? 'Определяем адрес...' : ''}
                                        onChange={(e) => {
                                            updateField('street', e.target.value)
                                            setIsTyping(true)
                                        }}
                                    />
                                    {isTyping && debouncedStreet.length >= 3 && (isFetchingStreets || (suggestions?.length ?? 0) > 0) && (
                                        <ul className="absolute inset-x-0 top-full z-10 mt-1 max-h-60 overflow-y-auto rounded-2xl bg-white p-1 shadow-lg">
                                            {isFetchingStreets && (
                                                <li className="px-4 py-2 text-neutral-400">Ищем...</li>
                                            )}
                                            {!isFetchingStreets && suggestions?.map((item) => (
                                                <li key={`${item.street}-${item.lat}`}>
                                                    <button
                                                        type="button"
                                                        onClick={() => pickSuggestion(item.street, item.lat, item.lon)}
                                                        className="w-full cursor-pointer rounded-xl px-4 py-2 text-left hover:bg-surface"
                                                    >
                                                        {item.street}
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>

                                {geoError && <p className="px-2 text-sm text-red-700">{geoError}</p>}

                                <div className="mt-3 grid grid-cols-2 gap-3">
                                    <TextField
                                        label="Квартира/офис"
                                        value={draft.apartment}
                                        onChange={(e) => updateField('apartment', e.target.value)}
                                    />
                                    <TextField
                                        label="Этаж"
                                        value={draft.floor}
                                        onChange={(e) => updateField('floor', e.target.value)}
                                    />
                                    <TextField
                                        label="Подъезд"
                                        value={draft.entrance}
                                        onChange={(e) => updateField('entrance', e.target.value)}
                                    />
                                    <TextField
                                        label="Домофон"
                                        value={draft.intercom}
                                        onChange={(e) => updateField('intercom', e.target.value)}
                                    />
                                    <TextField
                                        label="Комментарий"
                                        wrapperClassName="col-span-2"
                                        value={draft.comment}
                                        maxLength={300}
                                        onChange={(e) => updateField('comment', e.target.value)}
                                    />
                                </div>
                            </div>

                            <Button
                                type="submit"
                                variant="secondary"
                                className="w-full py-4 font-semibold text-white"
                                disabled={!canSave}
                            >
                                Да, всё верно
                            </Button>
                        </form>
                    )}
                </div>
            </div>
        </Modal>
    )
}