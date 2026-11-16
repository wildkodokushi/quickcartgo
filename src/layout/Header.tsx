import { useEffect, useState } from "react"
import { Link } from "react-router"

const NAV_LINKS = [
    { href: '/users', label: 'users'},
    { href: '/products', label: 'product'},
]

export default function Header() {
    const [bg, setBg] =  useState(false)

    
    useEffect(() => {
        const handlerScroll = () => setBg(window.scrollY >= 100)

        window.addEventListener('scroll', handlerScroll, {passive: true})
        handlerScroll()

        return () => window.removeEventListener('scroll', handlerScroll)
    }, [])

    return (
        <header className={`
            w-full h-15 inline-flex items-center sticky top-0 z-100
            ${bg ? 'bg-red-700' : ''}
        `}>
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