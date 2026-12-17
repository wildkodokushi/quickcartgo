import { useEffect, useRef, useState } from "react"
import { latLng, type LatLng } from "leaflet"
import { MapContainer, TileLayer, ZoomControl, useMap, useMapEvents } from "react-leaflet"
import "leaflet/dist/leaflet.css"
import { DELIVERY_MINUTES } from "../../config"

export type LatLon = [number, number]

type AddressMapProps = {
    center: LatLon
    zoom: number
    showPin?: boolean
    zoomPosition?: 'bottomright' | 'topright'
    onPick: (lat: number, lon: number) => void
}

// Движение меньше этого порога (например, просто зум) адрес заново не запрашивает
const PICK_THRESHOLD_METERS = 5

type TrackerProps = Pick<AddressMapProps, 'center' | 'zoom' | 'onPick'>

function CenterTracker({ center, zoom, onPick }: TrackerProps) {
    const map = useMap()
    const [lat, lon] = center
    const lastPicked = useRef<LatLng>(latLng(lat, lon))

    useEffect(() => {
        lastPicked.current = latLng(lat, lon)
        map.flyTo([lat, lon], zoom, { duration: 0.6 })
    }, [map, lat, lon, zoom])

    useEffect(() => {
        const timer = setTimeout(() => map.invalidateSize(), 350)

        return () => clearTimeout(timer)
    }, [map])

    useMapEvents({
        click: (e) => map.panTo(e.latlng),
        moveend: () => {
            const current = map.getCenter()

            if (map.distance(lastPicked.current, current) < PICK_THRESHOLD_METERS) return

            lastPicked.current = current
            onPick(current.lat, current.lng)
        },
    })

    return null
}

function CenterPin() {
    const [isMoving, setIsMoving] = useState(false)

    useMapEvents({
        movestart: () => setIsMoving(true),
        moveend: () => setIsMoving(false),
    })

    return (
        <div className="map-pin-anchor">
            <div className="map-pin" data-moving={isMoving}>
                <div className="map-pin__badge">{DELIVERY_MINUTES} минут</div>
                <div className="map-pin__stem" />
            </div>
            <div className="map-pin__dot" />
        </div>
    )
}

export default function AddressMap({
    center,
    zoom,
    showPin = true,
    zoomPosition = 'bottomright',
    onPick
}: AddressMapProps) {
    return (
        <MapContainer
            center={center}
            zoom={zoom}
            zoomControl={false}
            scrollWheelZoom="center"
            doubleClickZoom="center"
            touchZoom="center"
            className="h-full w-full"
        >
            <TileLayer
                url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors'
                maxZoom={19}
            />
            <ZoomControl position={zoomPosition} />
            <CenterTracker center={center} zoom={zoom} onPick={onPick} />
            {showPin && <CenterPin />}
        </MapContainer>
    )
}