import { Outlet, useLocation } from "react-router";
import Header from "../layout/Header";
import Filter from "./Filter";
import CartPanel from "./CartPanel";
import ProfileDrawer from "./ProfileDrawler";
import CheckoutDrawer from "./CheckoutDrawer";

const FULL_WIDTH_ROUTES = [
    '/login',
    '/register',
    '/admin'
]

export default function App() {
    const { pathname } = useLocation()
    const isFullWidth = FULL_WIDTH_ROUTES.some((route) => pathname.startsWith(route))

    return (
        <>
            <Header />
            <div className={`
                    app-grid px-4 py-4 text-neutral-900
                    ${isFullWidth ? 'app-grid--full' : ''}
                `}
            >
                {!isFullWidth && <Filter />}
                <main className="min-h-[calc(100dvh-7rem)] rounded-2xl bg-white">
                    <div className="p-4">
                        <Outlet />
                    </div>
                </main>
                {!isFullWidth && <CartPanel />}
                <ProfileDrawer />
                <CheckoutDrawer />
            </div>
        </>
    )
}