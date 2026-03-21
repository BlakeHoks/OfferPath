import { useState } from 'react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

import clsx from 'clsx'
import { Card } from '@/shared/ui/Card/Card'
import { Skeleton } from '@/shared/ui/Skeleton/Skeleton'
import { useActivity } from '@/features/stats/useStatsPage'
import styles from './ActivityWidget.module.css'

const PERIOD_OPTIONS = [30, 90, 180] as const

const formatDateShort = (dateStr: string) => {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })
}

interface ChartTooltipPayload {
  name: string
  value: number
}

interface ChartTooltipProps {
  active?: boolean
  payload?: ChartTooltipPayload[]
  label?: string
}

const ChartTooltip = ({ active, payload, label }: ChartTooltipProps) => {
  if (!active || !payload?.length) return null
  return (
    <div className={styles.tooltip}>
      <span className={styles.tooltipDate}>{formatDateShort(label as string)}</span>
      <span className={styles.tooltipCount}>{payload[0].value} откликов</span>
    </div>
  )
}

const prefersReducedMotion =
  typeof window !== 'undefined'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false

export const ActivityWidget = () => {
  const [days, setDays] = useState<number>(30)
  const { data, isLoading } = useActivity(days)

  const tickInterval = days <= 30 ? 6 : days <= 90 ? 13 : 29

  return (
    <Card className={styles.card}>
      <div className={styles.header}>
        <p className={styles.title}>Активность</p>
        <div className={styles.toggleGroup}>
          {PERIOD_OPTIONS.map((p) => (
            <button
              key={p}
              type="button"
              className={clsx(styles.toggleBtn, days === p && styles.toggleBtnActive)}
              onClick={() => setDays(p)}
              aria-pressed={days === p}
              aria-label={`${p} дней`}
            >
              {p}д
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <Skeleton height={200} />
      ) : (
        <div className={styles.chartWrap}>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="activityGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#5e6ad2" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#5e6ad2" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="date"
                tickFormatter={formatDateShort}
                interval={tickInterval}
                tick={{ fontSize: 11, fill: '#8a8f98' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: '#8a8f98' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<ChartTooltip />} cursor={false} />
              <Area
                type="monotone"
                dataKey="count"
                stroke="#5e6ad2"
                strokeWidth={2}
                fill="url(#activityGradient)"
                isAnimationActive={!prefersReducedMotion}
                animationDuration={400}
                animationEasing="ease-out"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  )
}
