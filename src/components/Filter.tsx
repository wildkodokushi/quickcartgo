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

// async function getCategoryByName(name: string) {
//     const res = await fetch(`${BASE_URL}/products/category/${name}`)

//     if(!res.ok) {
//         throw new Error(`ERROR: ${res.status}`)
//     }

//     return res.json()
// }

export default function Filter() {
    const [searchParams, setSearchParams] = useSearchParams()

    const currentCategory = searchParams.get('category') || 'all'

    const { data: categories } = useQuery({
        queryKey: ['categories'],
        queryFn: getAllCategories
    })

    const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const value = e.target.value

        if(value === 'all') {
            searchParams.delete('category')
            setSearchParams(searchParams)
        } else {
            setSearchParams({ category: value })
        }
    }

    // const { data: category } = useQuery({
    //     queryKey: ['category', searchName],
    //     queryFn: () => getCategoryByName(String(searchName))
    // })

    return (
        <select 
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
        </select>
    )
}