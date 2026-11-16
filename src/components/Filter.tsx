import { useQuery } from "@tanstack/react-query"
import { BASE_URL } from "../api/api"

type Category = {
    name: string
}

async function getCategoryName(): Promise<Category[]> {
    const response = await fetch(`${BASE_URL}/products`)

    if(!response.ok) {
        throw new Error(`ERROR: ${response.status}`)
    }

    return response.json()
}

export default function Filter() {
    const {data: category} = useQuery({
        queryKey: ['category'],
        queryFn: getCategoryName
    })

    return (
        <ul>
            {category?.map((item) =>
                <li>
                    {item.name}
                </li>
            )}
        </ul>
    )
}