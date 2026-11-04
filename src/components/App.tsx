import { Outlet } from "react-router";

import Header from "./Header";

export default function App() {
    return (
        <>
            <Header />
            <main className="w-full max-w-4xl mx-auto p-8">
                <Outlet />
            </main>
        </>
    )
}