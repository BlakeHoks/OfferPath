import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/shared/lib/apiClient'

const QUERY_KEY = ['telegram', 'status']

export const useTelegramStatus = () => {
  return useQuery<{ linked: boolean }>({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const { data } = await apiClient.get<{ linked: boolean }>('/telegram/status')
      return data
    },
  })
}

export const useGenerateTelegramLink = () => {
  return useMutation({
    mutationFn: async () => {
      const { data } = await apiClient.post<{ token: string; deepLink: string }>('/telegram/generate-link')
      return data
    },
  })
}

export const useUnlinkTelegram = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async () => {
      await apiClient.delete('/telegram/unlink')
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY })
    },
  })
}
