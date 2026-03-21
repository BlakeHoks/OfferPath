import { PieChart, Pie, Cell, Tooltip } from 'recharts'

import { TrendingUp, Target, Clock, Zap } from 'lucide-react'
import { AppShell } from '@/widgets/AppShell/AppShell'
import { FunnelWidget } from '@/widgets/FunnelWidget/FunnelWidget'
import { ActivityWidget } from '@/widgets/ActivityWidget/ActivityWidget'
import { Card } from '@/shared/ui/Card/Card'
import { Skeleton } from '@/shared/ui/Skeleton/Skeleton'
import { useMetrics } from '@/features/stats/useStatsPage'
import { useStats } from '@/features/applications/useStats'
import { APP_STATUS_LABEL, STATUS_COLOR, type AppStatus } from '@/entities/application/types'
import styles from './StatsPage.module.css'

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
  label?: string
}

const DonutTooltip = ({ active, payload }: ChartTooltipProps) => {
  if (!active || !payload?.length) return null
  const { name, value } = payload[0]
  return (
    <div className={styles.tooltip}>
      <span className={styles.tooltipDot} style={{ backgroundColor: STATUS_COLOR[name as AppStatus] }} />
      <span className={styles.tooltipLabel}>{APP_STATUS_LABEL[name as AppStatus]}</span>
      <span className={styles.tooltipCount}>{value}</span>
    </div>
  )
}

export const StatsPage = () => {
  const { data: metrics, isLoading: metricsLoading } = useMetrics()
  const { data: statsData, isLoading: statsLoading } = useStats()

  const countByStatus = Object.fromEntries(
    (statsData ?? []).map((item) => [item.status, item._count.status]),
  ) as Partial<Record<AppStatus, number>>

  const total = Object.values(countByStatus).reduce((sum, n) => sum + (n ?? 0), 0)

  const chartData = STATUS_ORDER
    .map((status) => ({ name: status, value: countByStatus[status] ?? 0 }))
    .filter((d) => d.value > 0)

  const isEmpty = total === 0

  const kpis = [
    {
      icon: <TrendingUp size={18} />,
      label: 'Всего откликов',
      value: metrics?.total ?? 0,
      format: (v: number) => String(v),
    },
    {
      icon: <Target size={18} />,
      label: 'Конверсия в оффер',
      value: metrics?.offerConversionPct ?? 0,
      format: (v: number) => `${v}%`,
    },
    {
      icon: <Clock size={18} />,
      label: 'Ср. время ответа',
      value: metrics?.avgDaysToResponse ?? null,
      format: (v: number | null) => (v !== null ? `${v} дн.` : '—'),
    },
    {
      icon: <Zap size={18} />,
      label: 'Активных',
      value: metrics?.activeCount ?? 0,
      format: (v: number) => String(v),
    },
  ]

  return (
    <AppShell>
      <div className={styles.page}>
        {/* KPI Cards */}
        <div className={styles.metricsGrid}>
          {kpis.map((kpi) => (
            <Card key={kpi.label} className={styles.metricCard}>
              {metricsLoading ? (
                <Skeleton height={48} />
              ) : (
                <>
                  <div className={styles.metricIcon}>{kpi.icon}</div>
                  <span className={styles.metricValue}>
                    {kpi.format(kpi.value as never)}
                  </span>
                  <span className={styles.metricLabel}>{kpi.label}</span>
                </>
              )}
            </Card>
          ))}
        </div>

        {/* Charts grid */}
        <div className={styles.chartsGrid}>
          <FunnelWidget />

          <Card className={styles.donutCard}>
            <p className={styles.sectionTitle}>Распределение по статусам</p>

            {statsLoading ? (
              <Skeleton height={200} width={200} className={styles.skeletonDonut} />
            ) : (
              <div className={styles.donutWrap}>
                <div
                  className={styles.chartWrap}
                  role="img"
                  aria-label={`Распределение откликов: всего ${total}`}
                >
                  <PieChart width={200} height={200}>
                    <Pie
                      data={isEmpty ? PLACEHOLDER_DATA : chartData}
                      cx={100}
                      cy={100}
                      innerRadius={68}
                      outerRadius={90}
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
                      <Tooltip content={<DonutTooltip />} cursor={false} />
                    )}
                  </PieChart>

                  <div className={styles.chartCenter}>
                    <span className={styles.centerTotal}>{total}</span>
                    <span className={styles.centerLabel}>всего</span>
                  </div>
                </div>

                <ul className={styles.statusList}>
                  {STATUS_ORDER.map((status) => (
                    <li key={status} className={styles.statusRow}>
                      <span
                        className={styles.statusDot}
                        style={{ backgroundColor: STATUS_COLOR[status] }}
                      />
                      <span className={styles.statusLabel}>
                        {APP_STATUS_LABEL[status]}
                      </span>
                      <span className={styles.statusCount}>
                        {countByStatus[status] ?? 0}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Card>
        </div>

        <ActivityWidget />
      </div>
    </AppShell>
  )
}
