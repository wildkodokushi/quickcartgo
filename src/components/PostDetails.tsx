import { QueryClient, useQuery, useQueryClient } from "@tanstack/react-query"
import { BASE_URL } from "../api/api"
import { useParams } from "react-router"

type Post = {
    id: number
    title: string
    views: number
}

async function getPostById(id: number): Promise<Post> {
    const response = await fetch(`${BASE_URL}/posts/${id}`)

    if(!response.ok) {
        throw new Error(`Error: ${response.status}`)
    }

    return response.json()
}

export default function PostDetails() {
    const { id } = useParams()
    const queryClient = useQueryClient()

    const { data: post } = useQuery({
        queryKey: ['post', id],
        queryFn: () => getPostById(Number(id)),
        placeholderData: () => {
            const posts = queryClient.getQueryData<Post[]>(['posts'])
            
            return posts?.find((post: Post) => post.id === Number(id)) 
        }
    })

    return (
        <div className="container">
            <code>{post?.id}</code>
            <h3>{post?.title}</h3>
            <code>{post?.views}</code>
        </div>
    )
}