import { useState } from "react"
import { Navigate, useLocation, useNavigate } from "react-router"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import Drawer from "../components/Drawer"
import { Button } from "../components/Button"
import TextField from "../ui/TextField"
import { loginUser } from "../api/auth"
import { useAuthStore } from "../store/useAuthStore"
import { useOverlay } from "../hooks/useOverlay"

export default function LoginDrawer() {
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')

    const user = useAuthStore((state) => state.user)
    const login = useAuthStore((state) => state.login)

    const queryClient = useQueryClient()
    const navigate = useNavigate()
    const location = useLocation()
    const { open, close, search } = useOverlay()

    const from: string | undefined = location.state?.from

    const mutation = useMutation({
        mutationFn: () => loginUser(username.trim(), password),
        onSuccess: (response) => {
            login(response)
            queryClient.invalidateQueries({ queryKey: ['orders'] })

            if (response.user.role === 'admin') {
                navigate('/admin', { replace: true })
            } else if (from) {
                navigate({ pathname: from, search }, { replace: true })
            } else {
                close()
            }
        },
    })

    if (user) {
        return <Navigate to={{ pathname: '/', search }} replace />
    }

    const hasEmptyFields = [username, password].some((field) => field.trim().length === 0)

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        mutation.mutate()
    }

    return (
        <Drawer onClose={close} title="Вход">
            <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
                <TextField
                    label="Логин"
                    value={username}
                    autoComplete="username"
                    autoFocus
                    onChange={(e) => setUsername(e.target.value)}
                />
                <TextField
                    label="Пароль"
                    type="password"
                    value={password}
                    autoComplete="current-password"
                    onChange={(e) => setPassword(e.target.value)}
                />

                {mutation.isError && (
                    <div className="text-red-700">{mutation.error.message}</div>
                )}

                <Button
                    type="submit"
                    variant="secondary"
                    className="mt-2 text-white"
                    isLoading={mutation.isPending}
                    disabled={hasEmptyFields}
                >
                    Войти
                </Button>

                <button
                    type="button"
                    className="cursor-pointer text-black/50 hover:text-black"
                    onClick={() => open('/register', { replace: true, state: { from } })}
                >
                    Ещё не зарегистрированы?
                </button>
            </form>
        </Drawer>
    )
}