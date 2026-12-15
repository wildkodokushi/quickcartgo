type SectionProps = {
    text: string
    className?: string
}

export default function OrderCompositionEmpty({ text, className = 'h-[75vh]' }: SectionProps) {
    return (
        <div className={`flex flex-col items-center justify-center gap-3 opacity-75 text-center ${className}`}>
            <img
                src="/is-empty.png"
                alt="Картинка 'корзина пуста'"
                className='max-w-40'
            />
            <h3 className='text-xl font-semibold'>
                {text}
            </h3>
        </div>
    )
}