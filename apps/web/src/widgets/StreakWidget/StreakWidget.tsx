import { Flame, Info } from 'lucide-react'
import { Card } from '@/shared/ui/Card/Card'
import { Skeleton } from '@/shared/ui/Skeleton/Skeleton'
import { Tooltip } from '@/shared/ui/Tooltip/Tooltip'
import { useStreak } from '@/features/stats/useStatsPage'
import { pluralize } from '@/shared/lib/pluralize'
import styles from './StreakWidget.module.css'

export const StreakWidget = () => {
  const { data, isLoading } = useStreak()

  const current = data?.currentStreak ?? 0
  const longest = data?.longestStreak ?? 0
  const isActive = current > 0

  return (
    <Card className={styles.card}>
      <div className={styles.header}>
        <p className={styles.title}>Стрик</p>
        <Tooltip content="Серия дней подряд с хотя бы одним откликом" placement="bottom">
          <button type="button" className={styles.infoBtn} aria-label="Что такое стрик">
            <Info size={16} />
          </button>
        </Tooltip>
      </div>

      {isLoading ? (
        <div className={styles.skeletons}>
          <Skeleton height={48} width={48} className={styles.skeletonIcon} />
          <Skeleton height={20} width="60%" />
        </div>
      ) : (
        <div className={styles.content}>
          <div className={styles.iconWrap} data-active={isActive || undefined}>
            <Flame size={28} />
          </div>

          {isActive ? (
            <>
              <span className={styles.streakNumber}>{current}</span>
              <span className={styles.streakLabel}>
                {pluralize(current, ['день', 'дня', 'дней'])} подряд
              </span>
            </>
          ) : (
            <span className={styles.inactive}>Нет активного стрика</span>
          )}

          {longest > 0 && (
            <span className={styles.record}>Рекорд: {longest}</span>
          )}
        </div>
      )}
    </Card>
  )
}
