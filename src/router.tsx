import { createBrowserRouter } from 'react-router-dom'
import { HomePage } from './routes/index'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <HomePage />,
  },
])
