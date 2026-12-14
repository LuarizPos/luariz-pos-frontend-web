import { useState } from 'react'
import { History, LayoutDashboard, LogOut, Package, Settings, Store } from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useI18n } from '@/i18n'
import { useLogout } from '@/queries/auth'

const menuItems = [
  { to: '/dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard },
  { to: '/register', labelKey: 'nav.register', icon: Store },
  { to: '/produk', labelKey: 'nav.products', icon: Package },
  { to: '/transaksi', labelKey: 'nav.transactions', icon: History },
  { to: '/settings', labelKey: 'nav.settings', icon: Settings },
] as const

type AppSidebarProps = {
  onNavigate?: () => void
}

export function AppSidebar({ onNavigate }: AppSidebarProps) {
  const navigate = useNavigate()
  const { t } = useI18n()
  const logout = useLogout()
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false)

  async function handleLogoutConfirm() {
    const toastId = toast.loading(t('nav.signingOut'))
    try {
      await logout.mutateAsync()
      toast.success(t('nav.signOutSuccess'), { id: toastId })
    } catch {
      toast.error(t('nav.signOutFailed'), { id: toastId })
    } finally {
      setLogoutDialogOpen(false)
      onNavigate?.()
      navigate('/login', { replace: true })
    }
  }

  return (
    <div className="flex h-full flex-col bg-background">
      <div className="border-b px-4 py-4">
        <p className="text-xl font-semibold tracking-tight">{t('app.name')}</p>
        <p className="text-sm text-muted-foreground">{t('app.tagline')}</p>
      </div>

      <nav className="flex flex-1 flex-col gap-2 p-3" aria-label={t('common.mainNav')}>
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
              {t(item.labelKey)}
            </NavLink>
          )
        })}
      </nav>

      <div className="border-t p-3 space-y-2">
        <Button
          type="button"
          variant="ghost"
          className="w-full min-h-12 touch-manipulation justify-start gap-3 px-4 text-base"
          onClick={() => setLogoutDialogOpen(true)}
        >
          <LogOut className="size-5" aria-hidden="true" />
          {t('nav.signOut')}
        </Button>
      </div>

      <Dialog open={logoutDialogOpen} onOpenChange={(open) => !logout.isPending && setLogoutDialogOpen(open)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('nav.signOutConfirmTitle')}</DialogTitle>
            <DialogDescription>{t('nav.signOutConfirmDesc')}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setLogoutDialogOpen(false)}
              disabled={logout.isPending}
            >
              {t('nav.signOutCancel')}
            </Button>
            <Button type="button" variant="destructive" onClick={handleLogoutConfirm} disabled={logout.isPending}>
              {logout.isPending ? t('nav.signingOut') : t('nav.signOutConfirm')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
