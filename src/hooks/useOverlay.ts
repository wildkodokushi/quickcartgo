import { useCallback } from "react"
import { useLocation, useNavigate } from "react-router"

export function useOverlay() {
    const navigate = useNavigate()
    const { search } = useLocation()

    const open = useCallback(
        (pathname: string, options?: { replace?: boolean; state?: unknown }) =>
            navigate({ pathname, search }, options),
        [navigate, search]
    )

    const close = useCallback(() => {
        const canGoBack = (window.history.state?.idx ?? 0) > 0

        if (canGoBack) {
            navigate(-1)
        } else {
            navigate({ pathname: '/', search }, { replace: true })
        }
    }, [navigate, search])

    return { open, close, search }
}