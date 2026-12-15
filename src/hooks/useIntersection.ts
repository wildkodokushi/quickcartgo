import { useEffect, useRef } from "react"

type Options = {
    enabled?: boolean
    rootMargin?: string
}

export function useIntersection<T extends Element>(
    onIntersect: () => void,
    { enabled = true, rootMargin = '600px' }: Options = {}
) {
    const ref = useRef<T>(null)
    const callbackRef = useRef(onIntersect)

    useEffect(() => {
        callbackRef.current = onIntersect
    })

    useEffect(() => {
        const element = ref.current

        if (!enabled || !element) return

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) callbackRef.current()
            },
            { rootMargin }
        )

        observer.observe(element)

        return () => observer.disconnect()
    }, [enabled, rootMargin])

    return ref
}