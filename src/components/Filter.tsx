import { useQuery } from "@tanstack/react-query"
import { BASE_URL } from "../api/api"
import { useSearchParams } from "react-router"

type Category = {
    slug: string
    name: string
}

async function getAllCategories(): Promise<Category[]> {
    const res = await fetch(`${BASE_URL}/products/categories`)

    if(!res.ok) {
        throw new Error(`ERROR: ${res.status}`)
    }

    return res.json()
}

export default function Filter() {
    const [searchParams, setSearchParams] = useSearchParams()

    const { data: categories } = useQuery({
        queryKey: ['categories'],
        queryFn: getAllCategories
    })

    const handleCategoryChange = (slug: string) => {
        if(slug === 'all') {
            searchParams.delete('category')
            setSearchParams(searchParams)
        } else {
            setSearchParams({ category: slug })
        }
    }

    return (
        <aside className="panel hidden overflow-y-auto scrollbar-none md:block">
            <div className="relative">
                <ul className="flex flex-wrap gap-3 p-4">
                    {categories?.map((category) => 
                        <li 
                            className="max-w-fit cursor-pointer bg-surface hover:bg-black/10 p-2 rounded-full"
                            key={category.slug} 
                            onClick={() => handleCategoryChange(category.slug)}
                        >
                            {category.name}
                        </li>
                    )}
                </ul>
                <div className="sticky bottom-0 bg-linear-to-t from-white via-white/80 to-transparent w-full h-24 pointer-events-none"></div>
            </div>
        </aside>
    )
}
