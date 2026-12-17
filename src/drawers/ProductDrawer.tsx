import { useQuery, useQueryClient, type InfiniteData } from "@tanstack/react-query"
import { useParams } from "react-router"
import Drawer from "../components/Drawer"
import Counter from "../components/Counter"
import Image from "../components/Image"
import Loader from "../ui/Loader"
import { Swiper, SwiperSlide} from "swiper/react"
import { getProductById, type ProductsPage } from "../api/catalog"
import { useOrderStore } from "../store/useOrderStore"
import { useOverlay } from "../hooks/useOverlay"
import { categoryLabel } from "../lib/categories"
import { finalPrice, formatPrice } from "../lib/price"
import type { Product, ProductPreview } from "../types/types"
import 'swiper/css'

export default function ProductDrawer() {
    const { id } = useParams()
    const productId = Number(id)

    const queryClient = useQueryClient()
    const { close } = useOverlay()

    const count = useOrderStore((state) => state.composition[productId]?.count ?? 0)

    const { data: product, isError } = useQuery<Product>({
        queryKey: ['product', productId],
        queryFn: ({ signal }) => getProductById(productId, signal),
        enabled: Number.isFinite(productId),
        retry: false,
        placeholderData: (): Product | undefined => {
            const lists = queryClient.getQueriesData<InfiniteData<ProductsPage>>({
                queryKey: ['products']
            })

            for (const [, list] of lists) {
                for (const page of list?.pages ?? []) {
                    const found: ProductPreview | undefined = page.products.find((item) => item.id === productId)

                    if (found) {
                        return { ...found, images: [found.thumbnail] } as Product
                    }
                }
            }

            return undefined
        }
    })

    const price = product ? finalPrice(product.price, product.discountPercentage) : 0
    const hasDiscount = (product?.discountPercentage ?? 0) >= 1

    return (
        <Drawer
            onClose={close}
            title={product?.title}
            widthClassName="sm:w-[560px]"
        >
            {!product && !isError && <Loader className="h-[60vh]" />}
            {isError && <p>Не удалось загрузить товар</p>}

            {product && (
                <div className="flex flex-col gap-5">
                    <div className="relative">
                        {count > 0 && (
                            <div className="absolute z-10 flex h-full w-full items-center justify-center rounded-2xl bg-gray-500/50">
                                <span className="animate-slide-up text-[40px] text-white">
                                    {count}
                                </span>
                            </div>
                        )}
                        <Swiper 
                            className={`grid gap-2 ${product.images.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}
                            slidesPerView={1}
                            spaceBetween={50}
                        >
                            {product.images.map((image) => (
                                <SwiperSlide key={image} className="group aspect-square rounded-2xl bg-white p-3">
                                    <Image
                                        src={image}
                                        alt={product.title}
                                        title={product.title}
                                    />
                                </SwiperSlide>
                            ))}
                        </Swiper>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-baseline gap-2">
                            <span className="text-2xl font-black">{formatPrice(price)}</span>
                            {hasDiscount && (
                                <>
                                    <s className="text-neutral-400">{formatPrice(product.price)}</s>
                                    <span className="text-accent">−{Math.round(product.discountPercentage)}%</span>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2 text-sm">
                        <span className="rounded-full bg-white px-3 py-1">
                            {categoryLabel(product.category)}
                        </span>
                        {product.brand && (
                            <span className="rounded-full bg-white px-3 py-1">{product.brand}</span>
                        )}
                        {product.rating > 0 && (
                            <span className="rounded-full bg-white px-3 py-1">★ {product.rating.toFixed(1)}</span>
                        )}
                        <span className="rounded-full bg-white px-3 py-1">
                            {product.stock > 0 ? `В наличии: ${product.stock} шт.` : 'Нет в наличии'}
                        </span>
                    </div>

                    {product.description && (
                        <div className="rounded-2xl bg-white p-4">
                            <h3 className="mb-1">Описание</h3>
                            <p>{product.description}</p>
                        </div>
                    )}

                    {(product.weight || product.shippingInformation || product.returnPolicy) && (
                        <ul className="flex flex-col gap-1 rounded-2xl bg-white p-4 text-sm">
                            {product.weight > 0 && <li>Вес: {product.weight} г</li>}
                            {product.shippingInformation && <li>{product.shippingInformation}</li>}
                            {product.returnPolicy && <li>{product.returnPolicy}</li>}
                        </ul>
                    )}

                    <Counter
                        variant="card"
                        product={{
                            id: product.id,
                            title: product.title,
                            price,
                            stock: product.stock,
                            image: product.thumbnail
                        }}
                    />
                </div>
            )}
        </Drawer>
    )
}