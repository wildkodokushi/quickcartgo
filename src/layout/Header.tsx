import Search from "../components/Search"
// import { Link } from "react-router"

// const NAV_LINKS = [
//     { href: '/products', label: 'product'},
// ]

export default function Header() {

    return (
        <header className='w-full inline-flex items-center sticky bg-white rounded-b-2xl !p-2.5 sticky top-0 z-40'>
            <div className="w-full">
                <div>
                    <Search />
                </div>
                {/* <nav className="max-w-max !ml-auto">
                    <ul className="flex gap-10">
                        {NAV_LINKS.map(link => (
                            <li key={link.label}>
                                <Link to={link.href} className="hover:!text-blue-500">
                                    {link.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav> */}
            </div>
        </header>
    )
}