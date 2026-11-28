import { useEffect, useRef, useState } from "react"
import { searchProducts } from "../api/api"
import { useQuery } from "@tanstack/react-query"
import type { ProductPreview } from "../types/types"
import useDebounce from "../hooks/useDebounce"
import { Link, useSearchParams } from "react-router"
import Field from "./Field"
import { Button } from "./Button"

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
        }

        document.addEventListener('mousedown', handleClickOutside)

        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    const handleSelectProduct = () => {
        setIsOpen(false)
        setSearchQuery('')
    }

    const showDropdown = isOpen && debounceQuery.length > 0 && (isFetching || (products && products.length > 0))

    return (
        <>
            {isOpen && (
                <div
                    onClick={() => setIsOpen(false)}
                    className='fixed inset-0 z-40 bg-black/50'
                />
            )}
            <form 
                ref={searchRef}
                onSubmit={(e) => e.preventDefault()}
                className={`
                    relative z-50 flex h-14 flex-col rounded-[30px]
                    ${showDropdown ? 'rounded-b-none' : ''}
                    ${isOpen ? 'bg-white' : 'bg-surface hover:bg-black/10'}
                `}
            >
                <Field
                    id="search"
                    type="search"
                    value={searchQuery}
                    placeholder="Искать"
                    onFocus={() => setIsOpen(true)}
                    onChange={(e) => {
                        setSearchQuery(e.target.value)
                        setIsOpen(true)
                    }}
                    inputClassName="outline-none"
                    leading={
                        <svg className="size-5 shrink-0 text-neutral-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                            <circle cx="11" cy="11" r="7"/>
                            <path d="m20 20-3.5-3.5"/>
                        </svg>
                    }
                    trailing={
                        searchQuery.length > 0 && (
                            <Button
                                onClick={() => {
                                    setSearchQuery('')
                                    setIsOpen(false)
                                }}
                                className={`
                                    absolute right-3 text-neutral-400 hover:text-neutral-700
                                    ${isOpen ? 'bg-white hover:bg-white' : 'bg-surface hover:bg-surface'}
                                `}
                            >
                                ✕
                            </Button>
                        )
                    }
                />

                {showDropdown && (
                    <div className="absolute inset-x-0 top-full rounded-b-[30px] bg-white p-3 shadow-lg">
                        {isFetching && <span>Поиск товара...</span>}
                        {!isFetching && products && products.length > 0 && (
                            <ul className="flex flex-wrap gap-2 py-1">
                                {products.map((product) => 
                                    <li key={product.id}>
                                        <Link 
                                            to={`product/${product.id}`}
                                            onClick={handleSelectProduct}
                                            className="block rounded-full bg-surface px-3 py-1.5 text-sm transition-colors hover:bg-neutral-200"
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
        </>
    )
}
