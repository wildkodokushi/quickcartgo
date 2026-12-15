import { useEffect } from "react"
import { divIcon } from "leaflet"
import { MapContainer, Marker, TileLayer, ZoomControl, useMap, useMapEvents } from "react-leaflet"
import "leaflet/dist/leaflet.css"
import { DELIVERY_MINUTES } from "../../config"

export type LatLon = [number, number]

type AddressMapProps = {
    center: LatLon
    zoom: number
    marker: LatLon | null
    onPick: (lat: number, lon: number) => void
}

// divIcon вместо картинки: стандартные иконки Leaflet ломаются при сборке через Vite
const pinIcon = divIcon({
    className: 'map-pin',
    html: `<div class="map-pin__badge">${DELIVERY_MINUTES} минут</div><div class="map-pin__stem"></div>`,
    iconSize: [96, 54],
    iconAnchor: [48, 54],
})

function ClickHandler({ onPick }: Pick<AddressMapProps, 'onPick'>) {
    useMapEvents({
        click: (e) => onPick(e.latlng.lat, e.latlng.lng),
    })

    return null
}

function ViewController({ center, zoom }: Pick<AddressMapProps, 'center' | 'zoom'>) {
    const map = useMap()
    const [lat, lon] = center

    useEffect(() => {
        map.flyTo([lat, lon], zoom, { duration: 0.6 })
    }, [map, lat, lon, zoom])

    // контейнер появляется вместе с анимацией модалки, поэтому размер нужно пересчитать
    useEffect(() => {
        const timer = setTimeout(() => map.invalidateSize(), 350)

        return () => clearTimeout(timer)
    }, [map])

    return null
}

export default function AddressMap({ center, zoom, marker, onPick }: AddressMapProps) {
    return (
        <MapContainer
            center={center}
            zoom={zoom}
            zoomControl={false}
            className="h-full w-full"
        >
            <TileLayer
                url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors'
                maxZoom={19}
            />
            <ZoomControl position="bottomright" />
            <ViewController center={center} zoom={zoom} />
            <ClickHandler onPick={onPick} />

            {marker && (
                <Marker
                    position={marker}
                    icon={pinIcon}
                    draggable
                    eventHandlers={{
                        dragend: (e) => {
                            const { lat, lng } = e.target.getLatLng()
                            onPick(lat, lng)
                        },
                    }}
                />
            )}
        </MapContainer>
    )
}