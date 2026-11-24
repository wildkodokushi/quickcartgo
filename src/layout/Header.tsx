import Search from "../components/Search"
import { Button } from "../components/Button"
import Logo from "../components/Logo"
import { useNavigate } from "react-router"

export default function Header() {
    const navigate = useNavigate()

    return (
        <header className="sticky top-0 z-40 bg-white rounded-b-2xl">
            <div className="app-grid items-center px-4 py-2.5">
                <Logo />
                <Search />
                <div className="hidden xl:flex items-center justify-end gap-2">
                    <Button
                        onClick={() => navigate('/admin')}
                        variant="secondary"
                        className="px-5 h-14 text-sm font-semibold w-full text-white"
                    >
                        Войти
                    </Button>
                </div>
            </div>
        </header>
    )
}
