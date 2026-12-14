import { useQuery } from '@tanstack/react-query'
import { fetchDashboard, type DashboardPeriod } from '@/api/dashboard'

export function useDashboard(period: DashboardPeriod) {
  return useQuery({
    queryKey: ['dashboard', period],
    queryFn: () => fetchDashboard(period),
  })
}
