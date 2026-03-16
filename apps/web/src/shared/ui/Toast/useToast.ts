import { useToastStore } from './toastStore'

export const useToast = () => {
  const { push, dismiss } = useToastStore()
  return {
    success: (title: string, description?: string) => push({ variant: 'success', title, description }),
    error:   (title: string, description?: string) => push({ variant: 'error',   title, description }),
    warning: (title: string, description?: string) => push({ variant: 'warning', title, description }),
    info:    (title: string, description?: string) => push({ variant: 'info',    title, description }),
    dismiss,
  }
}
