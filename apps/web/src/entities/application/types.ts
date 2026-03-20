export type AppStatus = 'SENT' | 'HR_SCREEN' | 'TECH_INTERVIEW' | 'OFFER' | 'REJECTED'

export interface Application {
  id: string
  userId: string
  company: string
  position: string
  status: AppStatus
  link?: string
  notes?: string
  appliedAt: string
  createdAt: string
  updatedAt: string
}

export interface StatusHistoryEntry {
  id: string
  status: AppStatus
  changedAt: string
}

export interface ApplicationDetail extends Application {
  statusHistory: StatusHistoryEntry[]
}

export const APP_STATUS_LABEL: Record<AppStatus, string> = {
  SENT: 'Отправлен',
  HR_SCREEN: 'HR-скрининг',
  TECH_INTERVIEW: 'Техническое',
  OFFER: 'Оффер',
  REJECTED: 'Отказ',
}

export const STATUS_COLOR: Record<AppStatus, string> = {
  SENT: '#8A8F98',
  HR_SCREEN: '#3b82f6',
  TECH_INTERVIEW: '#f59e0b',
  OFFER: '#22c55e',
  REJECTED: '#ef4444',
}

export const APP_STATUS_OPTIONS: { value: AppStatus; label: string }[] = [
  { value: 'SENT', label: 'Отправлен' },
  { value: 'HR_SCREEN', label: 'HR-скрининг' },
  { value: 'TECH_INTERVIEW', label: 'Техническое' },
  { value: 'OFFER', label: 'Оффер' },
  { value: 'REJECTED', label: 'Отказ' },
]
