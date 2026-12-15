import { useMemo } from "react"
import { useInfiniteQuery } from "@tanstack/react-query"
import { Link, useLocation, useSearchParams } from "react-router"
import { fetchProductsPage } from "../api/catalog"
import Loader from "../ui/Loader"
import Counter from "./Counter"
import Image from "./Image"
import NotFound from "./NotFound"
import { Button } from "./Button"
import { useOrderStore } from "../store/useOrderStore"
import { useIntersection } from "../hooks/useIntersection"
import { categoryLabel } from "../lib/categories"
import { formatPrice, toCartProduct } from "../lib/price"

export default function ProductsPage() {
    const composition = useOrderStore((state) => state.composition)

    const [searchParams] = useSearchParams()
    const { search } = useLocation()

    const category = searchParams.get('category') || 'all'
    const query = searchParams.get('q') || ''

    const {
        data,
        isLoading,
        isError,
        isFetchNextPageError,
        isFetchingNextPage,
        hasNextPage,
        fetchNextPage,
        refetch,
    } = useInfiniteQuery({
        queryKey: ['products', { category, query }],
        queryFn: ({ pageParam, signal }) =>
            fetchProductsPage({ category, query, skip: pageParam, signal }),
        initialPageParam: 0,
        getNextPageParam: (lastPage) => {
            const next = lastPage.skip + lastPage.products.length

            return next < lastPage.total ? next : undefined
        },
        retry: false,
    })

    const products = useMemo(
        () => data?.pages.flatMap((page) => page.products) ?? [],
        [data]
    )

    const sentinelRef = useIntersection<HTMLDivElement>(
        () => { void fetchNextPage() },
        { enabled: hasNextPage && !isFetchingNextPage && !isFetchNextPageError }
    )

    if (isLoading) return <Loader />

    if (isError && products.length === 0) {
        return (
            <div className="flex h-[70vh] flex-col items-center justify-center gap-3">
                <span>Не удалось загрузить товары</span>
                <Button
                    variant="secondary"
                    className="px-6 text-white"
                    onClick={() => refetch()}
                >
                    Повторить
                </Button>
            </div>
        )
    }

    if (products.length === 0) {
        return <NotFound text='Ничего такого не нашлось' />
    }

    return (
        <section>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                {products.map((product) => {
                    const currentCount = composition[product.id]?.count || 0
                    const cartProduct = toCartProduct(product)
                    const hasDiscount = product.discountPercentage >= 1

                    return (
                        <li key={product.id} className="group flex flex-col justify-between">
                            <Link
                                to={{ pathname: `/product/${product.id}`, search }}
                                className="block"
                            >
                                <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl bg-surface p-3">
                                    <Image
                                        src={product.thumbnail}
                                        alt={product.title}
                                        title={product.title}
                                    />
                                    {currentCount > 0 ? (
                                        <span className="absolute flex h-full w-full items-center justify-center rounded-none bg-gray-500/50">
                                            <span className="animate-slide-up text-[40px] text-white select-none">
                                                {currentCount}
                                            </span>
                                        </span>
                                    ) : product.tags[0] && (
                                        <span className="absolute capitalize whitespace-nowrap bottom-2.5 left-2.5 rounded-full bg-neutral-900 px-2 py-0.5 text-[11px] font-semibold text-white">
                                            {product.tags[0]}
                                        </span>
                                    )}
                                </div>

                                <h3 className="mt-2 line-clamp-2 text-[13px] font-normal leading-[1.3] text-neutral-900">
                                    {product.title}
                                </h3>
                                <span className="mt-0.5 block text-[12px] text-neutral-400">
                                    {hasDiscount ? (
                                        <>
                                            <s>{formatPrice(product.price)}</s>
                                            <span className="ml-1.5 text-accent">−{Math.round(product.discountPercentage)}%</span>
                                        </>
                                    ) : (
                                        product.brand ?? categoryLabel(product.category)
                                    )}
                                </span>
                            </Link>

                            <div className="mt-2.5">
                                <Counter
                                    product={cartProduct}
                                    variant='card'
                                />
                            </div>
                        </li>
                    )
                })}
            </ul>

            {isFetchNextPageError && (
                <div className="flex flex-col items-center gap-2 py-6">
                    <span>Не удалось подгрузить товары</span>
                    <Button
                        className="px-6"
                        onClick={() => fetchNextPage()}
                    >
                        Повторить
                    </Button>
                </div>
            )}

            {hasNextPage && !isFetchNextPageError && (
                <div ref={sentinelRef} className="h-20">
                    {isFetchingNextPage && <Loader className="h-20" />}
                </div>
            )}
        </section>
    )
}