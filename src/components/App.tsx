import { Outlet } from "react-router";

import Header from "./Header";

// import Loader from "../ui/Loader";

// import { Suspense } from "react";

export default function App() {
    return (
        <>
            <Header />
            <main>
                <Outlet />
            </main>
        </>
    )
}