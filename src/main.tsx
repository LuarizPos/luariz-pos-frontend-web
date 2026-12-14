import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { Toaster } from '@/components/ui/sonner'
import { I18nProvider } from '@/i18n'
import { router } from './router'
import './globals.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Refetch saat window kembali fokus (mirip perilaku muat ulang lama)
      refetchOnWindowFocus: true,
      retry: 1,
    },
  },
})

const rootElement = document.getElementById('root')
if (!rootElement) {
  throw new Error('Root element #root not found')
}

createRoot(rootElement).render(
  <StrictMode>
    <I18nProvider>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
        <Toaster richColors position="top-right" />
      </QueryClientProvider>
    </I18nProvider>
  </StrictMode>,
)
