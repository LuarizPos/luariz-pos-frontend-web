import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppLayout } from './routes/app-layout'
import { PosPage } from './routes/pos'
import { ProductsPage } from './routes/products'
import { LoginPage } from './routes/login'
import { RequireAuth } from './routes/require-auth'
import { NotFoundPage } from './routes/not-found'
import { SettingsPage } from './routes/settings'
import { TransactionsPage } from './routes/transactions'
import { DashboardPage } from './routes/dashboard'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <Navigate to="/dashboard" replace /> },
          { path: 'register', element: <PosPage /> },
          { path: 'produk', element: <ProductsPage /> },
          { path: 'dashboard', element: <DashboardPage /> },
          { path: 'transaksi', element: <TransactionsPage /> },
          { path: 'settings', element: <SettingsPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
  {
    // Tujuan redirect handleUnauthorized() saat token kedaluwarsa
    path: '/login',
    element: <LoginPage />,
  },
  { path: '*', element: <NotFoundPage /> },
])
