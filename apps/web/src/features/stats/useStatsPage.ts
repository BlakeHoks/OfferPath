import { useQuery } from '@tanstack/react-query'
import { apiClient } from '@/shared/lib/apiClient'
import type { StreakData, ActivityPoint, MetricsData } from '@/entities/stats/types'

export const useStreak = () =>
  useQuery({
    queryKey: ['applications', 'streak'],
    queryFn: () =>
      apiClient.get<StreakData>('/applications/streak').then((r) => r.data),
  })

export const useActivity = (days: number) =>
  useQuery({
    queryKey: ['applications', 'activity', days],
    queryFn: () =>
      apiClient
        .get<ActivityPoint[]>('/applications/activity', { params: { days } })
        .then((r) => r.data),
  })

export const useMetrics = () =>
  useQuery({
    queryKey: ['applications', 'metrics'],
    queryFn: () =>
      apiClient.get<MetricsData>('/applications/metrics').then((r) => r.data),
  })
