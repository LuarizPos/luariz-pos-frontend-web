import { useState } from 'react'
import { DollarSign, Package, ShoppingCart, Users } from 'lucide-react'
import { errorMessage } from '@/api/client'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useI18n } from '@/i18n'
import { useDashboard } from '@/queries/dashboard'
import type { DashboardPeriod } from '@/api/dashboard'

const PERIODS: DashboardPeriod[] = ['today', '7d', '30d', '90d', '180d', '365d']

export function DashboardPage() {
  const { t, formatMoney } = useI18n()
  const [period, setPeriod] = useState<DashboardPeriod>('today')
  const dash = useDashboard(period)

  const cards = [
    { key: 'tx', label: t('dashboard.totalTransactions'), value: dash.data ? String(dash.data.total_transactions) : '-', icon: ShoppingCart },
    { key: 'rev', label: t('dashboard.totalRevenue'), value: dash.data ? formatMoney(dash.data.total_revenue) : '-', icon: DollarSign },
    { key: 'items', label: t('dashboard.itemsSold'), value: dash.data ? String(dash.data.items_sold) : '-', icon: Package },
    { key: 'cust', label: t('dashboard.totalCustomers'), value: dash.data ? String(dash.data.total_customers) : '-', icon: Users },
  ] as const

  const periodLabel = (p: DashboardPeriod) => {
    const map: Record<DashboardPeriod, string> = {
      today: t('dashboard.period.today'),
      '7d': t('dashboard.period.7d'),
      '30d': t('dashboard.period.30d'),
      '90d': t('dashboard.period.90d'),
      '180d': t('dashboard.period.180d'),
      '365d': t('dashboard.period.365d'),
      all: t('dashboard.period.all'),
    }
    return map[p]
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-4 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t('dashboard.title')}</h1>
          <p className="text-base text-muted-foreground">{t('dashboard.subtitle')}</p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-muted-foreground" htmlFor="period-select">{t('dashboard.filter')}</label>
          <select
            id="period-select"
            aria-label={t('dashboard.filter')}
            value={period}
            onChange={(e) => setPeriod(e.target.value as DashboardPeriod)}
            className="h-10 rounded-md border bg-background px-3 text-sm"
          >
            {PERIODS.map((p) => (
              <option key={p} value={p}>{periodLabel(p)}</option>
            ))}
          </select>
        </div>
      </div>

      {dash.isPending && <p className="text-sm text-muted-foreground">{t('dashboard.loading')}</p>}

      {dash.isError && (
        <Card className="flex flex-col items-start gap-2 p-4">
          <p className="text-sm">{errorMessage(dash.error, t('dashboard.loadError'))}</p>
          <Button variant="outline" onClick={() => dash.refetch()}>{t('common.tryAgain')}</Button>
        </Card>
      )}

      {dash.isSuccess && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((c) => {
            const Icon = c.icon
            return (
              <Card key={c.key} className="p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-muted-foreground">{c.label}</p>
                  <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
                </div>
                <p className="mt-3 text-2xl font-semibold tracking-tight">{c.value}</p>
              </Card>
            )
          })}
        </div>
      )}
    </main>
  )
}
