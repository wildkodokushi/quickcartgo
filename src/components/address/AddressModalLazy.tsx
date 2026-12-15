import { lazy, Suspense } from "react"

const AddressModal = lazy(() => import("./AddressModal"))

export default function AddressModalLazy() {
    return (
        <Suspense fallback={null}>
            <AddressModal />
        </Suspense>
    )
}