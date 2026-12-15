import { Outlet, useLocation } from "react-router"
import { useQuery } from "@tanstack/react-query"
import Header from "../layout/Header"
import Filter from "./Filter"
import CartPanel from "./CartPanel"
import ProductsPage from "./ProductsPage"
import { getMe } from "../api/auth"
import { useAuthStore } from "../store/useAuthStore"

export default function App() {
    const token = useAuthStore((state) => state.token)

    const { pathname } = useLocation()
    const isAdminArea = pathname.startsWith('/admin')

    useQuery({
        queryKey: ['me', token],
        queryFn: getMe,
        enabled: Boolean(token),
        retry: false,
        staleTime: 1000 * 60 * 5,
    })

    return (
        <>
            <Header />
            {isAdminArea ? (
                <div className="px-4 py-4 text-neutral-900">
                    <main className="mx-auto min-h-[calc(100dvh-7rem)] max-w-285 rounded-2xl bg-white p-4">
                        <Outlet />
                    </main>
                </div>
            ) : (
                <>
                    <div className="app-grid px-4 py-4 text-neutral-900">
                        <Filter />
                        <main className="min-h-[calc(100dvh-7rem)] rounded-2xl bg-white">
                            <div className="p-4">
                                <ProductsPage />
                            </div>
                        </main>
                        <CartPanel />
                    </div>
                    <Outlet />
                </>
            )}
        </>
    )
}