import { PieChart, Pie, Cell, Tooltip } from 'recharts'

import { Info } from 'lucide-react'
import { Card } from '@/shared/ui/Card/Card'
import { Skeleton } from '@/shared/ui/Skeleton/Skeleton'
import { Tooltip as UiTooltip } from '@/shared/ui/Tooltip/Tooltip'
import { useStats } from '@/features/applications/useStats'
import { APP_STATUS_LABEL, STATUS_COLOR, type AppStatus } from '@/entities/application/types'
import styles from './StatsWidget.module.css'

const STATUS_ORDER: AppStatus[] = [
  'SENT',
  'HR_SCREEN',
  'TECH_INTERVIEW',
  'OFFER',
  'REJECTED',
]

const PLACEHOLDER_DATA = [{ value: 1 }]

const prefersReducedMotion =
  typeof window !== 'undefined'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false

interface ChartTooltipPayload {
  name: string
  value: number
}

interface ChartTooltipProps {
  active?: boolean
  payload?: ChartTooltipPayload[]
}

const ChartTooltip = ({ active, payload }: ChartTooltipProps) => {
  if (!active || !payload?.length) return null
  const { name, value } = payload[0]
  return (
    <div className={styles.tooltip}>
      <span className={styles.tooltipDot} data-status={name as AppStatus} />
      <span className={styles.tooltipLabel}>{APP_STATUS_LABEL[name as AppStatus]}</span>
      <span className={styles.tooltipCount}>{value}</span>
    </div>
  )
}

export const StatsWidget = () => {
  const { data, isLoading } = useStats()

  const countByStatus = Object.fromEntries(
    (data ?? []).map((item) => [item.status, item._count.status]),
  ) as Partial<Record<AppStatus, number>>

  const total = Object.values(countByStatus).reduce(
    (sum, n) => sum + (n ?? 0),
    0,
  )

  const chartData = STATUS_ORDER
    .map((status) => ({ name: status, value: countByStatus[status] ?? 0 }))
    .filter((d) => d.value > 0)

  const isEmpty = total === 0

  return (
    <Card className={styles.card}>
      <div className={styles.header}>
        <p className={styles.title}>Статистика</p>
        <UiTooltip content="Распределение откликов по статусам" placement="bottom">
          <button type="button" className={styles.infoBtn} aria-label="Подробнее о статистике">
            <Info size={16} />
          </button>
        </UiTooltip>
      </div>

      {isLoading ? (
        <>
          <Skeleton height={160} width={160} className={styles.skeletonDonut} />
          <div className={styles.list}>
            {STATUS_ORDER.map((s) => (
              <Skeleton key={s} height={20} className={styles.skeletonRow} />
            ))}
          </div>
        </>
      ) : (
        <>
          {/* Donut chart + center KPI */}
          <div
            className={styles.chartWrap}
            role="img"
            aria-label={`Распределение откликов: всего ${total}`}
          >
            <PieChart width={160} height={160}>
              <Pie
                data={isEmpty ? PLACEHOLDER_DATA : chartData}
                cx={75}
                cy={75}
                innerRadius={54}
                outerRadius={72}
                dataKey="value"
                strokeWidth={0}
                isAnimationActive={!prefersReducedMotion}
                animationDuration={400}
                animationEasing="ease-out"
              >
                {isEmpty ? (
                  <Cell fill="rgba(255,255,255,0.06)" />
                ) : (
                  chartData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={STATUS_COLOR[entry.name as AppStatus]}
                      opacity={0.9}
                    />
                  ))
                )}
              </Pie>
              {!isEmpty && (
                <Tooltip
                  content={<ChartTooltip />}
                  cursor={false}
                />
              )}
            </PieChart>

            {/* Center text overlay — no inline styles on HTML elements */}
            <div className={styles.chartCenter}>
              <span className={styles.centerTotal}>{total}</span>
              <span className={styles.centerLabel}>всего</span>
            </div>
          </div>

          {/* Status list — serves as a11y data table fallback */}
          <ul className={styles.list} aria-label="Статистика по статусам">
            {STATUS_ORDER.map((status) => (
              <li key={status} className={styles.row}>
                <span className={styles.dot} data-status={status} />
                <span className={styles.statusLabel}>
                  {APP_STATUS_LABEL[status]}
                </span>
                <span className={styles.count}>
                  {countByStatus[status] ?? 0}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  )
}
