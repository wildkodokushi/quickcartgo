import type { Users } from "../types/types";
import { BASE_URL } from "./api";

export type AuthUser = Users & {
    accessToken: string
    refreshToken: string
}

type RegistrationFields = {
    firstname: string
    lastname: string
    username: string
    password: string
}

export async function loginUser(username: string, password: string): Promise<AuthUser> {
    const res = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
    })

    if (!res.ok) {
        throw new Error(`ERROR: ${res.status}`)
    }

    return res.json()
}

export async function getMe(token: string): Promise<Users> {
    const res = await fetch(`${BASE_URL}/auth/me`, {
        method: 'GET',
        headers: { Authoization: `Bearer ${token}` },
        credentials: 'include'
    })

    if (!res.ok) {
        throw new Error(`ERROR: ${res.status}`)
    }

    return res.json()
}

export async function registerUser(user: RegistrationFields): Promise<Users> {
    const res = await fetch(`${BASE_URL}/users/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(user)
    })

    if (!res.ok) {
        throw new Error(`ERROR: ${res.status}`)
    }

    return res.json()
}