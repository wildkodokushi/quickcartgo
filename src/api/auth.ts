import type { AuthResponse, AuthUser } from '../types/types'
import { apiRequest } from './http'

export type RegisterPayload = {
    firstname: string
    lastname: string
    username: string
    password: string
}

export function loginUser(username: string, password: string): Promise<AuthResponse> {
    return apiRequest<AuthResponse>('/auth/login', {
        method: 'POST',
        auth: false,
        body: { username, password },
    })
}

export function registerUser(payload: RegisterPayload): Promise<AuthResponse> {
    return apiRequest<AuthResponse>('/auth/register', {
        method: 'POST',
        auth: false,
        body: payload,
    })
}

export function getMe(): Promise<AuthUser> {
    return apiRequest<AuthUser>('/auth/me')
}