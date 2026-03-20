import { Card } from '@/shared/ui/Card/Card'
import { Skeleton } from '@/shared/ui/Skeleton/Skeleton'
import { useStats } from '@/features/applications/useStats'
import { APP_STATUS_LABEL, STATUS_COLOR, type AppStatus } from '@/entities/application/types'
import styles from './FunnelWidget.module.css'

const FUNNEL_ORDER: AppStatus[] = ['SENT', 'HR_SCREEN', 'TECH_INTERVIEW', 'OFFER']

export const FunnelWidget = () => {
  const { data, isLoading } = useStats()

  const countByStatus = Object.fromEntries(
    (data ?? []).map((item) => [item.status, item._count.status]),
  ) as Partial<Record<AppStatus, number>>

  const total = Object.values(countByStatus).reduce((sum, n) => sum + (n ?? 0), 0)
  const rejectedCount = countByStatus['REJECTED'] ?? 0

  const maxCount = Math.max(
    ...FUNNEL_ORDER.map((s) => countByStatus[s] ?? 0),
    1,
  )

  return (
    <Card className={styles.card}>
      <p className={styles.title}>Воронка конверсии</p>

      {isLoading ? (
        <div className={styles.skeletons}>
          {FUNNEL_ORDER.map((s) => (
            <Skeleton key={s} height={40} />
          ))}
        </div>
      ) : (
        <>
          <div className={styles.funnel}>
            {FUNNEL_ORDER.map((status) => {
              const count = countByStatus[status] ?? 0
              const pct = total > 0 ? Math.round((count / total) * 100) : 0
              const widthPct = Math.max((count / maxCount) * 100, 8)

              return (
                <div key={status} className={styles.row}>
                  <div className={styles.labelRow}>
                    <span className={styles.statusLabel}>
                      {APP_STATUS_LABEL[status]}
                    </span>
                    <span className={styles.count}>
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className={styles.barTrack}>
                    <div
                      className={styles.barFill}
                      style={{
                        width: `${widthPct}%`,
                        backgroundColor: STATUS_COLOR[status],
                      }}
                    />
                  </div>
                </div>
              )
            })}
          </div>

          <div className={styles.rejected}>
            <span
              className={styles.rejectedDot}
              style={{ backgroundColor: STATUS_COLOR.REJECTED }}
            />
            <span className={styles.rejectedLabel}>
              {APP_STATUS_LABEL.REJECTED}
            </span>
            <span className={styles.rejectedCount}>{rejectedCount}</span>
          </div>
        </>
      )}
    </Card>
  )
}
