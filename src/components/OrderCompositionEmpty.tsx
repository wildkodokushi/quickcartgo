import OrderCompositionEmptyImage from '../../public/is-empty.png'

type SectionProps = {
    text: string
}

export default function OrderCompositionEmpty({ text }: SectionProps) {
    return (
        <div className='flex flex-col items-center justify-center h-[75vh] gap-3 opacity-75 text-center'>
            <img 
                src={OrderCompositionEmptyImage} 
                alt="Картинка 'корзина пуста'"
                className='max-w-40'
            />
            <h3 className='text-xl font-semibold'>
                {text}
            </h3>
        </div>
    )
}