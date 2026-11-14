import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { BASE_URL } from "../api/api";
import Loader from "../ui/Loader";

type Post = {
    id: number
    title: string
    views: number
}

async function getPosts(): Promise<Post[]> {
    const response = await fetch(`${BASE_URL}/posts`)

    if(!response.ok) {
        throw new Error(`ERROR: ${response.status}`)
    }

    return response.json()
}


function PostList() {
    const navigate = useNavigate()
    const queryClient = useQueryClient()

    const { data: posts, isFetching, isLoading, isPending } = useQuery({
        queryKey: ['posts'],
        queryFn: getPosts,
        retry: false,
    })

    const refetchRequest = () => {
        queryClient.refetchQueries({ queryKey: ['posts'] })
    }
    const removeRequest = () => {
        queryClient.removeQueries({ queryKey: ['posts'] })
    }
    const resetRequest = () => {
        queryClient.resetQueries({ queryKey: ['posts'] })
    }

    return (
        <section className="container">
            <div className="flex gap-2 !my-5">
                <button 
                    className="cursor-pointer hover:bg-blue-700 mx-10 rounded-sm !p-2 !my-1"
                    onClick={refetchRequest}
                >
                    REFETCH
                </button>
                <button 
                    className="cursor-pointer hover:bg-blue-700 mx-10 rounded-sm !p-2 !my-1"
                    onClick={resetRequest}
                >
                    RESET
                </button>
                <button 
                    className="cursor-pointer hover:bg-blue-700 mx-10 rounded-sm !p-2 !my-1"
                    onClick={removeRequest}
                >
                    REMOVE
                </button>
            </div>
            <ul >
                <table className="w-full text-center">
                    <thead className="sticky top-0">
                        <tr className="bg-gray-700">
                            <th>id</th>
                            <th className="!p-2">title</th>
                            <th>views</th>
                        </tr>
                    </thead>
                    <tbody>
                        {isFetching && <Loader />}
                        {isLoading && <Loader />}
                        {isPending && <Loader />}
                        {posts?.map((post) =>
                            <tr onClick={() => navigate(`/posts/${post.id}`)} className="cursor-pointer">
                                <td>{post.id}</td>
                                <td className="!p-2">{post.title}</td>
                                <td>{post.views}</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </ul>
        </section>
    )
}


export default function PostsPage() {
    return (
        <PostList />
    )
}