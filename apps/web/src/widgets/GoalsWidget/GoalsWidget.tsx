import { useState, useEffect, useRef, type CSSProperties } from 'react'
import { Pencil, Check, X, CheckCircle, Info } from 'lucide-react'
import clsx from 'clsx'
import { Card } from '@/shared/ui/Card/Card'
import { Skeleton } from '@/shared/ui/Skeleton/Skeleton'
import { Tooltip } from '@/shared/ui/Tooltip/Tooltip'
import { useToast } from '@/shared/ui/Toast/useToast'
import { useGoals, useUpsertGoal } from '@/features/goals/useGoals'
import { useProgress, type ProgressItem } from '@/features/goals/useProgress'
import { GOAL_TYPE_LABEL, GOAL_TYPES, type GoalType } from '@/entities/goal/types'
import styles from './GoalsWidget.module.css'

interface GoalRowProps {
  type: GoalType
  target?: number
  current: number
}

const GoalRow = ({ type, target, current }: GoalRowProps) => {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(String(target ?? ''))
  const toast = useToast()
  const upsert = useUpsertGoal()

  const isDone = target != null && current >= target
  const pct = target != null ? Math.min(current / target, 1) : 0

  const handleSave = async () => {
    const num = parseInt(value, 10)
    if (!num || num < 1) return
    await upsert.mutateAsync({ type, target: num })
    toast.success('Цель сохранена')
    setEditing(false)
  }

  const handleCancel = () => {
    setValue(String(target ?? ''))
    setEditing(false)
  }

  return (
    <li className={styles.rowWrap}>
      <div className={styles.row}>
        <span className={styles.rowLabel}>{GOAL_TYPE_LABEL[type]}</span>

        {editing ? (
          <div className={styles.editGroup}>
            <input
              type="number"
              min="1"
              className={styles.input}
              value={value}
              aria-label={`Цель ${GOAL_TYPE_LABEL[type]}`}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSave()
                if (e.key === 'Escape') handleCancel()
              }}
              autoFocus
            />
            <button
              className={clsx(styles.iconBtn, styles.confirmBtn)}
              onClick={handleSave}
              disabled={upsert.isPending}
              aria-label="Сохранить"
            >
              <Check size={14} />
            </button>
            <button
              className={clsx(styles.iconBtn, styles.cancelBtn)}
              onClick={handleCancel}
              aria-label="Отменить"
            >
              <X size={14} />
            </button>
          </div>
        ) : (
          <div className={styles.viewGroup}>
            <span className={clsx(styles.progressText, isDone && styles.progressTextDone)}>
              {target != null ? `${current} / ${target}` : String(current)}
            </span>

            {isDone && (
              <CheckCircle size={14} className={styles.doneIcon} aria-hidden="true" />
            )}
            <Tooltip content="Редактировать цель" placement="left">
              <button
                className={clsx(styles.iconBtn, styles.editBtn, isDone && styles.editBtnDone)}
                onClick={() => {
                  setValue(String(target ?? ''))
                  setEditing(true)
                }}
                aria-label={`Редактировать цель: ${GOAL_TYPE_LABEL[type]}`}
              >
                <Pencil size={14} />
              </button>
            </Tooltip>
          </div>
        )}
      </div>

      {target != null && (
        <div className={styles.progressWrap}>
          <div
            className={clsx(styles.progressFill, isDone && styles.progressFillDone)}
            style={{ '--progress': pct } as CSSProperties}
          />
        </div>
      )}
    </li>
  )
}

export const GoalsWidget = () => {
  const { data: goals, isLoading: goalsLoading } = useGoals()
  const { data: progress } = useProgress()
  const toast = useToast()
  const prevProgress = useRef<ProgressItem[] | null>(null)

  useEffect(() => {
    if (!progress) return
    if (!prevProgress.current) {
      prevProgress.current = progress
      return
    }
    for (const item of progress) {
      if (item.target === null) continue
      const prev = prevProgress.current.find((p) => p.type === item.type)
      if (prev && prev.current < item.target && item.current >= item.target) {
        toast.success(`${GOAL_TYPE_LABEL[item.type]}: цель выполнена!`)
      }
    }
    prevProgress.current = progress
  }, [progress])

  const targetByType = Object.fromEntries(
    (goals ?? []).map((g) => [g.type, g.target]),
  ) as Partial<Record<GoalType, number>>

  const currentByType = Object.fromEntries(
    (progress ?? []).map((p) => [p.type, p.current]),
  ) as Partial<Record<GoalType, number>>

  return (
    <Card className={styles.card}>
      <div className={styles.header}>
        <p className={styles.title}>Цели</p>
        <Tooltip content="Установите цели по количеству откликов" placement="bottom">
          <button type="button" className={styles.infoBtn} aria-label="Подробнее о целях">
            <Info size={16} />
          </button>
        </Tooltip>
      </div>

      {goalsLoading ? (
        <div className={styles.list}>
          {GOAL_TYPES.map((t) => (
            <Skeleton key={t} height={36} className={styles.skeletonRow} />
          ))}
        </div>
      ) : (
        <ul className={styles.list}>
          {GOAL_TYPES.map((type) => (
            <GoalRow
              key={type}
              type={type}
              target={targetByType[type]}
              current={currentByType[type] ?? 0}
            />
          ))}
        </ul>
      )}
    </Card>
  )
}
