import { useState } from "react"
import { Navigate, useLocation, useNavigate } from "react-router"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import Drawer from "../components/Drawer"
import { Button } from "../components/Button"
import TextField from "../ui/TextField"
import { registerUser } from "../api/auth"
import { useAuthStore } from "../store/useAuthStore"
import { useOverlay } from "../hooks/useOverlay"

const MAX_FIELD_LENGTH = 50
const MIN_PASSWORD_LENGTH = 6

export default function RegisterDrawer() {
    const [firstname, setFirstname] = useState('')
    const [lastname, setLastname] = useState('')
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [repeatPassword, setRepeatPassword] = useState('')
    const [error, setError] = useState('')

    const user = useAuthStore((state) => state.user)
    const login = useAuthStore((state) => state.login)

    const queryClient = useQueryClient()
    const navigate = useNavigate()
    const location = useLocation()
    const { open, close, search } = useOverlay()

    const from: string | undefined = location.state?.from

    const mutation = useMutation({
        mutationFn: registerUser,
        onSuccess: (response) => {
            login(response)
            queryClient.invalidateQueries({ queryKey: ['orders'] })

            if (from) {
                navigate({ pathname: from, search }, { replace: true })
            } else {
                close()
            }
        },
        onError: (err) => setError(err.message),
    })

    if (user) {
        return <Navigate to={{ pathname: '/', search }} replace />
    }

    const fields = [firstname, lastname, username, password]

    const hasEmptyFields = fields.some((field) => field.trim().length === 0)
    const hasLongFields = fields.some((field) => field.trim().length > MAX_FIELD_LENGTH)

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setError('')

        if (hasEmptyFields) {
            setError('Заполните все обязательные поля!')
            return
        }

        if (hasLongFields) {
            setError(`Максимальная длина для каждого поля - ${MAX_FIELD_LENGTH} символов!`)
            return
        }

        if (password.length < MIN_PASSWORD_LENGTH) {
            setError(`Пароль должен быть не короче ${MIN_PASSWORD_LENGTH} символов`)
            return
        }

        if (password !== repeatPassword) {
            setError('Пароли не совпадают!')
            return
        }

        mutation.mutate({
            firstname: firstname.trim(),
            lastname: lastname.trim(),
            username: username.trim(),
            password,
        })
    }

    return (
        <Drawer onClose={close} title="Регистрация">
            <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
                <TextField
                    label="Имя"
                    value={firstname}
                    autoComplete="given-name"
                    autoFocus
                    onChange={(e) => setFirstname(e.target.value)}
                />
                <TextField
                    label="Фамилия"
                    value={lastname}
                    autoComplete="family-name"
                    onChange={(e) => setLastname(e.target.value)}
                />
                <TextField
                    label="Логин"
                    value={username}
                    autoComplete="username"
                    onChange={(e) => setUsername(e.target.value)}
                />
                <TextField
                    label="Пароль"
                    type="password"
                    value={password}
                    autoComplete="new-password"
                    onChange={(e) => setPassword(e.target.value)}
                />
                <TextField
                    label="Повторите пароль"
                    type="password"
                    value={repeatPassword}
                    autoComplete="new-password"
                    onChange={(e) => setRepeatPassword(e.target.value)}
                />

                {error && <div className="text-red-700">{error}</div>}

                <Button
                    type="submit"
                    variant="secondary"
                    className="mt-2 text-white"
                    isLoading={mutation.isPending}
                    disabled={hasEmptyFields}
                >
                    Зарегистрироваться
                </Button>

                <button
                    type="button"
                    className="cursor-pointer text-black/50 hover:text-black"
                    onClick={() => open('/login', { replace: true, state: { from } })}
                >
                    Уже есть аккаунт?
                </button>
            </form>
        </Drawer>
    )
}
