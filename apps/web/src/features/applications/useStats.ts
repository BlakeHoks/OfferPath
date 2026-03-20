import { useQuery } from '@tanstack/react-query'
import { apiClient } from '@/shared/lib/apiClient'
import type { AppStatus } from '@/entities/application/types'

export interface StatsItem {
  status: AppStatus
  _count: { status: number }
}

export const useStats = () =>
  useQuery({
    queryKey: ['applications', 'stats'],
    queryFn: () =>
      apiClient.get<StatsItem[]>('/applications/stats').then((r) => r.data),
  })
