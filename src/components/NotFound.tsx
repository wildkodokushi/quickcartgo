import NotFoundImage from '../../public/not-found.png'

type SectionProps = {
    text: string
}

export default function NotFound({ text }: SectionProps) {
    return (
        <div className='flex flex-col items-center justify-center h-[75vh] gap-3 opacity-75 text-center'>
            <img 
                src={NotFoundImage} 
                alt="Картинка 'ничего не нашлось'"
                className='max-w-75'
            />
            <h3 className='text-xl font-semibold'>
                {text}
            </h3>
        </div>
    )
}