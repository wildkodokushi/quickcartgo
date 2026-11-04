import { BrowserRouter, Route, Routes } from 'react-router'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import App from './components/App.tsx'
import UserPage from './components/UserPage.tsx'
import PostsPage from './components/PostsPage.tsx'

import './styles/index.scss'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path='/' element={<App />}>
          <Route path='/users' element={<UserPage />} />
          <Route path='/posts' element={<PostsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)