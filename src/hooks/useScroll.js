import { useEffect, useRef } from "react"

export default function useScroll (parentRef, childRef, callback) {
    const callbackRef = useRef(callback)

    useEffect(() => {
        callbackRef.current = callback
    }, [callback])

    useEffect(() => {
        const targetElement = childRef.current

        if(!targetElement) return

        const options = {
            root: parentRef.current,
            rootMargin: "0px",
            threshold: 0
        }

        const observer = new IntersectionObserver(([ target ]) => {
            if(target.isIntersecting) {
                console.log('Intersecting');
                callbackRef.current()
            }
        }, options)

        observer.observe(targetElement)

        return function () {
            if(targetElement) {
                observer.unobserve(targetElement)
            }
        }
    }, [parentRef, childRef])
}
