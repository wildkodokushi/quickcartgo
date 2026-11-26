import Search from "../components/Search"
import { Button } from "../components/Button"
import Logo from "../components/Logo"
import { useNavigate } from "react-router"
import { useAuthStore } from "../store/useAuthStore"

export default function Header() {
    const isAuth = useAuthStore((state) => state.user)
    
    const navigate = useNavigate()

    const to = isAuth ? '/profile' : '/login'

    return (
        <header className="sticky top-0 z-40 bg-white rounded-b-2xl">
            <div className="app-grid items-center px-4 py-2.5">
                <Logo />
                <Search />
                <div className="hidden xl:flex items-center justify-end gap-2">
                    <Button
                        onClick={() => navigate(to)}
                        variant={isAuth ? "primary" : "secondary"}
                        className={`
                            px-5 h-14 text-sm font-semibold w-full
                            ${isAuth ? 'text-black' : 'text-white'}    
                        `}
                    >
                        {isAuth ? 'Профиль' : 'Войти'}
                    </Button>
                </div>
            </div>
        </header>
    )
}
