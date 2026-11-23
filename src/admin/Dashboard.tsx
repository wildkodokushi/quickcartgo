import { useQuery } from "@tanstack/react-query"
import { BASE_URL } from "../api/api"
import type { Users } from "../types/types"

type UsersResponse = {
    users: Users[]
}

async function getAllUsers(): Promise<Users[]> {
    const res = await fetch(`${BASE_URL}/users?limit=0`)

    if(!res.ok) {
        throw new Error(`ERROR: ${res.status}`)
    }

    const data: UsersResponse = await res.json()

    return data.users
}

export default function Dashboard() {
    const { data: users } = useQuery({
        queryKey: ['users'],
        queryFn: getAllUsers 
    })

    return (
        <ul>
            {users?.map((user) => 
                <li>
                    <span>{user.id}</span>
                    <span>{user.firstName}</span>
                    <span>{user.lastName}</span>
                    <span>{user.maidenName}</span>
                    <span>{user.age}</span>
                    <span>{user.gender}</span>
                    <span>{user.email}</span>
                    <span>{user.phone}</span>
                    <span>{user.username}</span>
                    <span>{user.password}</span>
                </li>
            )}
        </ul>
    )
}