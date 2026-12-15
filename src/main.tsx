import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'

import App from './components/App.tsx'
import RequireAuth from './components/RequireAuth.tsx'
import LoginDrawer from './drawers/LoginDrawer.tsx'
import RegisterDrawer from './drawers/RegisterDrawer.tsx'
import ProductDrawer from './drawers/ProductDrawer.tsx'
import CheckoutDrawer from './drawers/CheckoutDrawer.tsx'
import ProfileDrawer from './drawers/ProfileDrawer.tsx'
import Dashboard from './admin/Dashboard.tsx'
import AddressModalLazy from './components/address/AddressModalLazy.tsx'

import './styles/index.css'

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            refetchOnWindowFocus: false,
        },
    },
})

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <QueryClientProvider client={queryClient}>
            <ReactQueryDevtools initialIsOpen={false} />
            <BrowserRouter>
                <Routes>
                    <Route path='/' element={<App />}>
                        <Route path='login' element={<LoginDrawer />} />
                        <Route path='register' element={<RegisterDrawer />} />
                        <Route path='product/:id' element={<ProductDrawer />} />
                        <Route path='checkout' element={<CheckoutDrawer />} />
                        <Route path='address' element={<AddressModalLazy />} />

                        <Route element={<RequireAuth />}>
                            <Route path='profile' element={<ProfileDrawer />} />
                        </Route>

                        <Route element={<RequireAuth role='admin' />}>
                            <Route path='admin' element={<Dashboard />} />
                        </Route>

                        <Route path='*' element={<Navigate to='/' replace />} />
                    </Route>
                </Routes>
            </BrowserRouter>
        </QueryClientProvider>
    </StrictMode>,
)