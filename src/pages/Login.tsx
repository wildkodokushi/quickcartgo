import { useEffect, useRef, useState, type ReactEventHandler } from "react";
import { Button } from "../components/Button";
import { loginUser } from "../api/auth";
import Field from "../components/Field";

const fieldStyles = 'flex-col items-start !p-0'
const inputStyles = '!bg-surface rounded-full p-3'

export default function LoginPage() {
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')

    const fieldsIsEmpty = username.trim().length === 0 || password.trim().length === 0

    const loginRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        loginRef.current?.focus()
    }, [])

    const onSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault()

        loginUser(username, password)
    }

    return (
        <section className="flex items-center justify-center h-[75vh]">
            <div>
                <h1 className="text-center font-bold text-3xl">
                    Вход
                </h1>
                <form 
                    className="pt-3 flex flex-col gap-3 w-80"
                    onSubmit={onSubmit}
                >
                    <Field
                        id="username"
                        label="Логин:"
                        value={username}
                        ref={loginRef}
                        onChange={(e) => setUsername(e.target.value)}
                        wrapperClassName={fieldStyles}
                        inputClassName={inputStyles}
                    />
                    <Field
                        id="password"
                        label="Пароль:"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        wrapperClassName={fieldStyles}
                        inputClassName={inputStyles}
                    />
                    <Button 
                        className="text-white mt-2"
                        variant='secondary'
                        disabled={fieldsIsEmpty}
                    >
                        Войти
                    </Button>
                </form>
            </div>
        </section>
    )
}