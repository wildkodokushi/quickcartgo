import { useEffect, type ReactNode } from "react"

type DrawlerProps = {
    isOpen: boolean
    onClose: () => void
    children: ReactNode
}

export default function Drawer({isOpen, onClose, children}: DrawlerProps) {
    useEffect(() => {
        if(!isOpen) return

        const handleKeyDown = (e: KeyboardEvent) => {
            if(e.key === 'Escape') onClose()
        }

        document.addEventListener('keydown', handleKeyDown)
        document.body.style.overflow = 'hidden'

        return () => {
            document.removeEventListener('keydown', handleKeyDown)
            document.body.style.overflow = ''
        }
    }, [isOpen, onClose])

    if(!isOpen) return null

    return (
        <div className="fixed inset-0 z-50">
            <div
                onClick={onClose}
                className="absolute inset-0 animate-fade-in bg-black/50"
            />
            <aside className="absolute right-0 top-0 h-full w-full max-w-fit animate-slide-in-right overflow-y-autщ p-7">
                <div className="bg-surface w-full h-full rounded-4xl p-6">
                    {children}
                </div>
            </aside>
        </div>
    )
}