import { useQuery } from "@tanstack/react-query"
import { useSearchParams } from "react-router"
import { getCategories } from "../api/catalog"
import { categoryLabel } from "../lib/categories"

export default function Filter() {
    const [searchParams, setSearchParams] = useSearchParams()

    const currentCategory = searchParams.get('category') || 'all'

    const { data: categories } = useQuery({
        queryKey: ['categories'],
        queryFn: getCategories,
        staleTime: Infinity
    })

    const handleCategoryChange = (slug: string) => {
        if (slug === 'all') {
            setSearchParams({})
        } else {
            setSearchParams({ category: slug })
        }
    }

    const items = [
        { slug: 'all', name: 'Все товары' },
        ...(categories ?? []).map((category) => ({
            slug: category.slug,
            name: categoryLabel(category.slug, category.name)
        }))
    ]

    return (
        <aside className="panel hidden overflow-y-auto scrollbar-none md:block">
            <div className="relative">
                <ul className="flex flex-wrap gap-3 p-4">
                    {items.map((category) =>
                        <li key={category.slug}>
                            <button
                                type="button"
                                className={`
                                    max-w-fit cursor-pointer rounded-full p-2 text-left transition-colors
                                    ${currentCategory === category.slug ? 'bg-accent text-white' : 'bg-surface hover:bg-black/10'}
                                `}
                                onClick={() => handleCategoryChange(category.slug)}
                            >
                                {category.name}
                            </button>
                        </li>
                    )}
                </ul>
                <div className="sticky bottom-0 bg-linear-to-t from-white via-white/80 to-transparent w-full h-24 pointer-events-none"></div>
            </div>
        </aside>
    )
}