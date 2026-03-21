import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/shared/lib/apiClient'

const QUERY_KEY = ['profile']

interface ProfileData {
  positions: string[]
  onboardingCompleted: boolean
}

export const useProfile = (options?: { enabled?: boolean }) => {
  return useQuery<ProfileData>({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const { data } = await apiClient.get<ProfileData>('/profile')
      return data
    },
    enabled: options?.enabled,
  })
}

export const useUpdateProfile = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (positions: string[]) => {
      const { data } = await apiClient.patch<ProfileData>('/profile', { positions })
      return data
    },
    onSuccess: (data) => {
      queryClient.setQueryData(QUERY_KEY, data)
    },
  })
}

export const useCompleteOnboarding = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async () => {
      await apiClient.patch('/profile/onboarding-complete')
    },
    onSuccess: () => {
      queryClient.setQueryData<ProfileData>(QUERY_KEY, (old) =>
        old ? { ...old, onboardingCompleted: true } : old,
      )
    },
  })
}
