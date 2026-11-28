import { useState, useEffect, useRef } from "react"
import { loginUser, registerUser } from "../api/auth"
import Field from "../components/Field"
import { Link, useNavigate } from "react-router"
import { Button } from "../components/Button"
import { useAuthStore } from "../store/useAuthStore"

const fieldStyles = 'flex-col items-start !p-0'
const inputStyles = '!bg-surface rounded-full p-3'

const MAX_FIELD_LENGTH = 50

export default function RegisterPage() {
    const [firstname, setFirstname] = useState('')
    const [lastname, setLastname] = useState('')
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [repeatPassword, setRepeatPassword] = useState('')
    const [error, setError] = useState('')
    const [isPending, setIsPending] = useState(false)

    const inputRef = useRef<HTMLInputElement>(null)

    const login = useAuthStore((state) => state.login)

    const navigate = useNavigate()

    const FIELDS = [firstname, lastname, username, password]

    const hasEmptyFields = FIELDS.some(field => field.trim().length === 0)
    const hasLongFields = FIELDS.some(field => field.trim().length > MAX_FIELD_LENGTH)

    useEffect(() => {
        inputRef.current?.focus()
    }, [])

    const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault()
        setError('')

        if(hasEmptyFields) {
            setError('Заполните все обязательные поля!')
            return
        }

        if(hasLongFields) {
            setError(`Максимальная длина для каждого поля - ${MAX_FIELD_LENGTH} символов!`)
            return
        }

        if(password !== repeatPassword) {
            setError('Пароли не совпадают!')
            return
        }

        setIsPending(true)
        
        try {
            const newPost = {
                id: Date.now(),
                firstname: firstname.trim(),
                lastname: lastname.trim(),
                username: username.trim(),
                password
            }

            const registeredUser = await registerUser(newPost)

            const mockAuthUser = {
                ...registeredUser,
                accessToken: "fake-access-token",
                refreshToken: "fake-refresh-token",
                role: "user" as const
            }

            login(mockAuthUser)
            navigate('/products', { replace: true })
        } catch(err) {
            console.log(err);
            
            setError('Ошибка при регистрации. Попробуйте позже')
        } finally {
            setIsPending(false)
        }
    }

    return (
        <section className="flex items-center justify-center h-[75vh]">
            <div>
                <h1 className="text-center font-bold text-3xl">
                    Регистрация
                </h1>
                <form 
                    className="pt-3 flex flex-col gap-3 w-80"
                    onSubmit={handleSubmit}
                >
                    <Field
                        id="firstname"
                        label="Имя:"
                        value={firstname}
                        ref={inputRef}
                        onChange={(e) => setFirstname(e.target.value)}
                        wrapperClassName={fieldStyles}
                        inputClassName={inputStyles}
                    />
                    <Field
                        id="lastname"
                        label="Фамилия:"
                        value={lastname}
                        onChange={(e) => setLastname(e.target.value)}
                        wrapperClassName={fieldStyles}
                        inputClassName={inputStyles}
                    />
                    <Field
                        id="username"
                        label="Логин:"
                        value={username}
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
                    <Field
                        id="repeat-password"
                        label="Повторите пароль:"
                        type="password"
                        value={repeatPassword}
                        onChange={(e) => setRepeatPassword(e.target.value)}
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
                        Зарегистрироваться
                    </Button>
                    <Link 
                        to='/login'
                        className="text-black/50 hover:text-black"
                    >
                        Уже есть аккаунт?
                    </Link>
                </form>
            </div>
        </section>
    )
}