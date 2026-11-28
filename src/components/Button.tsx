interface ButtonProps extends React.ComponentProps<'button'> {
    variant?: 'primary' | 'secondary' | 'danger'
    isLoading?: boolean
}

export const Button: React.FC<ButtonProps> = ({ 
    children, 
    variant='primary', 
    isLoading=false,
    disabled,
    className='',
    onClick,
}) => {
    return (
        <button 
            className={`
                cursor-pointer rounded-full p-2 text-xl transition-colors select-none
                ${variant === 'primary' ? 'bg-surface hover:bg-black/10' : ''}
                ${variant === 'secondary' ? 'bg-accent hover:bg-accent-dark' : ''}  
                ${variant === 'danger' ? 'bg-red-500 hover:bg-red-700' : ''} 
                ${disabled ? 'cursor-not-allowed! opacity-50' : ''}
                ${className}
            `}
            onClick={onClick}
            disabled={disabled}
        >
            {isLoading ? 'Загрузка...' : children}
        </button>
    )
}