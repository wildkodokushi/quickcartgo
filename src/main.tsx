import { BrowserRouter, Route, Routes, Navigate } from 'react-router'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import App from './components/App.tsx'
import ProductsPage from './components/ProductsPage.tsx'
import PostDetails from './components/ProductDetails.tsx'
import LoginPage from './pages/Login.tsx'
import RegisterPage from './pages/Register.tsx'

import RequireAuth from './components/RequireAuth.tsx'
import Dashboard from './admin/Dashboard.tsx'
import ProfilePage from './pages/Profile.tsx'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'

import './styles/index.css'

const queryClient = new QueryClient({
  // defaultOptions: {
  //   queries: {
  //     staleTime: 1000 * 60 * 5,
  //   }
  // }
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ReactQueryDevtools initialIsOpen={false} />
      <BrowserRouter>
        <Routes>
          <Route path='/' element={<App />}>
            <Route index element={<Navigate to="/products" replace />} />
            <Route path='/products' element={<ProductsPage />} />
            <Route path='/product/:id' element={<PostDetails />} />
            <Route path='/login' element={<LoginPage />} />
            <Route path='/register' element={<RegisterPage />} />

            <Route element={<RequireAuth />}>
              <Route path='/admin' element={<Dashboard />} />
              <Route path='/profile' element={<ProfilePage />} />
              <Route path='/checkout' element />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)