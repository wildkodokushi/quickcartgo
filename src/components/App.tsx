import { Outlet } from "react-router";
// import Header from "../layout/Header";
import OrderComposition from "./OrderComposition/OrderComposition";
import Filter from "./Filter";

export default function App() {
    return (
        <div className="flex flex-col min-h-dvh text-neutral-900">
            {/* <Header /> */}
            <div className="flex items-start flex-1 !mx-auto !p-10">
                <Filter />
                <main className="!mx-4 bg-white rounded-2xl">
                    <div className="max-w-[1280px] mx-auto !p-4">
                        <Outlet />
                    </div>
                </main>
                <OrderComposition />
            </div>
        </div>
    )
}