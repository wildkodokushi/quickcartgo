import { Navigate, Outlet, useLocation } from "react-router"
import { useAuthStore } from "../store/useAuthStore"
import type { Role } from "../types/types"

type RequireAuthProps = {
    role?: Role
}

export default function RequireAuth({ role }: RequireAuthProps) {
    const user = useAuthStore((state) => state.user)
    const token = useAuthStore((state) => state.token)
    const { pathname, search } = useLocation()

    if (!token || !user) {
        return (
            <Navigate
                to={{ pathname: '/login', search }}
                replace
                state={{ from: pathname }}
            />
        )
    }

    if (role && user.role !== role) {
        return <Navigate to="/" replace />
    }

    return <Outlet />
}