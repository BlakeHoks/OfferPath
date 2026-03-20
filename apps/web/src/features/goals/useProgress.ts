import { useQuery } from '@tanstack/react-query'
import { apiClient } from '@/shared/lib/apiClient'
import type { GoalType } from '@/entities/goal/types'

export interface ProgressItem {
  type: GoalType
  current: number
  target: number | null
}

export const useProgress = () =>
  useQuery({
    queryKey: ['goals', 'progress'],
    queryFn: () => apiClient.get<ProgressItem[]>('/goals/progress').then((r) => r.data),
  })
