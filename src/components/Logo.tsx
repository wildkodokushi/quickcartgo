import { Link } from 'react-router'

export default function Logo() {
    return (
        <Link
            to="/"
            className="flex select-none items-center gap-1.5"
            aria-label="Магазин — на главную"
        >
            <img
                className='max-h-15'
                src="/logo.png"
                alt="Логотип магазина"
            />
        </Link>
    )
}