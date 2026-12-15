import { API_URL } from '../config'
import { useAuthStore } from '../store/useAuthStore'

export class ApiError extends Error {
    status: number

    constructor(status: number, message: string) {
        super(message)
        this.status = status
    }
}

type RequestOptions = Omit<RequestInit, 'body'> & {
    body?: unknown
    auth?: boolean
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const { body, auth = true, headers, ...rest } = options
    const token = useAuthStore.getState().token

    const res = await fetch(`${API_URL}${path}`, {
        ...rest,
        headers: {
            'Content-Type': 'application/json',
            ...(auth && token ? { Authorization: `Bearer ${token}` } : {}),
            ...headers,
        },
        body: body === undefined ? undefined : JSON.stringify(body),
    })

    if (!res.ok) {
        let message = `Ошибка ${res.status}`

        try {
            const data = await res.json()
            if (data?.error) message = data.error
        } catch {
            
        }

        if (res.status === 401 && auth && token) {
            useAuthStore.getState().logout()
        }

        throw new ApiError(res.status, message)
    }

    if (res.status === 204) return undefined as T

    return res.json()
}