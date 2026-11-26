import { Navigate, Outlet, useLocation } from "react-router";
import { useAuthStore } from "../store/useAuthStore";

export default function RequireAuth() {
    const user = useAuthStore((state) => state.user)
    const token = useAuthStore((state) => state.token)
    const location = useLocation()

    if(!token) {
        return (
            <Navigate 
                to='/login' 
                replace
                state={{ from: location }}
            />
        )
    }

    if(user?.role === 'admin') {
        return (
            <Navigate
                to='/admin'
            />
        )
    }

    return <Outlet />
}