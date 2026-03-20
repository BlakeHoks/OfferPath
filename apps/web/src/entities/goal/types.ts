export type GoalType = 'DAILY' | 'WEEKLY' | 'MONTHLY'

export interface Goal {
  id: string
  userId: string
  type: GoalType
  target: number
}

export const GOAL_TYPE_LABEL: Record<GoalType, string> = {
  DAILY: 'День',
  WEEKLY: 'Неделя',
  MONTHLY: 'Месяц',
}

export const GOAL_TYPES: GoalType[] = ['DAILY', 'WEEKLY', 'MONTHLY']
