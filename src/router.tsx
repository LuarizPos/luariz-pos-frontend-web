import { createBrowserRouter } from 'react-router-dom'
import { PosPage } from './routes/pos'
import { LoginPage } from './routes/login'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <PosPage />,
  },
  {
    // Tujuan redirect handleUnauthorized() saat token kedaluwarsa
    path: '/login',
    element: <LoginPage />,
  },
])
