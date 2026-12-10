import { LogOut, Package, Store } from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/stores/auth'

const menuItems = [
  { to: '/', label: 'Kasir', icon: Store },
  { to: '/produk', label: 'Produk', icon: Package },
]

type AppSidebarProps = {
  onNavigate?: () => void
}

export function AppSidebar({ onNavigate }: AppSidebarProps) {
  const clearSession = useAuthStore((state) => state.clearSession)
  const navigate = useNavigate()

  function handleLogout() {
    clearSession()
    onNavigate?.()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex h-full flex-col bg-background">
      <div className="border-b px-4 py-4">
        <p className="text-xl font-semibold tracking-tight">LuarizPOS</p>
        <p className="text-sm text-muted-foreground">Kasir</p>
      </div>

      <nav className="flex flex-1 flex-col gap-2 p-3" aria-label="Menu utama">
        {menuItems.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex min-h-12 touch-manipulation items-center gap-3 rounded-lg px-4 py-3 text-base font-medium outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 active:bg-muted ${
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`
              }
            >
              <Icon className="size-5" aria-hidden="true" />
              {item.label}
            </NavLink>
          )
        })}
      </nav>

      <div className="border-t p-3">
        <Button
          type="button"
          variant="ghost"
          className="w-full min-h-12 touch-manipulation justify-start gap-3 px-4 text-base"
          onClick={handleLogout}
        >
          <LogOut className="size-5" aria-hidden="true" />
          Keluar
        </Button>
      </div>
    </div>
  )
}
