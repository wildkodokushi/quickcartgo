type LoaderProps = {
    className?: string
}

export default function Loader({ className = 'h-[75vh]' }: LoaderProps) {
    return (
        <div className={`flex justify-center items-center ${className}`}>
            <div className='border-t-2 border-l-2 border-solid border-accent rounded-xl w-6 h-6 animate-spin'></div>
        </div>
    )
}