import { createBrowserRouter } from 'react-router-dom'
import { AppLayout } from './routes/app-layout'
import { PosPage } from './routes/pos'
import { ProductsPage } from './routes/products'
import { LoginPage } from './routes/login'
import { RequireAuth } from './routes/require-auth'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <PosPage /> },
          { path: 'produk', element: <ProductsPage /> },
        ],
      },
    ],
  },
  {
    // Tujuan redirect handleUnauthorized() saat token kedaluwarsa
    path: '/login',
    element: <LoginPage />,
  },
])
