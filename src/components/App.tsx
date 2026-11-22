import { Outlet } from "react-router";
import Header from "../layout/Header";
import OrderComposition from "./OrderComposition/OrderComposition";
import Filter from "./Filter";

export default function App() {
    return (
        <>
            <Header />
            <div className="flex flex-col min-h-dvh text-neutral-900">
                <div className="flex items-start w-full max-w-[1920px] flex-1 !mx-auto !p-4">
                    <Filter />
                    <main className="flex-1 !mx-4 bg-white rounded-2xl min-h-[calc(100dvh-6rem)]">
                        <div className="container mx-auto !p-4">
                            <Outlet />
                        </div>
                    </main>
                    <OrderComposition />
                </div>
            </div>
        </>
    )
}