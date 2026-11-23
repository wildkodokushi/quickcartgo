import logo from '../../public/logo.png'

export default function Logo() {
    return (
        <a href="/" className="flex select-none items-center gap-1.5" aria-label="Магазин — на главную">
            <img 
                src={logo} 
                alt="Логотип магазина" 
            />
        </a>
    )
}
