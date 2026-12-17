import { lazy, Suspense } from "react"

const MapPanel = lazy(() => import("./MapPanel"))

export default function MapPanelLazy() {
    return (
        <Suspense fallback={<aside className="panel hidden xl:block" />}>
            <MapPanel />
        </Suspense>
    )
}