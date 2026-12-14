import { useEffect, useRef, useState } from "react";
import { Button } from "../components/Button";
import { Link } from "react-router";
import { loginUser } from "../api/auth";
import Field from "../components/Field";
import { useAuthStore } from "../store/useAuthStore";
import { useLocation, useNavigate } from "react-router";

const fieldStyles = 'flex-col items-start !p-0'
const inputStyles = '!bg-surface rounded-full p-3'

export default function LoginPage() {
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [isPending, setIsPending] = useState(false)

    const inputRef = useRef<HTMLInputElement>(null)

    const login = useAuthStore((state) => state.login)
    
    const navigate = useNavigate()
    const location = useLocation()

    const to = username === 'admin' && password === 'admin' ? '/admin' : '/products'
    const from = location.state?.from?.pathname || to

    const hasEmptyFields = [username, password].some(field => field.trim().length === 0)

    useEffect(() => {
        inputRef.current?.focus()
    }, [])

    const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault()
        setError('')
        setIsPending(true)

        try {
            const user = await loginUser(username, password)
            login(user)
            navigate(from, { replace: true })
        } catch {
            setError('Неверный логин или пароль')
        } finally {
            setIsPending(false)
        }
    }

    return (
        <section className="flex items-center justify-center h-[75vh]">
            <div>
                <h1 className="text-center font-bold text-3xl">
                    Вход
                </h1>
                <form 
                    className="pt-3 flex flex-col gap-3 w-80"
                    onSubmit={handleSubmit}
                >
                    <Field
                        id="username"
                        label="Логин:"
                        value={username}
                        ref={inputRef}
                        onChange={(e) => setUsername(e.target.value)}
                        wrapperClassName={fieldStyles}
                        inputClassName={inputStyles}
                    />
                    <Field
                        id="password"
                        label="Пароль:"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        wrapperClassName={fieldStyles}
                        inputClassName={inputStyles}
                    />
                    {error && (
                        <div className="text-red-700">
                            {error}
                        </div>
                    )}
                    <Button 
                        className="text-white mt-2"
                        variant='secondary'
                        isLoading={isPending}
                        disabled={hasEmptyFields}
                    >
                        Войти
                    </Button>
                    <Link 
                        to='/register'
                        className="text-black/50 hover:text-black"
                    >
                        Ещё не зарегистрированы?
                    </Link>
                </form>
            </div>
        </section>
    )
}