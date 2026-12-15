import { Link, useLocation } from "react-router"
import Search from "../components/Search"
import { Button } from "../components/Button"
import Logo from "../components/Logo"
import { useAuthStore } from "../store/useAuthStore"
import { useOverlay } from "../hooks/useOverlay"

export default function Header() {
    const isAuth = useAuthStore((state) => Boolean(state.user))

    const { open, search } = useOverlay()
    const { pathname } = useLocation()

    const isAdminArea = pathname.startsWith('/admin')

    return (
        <header className="sticky top-0 z-40 bg-white rounded-b-2xl">
            <div className="app-grid app-grid--header items-center px-4 py-2.5">
                <Logo />
                {isAdminArea ? <span /> : <Search />}
                <div className="flex h-14 items-center justify-end gap-2">
                    {isAuth ? (
                        <Button
                            onClick={() => open('/profile')}
                            variant="primary"
                            className="w-full h-full shrink-0 px-5 text-sm font-semibold text-black"
                        >
                            Профиль
                        </Button>
                    ) : (
                        <Link
                            to={{ pathname: '/login', search }}
                            className="flex w-full h-full shrink-0 justify-center items-center rounded-full bg-accent px-5 font-semibold text-white transition-colors hover:bg-accent-dark"
                        >
                            Войти
                        </Link>
                    )}
                </div>
            </div>
        </header>
    )
}