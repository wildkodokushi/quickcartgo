type ImageProps = {
    src: string
    alt: string
    title?: string
    className?: string
}

export default function Image({ src, alt, title, className='' }:ImageProps) {
    return (
        <img 
            src={src} 
            alt={alt}
            title={title}
            className={`
                h-full w-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105 select-none
                ${className}
            `}
        />
    )
}