import { useEffect, type ReactNode } from "react"
import { Button } from "./Button"
import { CloseIcon } from "../ui/icons"

type DrawerProps = {
    onClose: () => void
    children: ReactNode
    title?: ReactNode
    widthClassName?: string
}

export default function Drawer({
    onClose,
    children,
    title,
    widthClassName = 'sm:w-[460px]'
}: DrawerProps) {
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
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true">
            <div
                onClick={onClose}
                className="absolute inset-0 animate-fade-in bg-black/50"
            />
            <aside className={`absolute right-0 top-0 h-full w-full animate-slide-in-right sm:p-4 ${widthClassName}`}>
                <div className="flex h-full flex-col overflow-hidden bg-surface sm:rounded-4xl">
                    <div className="flex items-center justify-between gap-3 px-6 pt-6">
                        <h1 className="text-2xl font-black">{title}</h1>
                        <Button
                            className="bg-white"
                            onClick={onClose}
                            aria-label="Закрыть"
                        >
                            <CloseIcon />
                        </Button>
                    </div>
                    <div className="min-h-0 flex-1 overflow-y-auto scrollbar-none p-6">
                        {children}
                    </div>
                </div>
            </aside>
        </div>
    )
}