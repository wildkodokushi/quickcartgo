import { useId, type ComponentPropsWithRef } from "react"

type TextFieldProps = ComponentPropsWithRef<'input'> & {
    label: string
    wrapperClassName?: string
}

export default function TextField({ label, id, wrapperClassName = '', className = '', ...props }: TextFieldProps) {
    const autoId = useId()
    const inputId = id ?? autoId

    return (
        <label
            htmlFor={inputId}
            className={`flex flex-col rounded-3xl bg-surface px-4 py-2 focus-within:ring-2 focus-within:ring-accent/40 ${wrapperClassName}`}
        >
            <span className="text-[11px] leading-tight text-neutral-400">{label}</span>
            <input
                autoComplete="off"
                id={inputId}
                className={`w-full bg-transparent font-semibold outline-none ${className}`}
                {...props}
            />
        </label>
    )
}