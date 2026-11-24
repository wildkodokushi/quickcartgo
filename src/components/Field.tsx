import { useId, type ComponentPropsWithRef, type ReactNode } from "react"

type FieldProps = ComponentPropsWithRef<'input'> & {
    label?: string
    leading?: ReactNode
    trailing?: ReactNode
    wrapperClassName?: string
    inputClassName?: string
}

export default function Field({ 
    id,
    label,
    wrapperClassName = '',
    inputClassName = '',
    leading,
    trailing,
    ...props 
}: FieldProps) {
    const autoId = useId()
    const inputId = id ?? autoId

    return (
        <div className={`
            relative flex h-full w-full items-center gap-2 px-4
            ${wrapperClassName}
        `}>
            {leading}
            {label && (
                <label 
                    htmlFor={inputId}
                    className="font-bold"
                >
                    {label}
                </label>
            )}
            <input 
                id={inputId}
                className={`
                    h-full w-full bg-transparent text-ink
                    ${inputClassName}    
                `}
                {...props}
            />
            {trailing}
        </div>
    )
}