import { api, unwrap } from './client'
import type { ApiEnvelope } from '@/types'

export type DashboardPeriod = 'today' | '7d' | '30d' | '90d' | '180d' | '365d' | 'all'

export interface DashboardData {
  period?: string
  total_transactions: number
  total_revenue: number
  items_sold: number
  total_customers: number
}

export async function fetchDashboard(period: DashboardPeriod): Promise<DashboardData> {
  const { data } = await api.post<ApiEnvelope<any>>(
    '/v1/dashboard',
    { Dashboard: { period } },
    { timeout: 15000 },
  )
  const res = unwrap<any>(data) || {}
  return {
    period: res.period ?? period,
    total_transactions: Number(res.total_transactions ?? 0),
    total_revenue: Number(res.total_revenue ?? 0),
    items_sold: Number(res.items_sold ?? 0),
    total_customers: Number(res.total_customers ?? 0),
  }
}
