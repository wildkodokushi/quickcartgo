import { useEffect, useRef, useState } from "react"
import { searchProducts } from "../api/api"
import { useQuery } from "@tanstack/react-query"
import type { ProductPreview } from "../types/types"
import useDebounce from "../hooks/useDebounce"
import { Link, useSearchParams } from "react-router"

export interface SearchResponse {
    products: ProductPreview[]
}

export default function Search() {
    const [searchParams, setSearchParams] = useSearchParams()

    const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '')
    const [isOpen, setIsOpen] = useState(false)
    
    const searchRef = useRef<HTMLFormElement>(null) 

    const debounceQuery = useDebounce(searchQuery.trim(), 400)

    const { data: products, isFetching } = useQuery({
        queryKey: ['products', 'search', debounceQuery],
        queryFn: () => searchProducts(debounceQuery),
        enabled: debounceQuery.length > 0
    })

    useEffect(() => {
        setSearchParams((prev) => {
            const next = new URLSearchParams(prev)

            if(debounceQuery) {
                next.set('q', debounceQuery)
                next.delete('category')
            } else {
                next.delete('q')
            }

            return next
        }, { replace: true })
    }, [debounceQuery, setSearchParams])

    useEffect(() => {
        const urlQuery = searchParams.get('q') || ''

        if(urlQuery !== searchQuery && urlQuery === '') {
            setSearchQuery('')
        }
    }, [searchParams])

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if(searchRef.current && !searchRef.current.contains(e.target as Node)) {
                setIsOpen(false)
            }

            document.addEventListener('mousedown', handleClickOutside)

            return () => document.removeEventListener('mousedown', handleClickOutside)
        }
    }, [])

    const handleSelectProduct = () => {
        setIsOpen(false)
        setSearchQuery('')
    }

    const showDropdown = isOpen && debounceQuery.length > 0

    return (
        <form 
            ref={searchRef}
            onSubmit={(e) => e.preventDefault()}
            className="container bg-[#f4f4f4] h-14 flex items-center rounded-full"
        >
            <fieldset className="w-full h-full !px-3">
                <input 
                    className="outline-none w-full h-full"
                    type="search"
                    placeholder="Искать"
                    value={searchQuery}
                    onFocus={() => setIsOpen(true)}
                    onChange={(e) => {
                        setSearchQuery(e.target.value)
                        setIsOpen(true)
                    }}
                />
            </fieldset>

            {showDropdown && (
                <div>
                    {isFetching && <span>Поиск товара...</span>}
                    {!isFetching && products?.length === 0 && <span>По запросу "{debounceQuery}" ничего не найдено</span>}
                    {!isFetching && products && products?.length > 0 && (
                        <ul>
                            {products.map((product) => 
                                <li 
                                    className=""
                                    key={product.id}>
                                        <Link 
                                            to={`product/${product.id}`}
                                            onClick={handleSelectProduct}
                                        >
                                            {product.title} 
                                        </Link>
                                </li>
                            )}
                        </ul>
                    )}
                </div>
            )}
        </form>
    )
}