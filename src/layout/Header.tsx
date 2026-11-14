import { Link } from "react-router"

const NAV_LINKS = [
    { href: '/users', label: 'users'},
    { href: '/product', label: 'product'},
]

export default function Header() {
    return (
        <header className="w-full h-15 inline-flex items-center sticky top-0 z-100">
            <div className="container">
                <nav className="max-w-max !ml-auto">
                    <ul className="flex gap-10">
                        {NAV_LINKS.map(link => (
                            <li key={link.label}>
                                <Link to={link.href} className="hover:!text-blue-500">
                                    {link.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>
        </header>
    )
}