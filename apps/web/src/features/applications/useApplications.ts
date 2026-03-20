import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/shared/lib/apiClient'
import type { Application, ApplicationDetail, AppStatus } from '@/entities/application/types'

const QUERY_KEY = ['applications']

export const useApplications = () => {
  return useQuery<Application[]>({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const { data } = await apiClient.get<Application[]>('/applications')
      return data
    },
  })
}

export const useApplication = (id: string | null) => {
  return useQuery<ApplicationDetail>({
    queryKey: ['applications', id],
    queryFn: async () => {
      const { data } = await apiClient.get<ApplicationDetail>(`/applications/${id}`)
      return data
    },
    enabled: !!id,
  })
}

interface CreateApplicationInput {
  company: string
  position: string
  link?: string
  notes?: string
}

export const useCreateApplication = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: CreateApplicationInput) => {
      const { data } = await apiClient.post<Application>('/applications', input)
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY })
      queryClient.invalidateQueries({ queryKey: ['goals', 'progress'] })
      queryClient.invalidateQueries({ queryKey: ['applications', 'streak'] })
      queryClient.invalidateQueries({ queryKey: ['applications', 'activity'] })
      queryClient.invalidateQueries({ queryKey: ['applications', 'metrics'] })
    },
  })
}

export const useUpdateApplication = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...input }: Partial<CreateApplicationInput> & { id: string; status?: AppStatus }) => {
      const { data } = await apiClient.patch<Application>(`/applications/${id}`, input)
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY })
      queryClient.invalidateQueries({ queryKey: ['applications', 'stats'] })
      queryClient.invalidateQueries({ queryKey: ['applications', 'streak'] })
      queryClient.invalidateQueries({ queryKey: ['applications', 'metrics'] })
    },
  })
}

export const useDeleteApplication = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/applications/${id}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY })
      queryClient.invalidateQueries({ queryKey: ['applications', 'stats'] })
      queryClient.invalidateQueries({ queryKey: ['goals', 'progress'] })
      queryClient.invalidateQueries({ queryKey: ['applications', 'streak'] })
      queryClient.invalidateQueries({ queryKey: ['applications', 'activity'] })
      queryClient.invalidateQueries({ queryKey: ['applications', 'metrics'] })
    },
  })
}
