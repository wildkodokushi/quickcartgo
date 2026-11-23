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
                    {/* <button
                        type="button"
                        aria-label="Корзина"
                        className="grid size-10 cursor-pointer place-items-center rounded-full bg-surface transition-colors hover:bg-neutral-200"
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M6 7h12l-1.2 11a2 2 0 0 1-2 1.8H9.2a2 2 0 0 1-2-1.8L6 7Z"/>
                            <path d="M9 7V6a3 3 0 0 1 6 0v1"/>
                        </svg>
                    </button> */}
                </div>
            </div>
        </header>
    )
}
