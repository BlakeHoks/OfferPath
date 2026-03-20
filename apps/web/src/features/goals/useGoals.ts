import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/shared/lib/apiClient'
import { type Goal, type GoalType } from '@/entities/goal/types'

export const useGoals = () =>
  useQuery({
    queryKey: ['goals'],
    queryFn: () => apiClient.get<Goal[]>('/goals').then((r) => r.data),
  })

export const useUpsertGoal = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (dto: { type: GoalType; target: number }) =>
      apiClient.put<Goal>('/goals', dto).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] })
    },
  })
}
