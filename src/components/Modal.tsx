import { useEffect, type ReactNode } from "react"

type ModalProps = {
    onClose: () => void
    children: ReactNode
}

export default function Modal({ onClose, children }: ModalProps) {
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose()
        }

        document.addEventListener('keydown', handleKeyDown)
        document.body.style.overflow = 'hidden'

        return () => {
            document.removeEventListener('keydown', handleKeyDown)
            document.body.style.overflow = ''
        }
    }, [onClose])

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4" role="dialog" aria-modal="true">
            <div
                onClick={onClose}
                className="absolute inset-0 animate-fade-in bg-black/50"
            />
            <div className="relative isolate h-full w-full animate-slide-up overflow-hidden bg-white sm:h-[min(860px,calc(100dvh-2rem))] sm:max-w-250 sm:rounded-[2rem]">
                {children}
            </div>
        </div>
    )
}