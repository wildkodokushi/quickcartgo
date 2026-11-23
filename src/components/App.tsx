import { Outlet } from "react-router";
import Header from "../layout/Header";
import OrderComposition from "./OrderComposition/OrderComposition";
import Filter from "./Filter";

export default function App() {
    return (
        <>
            <Header />
            <div className="app-grid px-4 py-4 text-neutral-900">
                <Filter />
                <main className="min-h-[calc(100dvh-7rem)] rounded-2xl bg-white">
                    <div className="p-4">
                        <Outlet />
                    </div>
                </main>
                <OrderComposition />
            </div>
        </>
    )
}