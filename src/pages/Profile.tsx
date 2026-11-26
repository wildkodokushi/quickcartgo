import { useNavigate } from "react-router"
import { Button } from "../components/Button"
import { useAuthStore } from "../store/useAuthStore"
import { useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { getMe } from "../api/auth"

export default function ProfilePage() {
    const { user, token, logout } = useAuthStore()

    const { data: me, isError } = useQuery({
        queryKey: ['me'],
        queryFn: () => getMe(token!),
        enabled: !!token,
        retry: false
    })

    const navigate = useNavigate()

    useEffect(() => {
        if(isError) {
            logout()
            navigate('/login', { replace: true })
        }
    }, [isError, logout, navigate])

    const handleLogout = () => {
        logout()
        navigate('/products')
    }

    return (
        <aside>
            <div>

            </div>
            <div>

            </div>
            <Button
                onClick={handleLogout}
                variant='primary'
            >

            </Button>
        </aside>
    )
}