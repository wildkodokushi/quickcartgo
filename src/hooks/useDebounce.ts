import { useEffect, useState } from "react";

export default function<T>(value: T, delay: 400) {
    const [debaunceValue, setDebaunceValue] = useState<T>(value)

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebaunceValue(value)
        }, delay)

        return () => {
            clearTimeout(timer)
        }
    }, [value, delay])

    return debaunceValue
}