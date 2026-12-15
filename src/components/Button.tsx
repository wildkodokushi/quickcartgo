import type { ComponentProps } from "react"

interface ButtonProps extends ComponentProps<'button'> {
    variant?: 'primary' | 'secondary' | 'danger'
    isLoading?: boolean
}

export const Button = ({
    children,
    variant = 'primary',
    isLoading = false,
    disabled,
    className = '',
    type = 'button',
    ...props
}: ButtonProps) => {
    const isDisabled = disabled || isLoading

    return (
        <button
            type={type}
            className={`
                cursor-pointer rounded-full p-2 text-xl transition-colors select-none
                ${variant === 'primary' ? 'bg-surface hover:bg-black/10' : ''}
                ${variant === 'secondary' ? 'bg-accent hover:bg-accent-dark' : ''}
                ${variant === 'danger' ? 'bg-red-500 hover:bg-red-700' : ''}
                ${isDisabled ? 'cursor-not-allowed! opacity-50' : ''}
                ${className}
            `}
            disabled={isDisabled}
            {...props}
        >
            {isLoading ? 'Загрузка...' : children}
        </button>
    )
}