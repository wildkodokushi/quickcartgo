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
                cursor-pointer !p-2 text-xl rounded-full
                ${variant === 'primary' ? 'bg-black hover:bg-blue-700' : ''}
                ${variant === 'secondary' ? 'bg-[#ff335f] hover:bg-[#df2b52]' : ''}  
                ${variant === 'danger' ? 'bg-red-500 hover:bg-red-700' : ''} 
                ${disabled ? 'opacity-50 !cursor-not-allowed' : ''}
                ${className}
            `}
            onClick={onClick}
        >
            {isLoading ? 'Загрузка...' : children}
        </button>
    )
}