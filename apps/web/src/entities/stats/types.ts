export interface StreakData {
  currentStreak: number
  longestStreak: number
}

export interface ActivityPoint {
  date: string
  count: number
}

export interface MetricsData {
  total: number
  activeCount: number
  offerConversionPct: number
  avgDaysToResponse: number | null
}
