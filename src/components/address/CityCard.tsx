import { Button } from "../Button"
import { ChevronDownIcon, PinIcon } from "../../ui/icons"
import { DEFAULT_CITY } from "../../lib/cities"
import { emptyAddress, selectHasAddress, useDeliveryStore } from "../../store/useDeliveryStore"
import { useOverlay } from "../../hooks/useOverlay"

const cardStyles = 'absolute inset-x-3 top-3 z-1000 rounded-[28px] bg-white p-5 shadow-lg'

export default function CityCard() {
    const address = useDeliveryStore((state) => state.address)
    const setAddress = useDeliveryStore((state) => state.setAddress)
    const hasAddress = useDeliveryStore(selectHasAddress)

    const { open } = useOverlay()

    const openCityList = () => open('/address', { state: { step: 'city' } })

    const confirmDefaultCity = () => {
        setAddress({
            ...emptyAddress,
            city: DEFAULT_CITY.name,
            lat: DEFAULT_CITY.lat,
            lon: DEFAULT_CITY.lon,
        })
    }

    if (hasAddress) {
        return (
            <Button
                onClick={() => open('/address')}
                aria-label="Адрес доставки"
                className="absolute inset-x-3 top-3 z-1000 flex min-w-0 items-center gap-2 bg-white px-4 text-sm font-semibold shadow-md hover:bg-white"
            >
                <PinIcon className="size-5 shrink-0" />
                <span className="truncate">{address.street}</span>
            </Button>
        )
    }

    if (address.city) {
        return (
            <div className={cardStyles}>
                <button
                    type="button"
                    onClick={openCityList}
                    className="flex cursor-pointer items-center gap-1 text-[22px] font-extrabold leading-tight"
                >
                    {address.city}
                    <ChevronDownIcon className="size-5 text-neutral-400" />
                </button>
                <p className="mt-2 text-[15px] font-semibold leading-snug text-neutral-400">
                    Выберите адрес, и покажем товары и акции, которые точно доступны
                </p>
                <Button
                    variant="secondary"
                    className="mt-4 px-5 py-2.5 text-base font-semibold text-white"
                    onClick={() => open('/address')}
                >
                    Выбрать адрес
                </Button>
            </div>
        )
    }

    return (
        <div className={cardStyles}>
            <h2 className="text-[22px] font-extrabold leading-tight">
                Ваш город {DEFAULT_CITY.name}?
            </h2>
            <p className="mt-2 text-[15px] font-semibold leading-snug text-neutral-400">
                Товары и акции зависят от адреса
            </p>
            <div className="mt-4 flex gap-2">
                <Button
                    variant="secondary"
                    className="px-5 py-2.5 !text-base font-semibold text-white"
                    onClick={confirmDefaultCity}
                >
                    Да, верно
                </Button>
                <Button
                    className="px-5 py-2.5 !text-base font-semibold"
                    onClick={openCityList}
                >
                    Нет, другой
                </Button>
            </div>
        </div>
    )
}