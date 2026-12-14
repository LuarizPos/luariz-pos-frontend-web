import { useState } from 'react'
import { Menu, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react'
import { Outlet } from 'react-router-dom'
import { AppSidebar } from '@/components/app-sidebar'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/i18n'

const SIDEBAR_KEY = 'luariz-sidebar-open'

function readSidebarOpen(): boolean {
  const saved = localStorage.getItem(SIDEBAR_KEY)
  if (saved === 'false') return false
  if (saved === 'true') return true
  return true
}

/** Layout halaman yang butuh login: sidebar kiri di desktop, menu atas di layar kecil. */
export function AppLayout() {
  const { t } = useI18n()
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(readSidebarOpen)
  const closeMobileMenu = () => setIsMobileOpen(false)
  const toggleSidebar = () => {
    setIsSidebarOpen((open) => {
      const next = !open
      localStorage.setItem(SIDEBAR_KEY, String(next))
      return next
    })
  }

  return (
    <div className="flex min-h-screen w-full">
      {/* Desktop: sidebar kiri, bisa disembunyikan dengan toggle */}
      {isSidebarOpen && (
        <aside id="sidebar-desktop" className="sticky top-0 hidden h-screen w-64 shrink-0 border-r md:block">
          <AppSidebar />
        </aside>
      )}

      <div className="min-w-0 flex-1">
        {/* Desktop: tombol toggle sidebar */}
        <div className="sticky top-0 z-40 hidden border-b bg-background/95 px-3 py-2 backdrop-blur md:block">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={isSidebarOpen ? t('common.hideSidebar') : t('common.showSidebar')}
            aria-expanded={isSidebarOpen}
            aria-controls="sidebar-desktop"
            onClick={toggleSidebar}
          >
            {isSidebarOpen ? <PanelLeftClose /> : <PanelLeftOpen />}
          </Button>
        </div>

        {/* HP: bar atas dengan tombol buka menu */}
        <header className="sticky top-0 z-50 flex items-center gap-2 border-b bg-background/95 px-3 py-2 backdrop-blur md:hidden">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={isMobileOpen ? t('common.closeMenu') : t('common.openMenu')}
            aria-expanded={isMobileOpen}
            aria-controls="menu-mobile"
            onClick={() => setIsMobileOpen((open) => !open)}
          >
            {isMobileOpen ? <X /> : <Menu />}
          </Button>
          <p className="text-lg font-semibold tracking-tight">{t('app.name')}</p>
        </header>

        {/* HP: menu geser dari kiri */}
        {isMobileOpen && (
          <>
            <button
              type="button"
              aria-label={t('common.closeMenu')}
              className="fixed inset-0 z-40 bg-black/50 md:hidden"
              onClick={closeMobileMenu}
            />
            <aside
              id="menu-mobile"
              className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] border-r shadow-lg md:hidden"
            >
              <div className="flex h-full flex-col">
                <div className="flex justify-end border-b bg-background p-2 md:hidden">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={t('common.closeMenuPanel')}
                    onClick={closeMobileMenu}
                  >
                    <X />
                  </Button>
                </div>
                <div className="min-h-0 flex-1">
                  <AppSidebar onNavigate={closeMobileMenu} />
                </div>
              </div>
            </aside>
          </>
        )}

        <Outlet />
      </div>
    </div>
  )
}
