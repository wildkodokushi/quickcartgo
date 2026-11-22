export default function Logo() {
    return (
        <a href="/" className="flex select-none items-center gap-1.5" aria-label="Самокат — на главную">
            <span className="grid size-9 place-items-center rounded-full bg-accent text-white">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path d="M5 12a7 7 0 0 1 14 0" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"/>
                    <path d="M15 9l4 3-4 3" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
            </span>
            <span className="text-[22px] font-extrabold lowercase tracking-tight text-ink">
                самокат
            </span>
        </a>
    )
}
