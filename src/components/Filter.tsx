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

    const currentCategory = searchParams.get('category') || 'all'

    const { data: categories } = useQuery({
        queryKey: ['categories'],
        queryFn: getAllCategories
    })

    const handleCategoryChange = (slug: string) => {
        // const value = e.target.value

        if(slug === 'all') {
            searchParams.delete('category')
            setSearchParams(searchParams)
        } else {
            setSearchParams({ category: slug })
        }
    }

    return (
        <aside className="panel hidden overflow-y-auto scrollbar-none p-4 md:block">
            <ul className="flex flex-col gap-1">
                {categories?.map((category) => 
                    <li 
                        className="max-w-fit cursor-pointer bg-surface p-2 rounded-full"
                        key={category.slug} 
                        onClick={() => handleCategoryChange(category.slug)}
                    >
                        {category.name}
                    </li>
                )}
            </ul>
            {/* <select 
                name="categories" 
                id="categories"
                value={currentCategory}
                onChange={handleCategoryChange}
            >
                <option value="all">All categories</option>
                {categories?.map((category) => (
                    <option 
                        key={category.slug}
                        value={category.slug}
                    >
                        {category.name}
                    </option>
                ))}
            </select> */}
        </aside>
    )
}
