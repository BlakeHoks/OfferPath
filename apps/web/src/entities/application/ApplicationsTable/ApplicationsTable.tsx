import { useState, useCallback } from 'react'
import { ArrowUp, ExternalLink, Trash2 } from 'lucide-react'
import clsx from 'clsx'
import { Badge } from '@/shared/ui/Badge/Badge'
import { Select } from '@/shared/ui/Select/Select'
import type { Application, AppStatus } from '@/entities/application/types'
import { APP_STATUS_LABEL, APP_STATUS_OPTIONS } from '@/entities/application/types'
import styles from './ApplicationsTable.module.css'

type BadgeVariant = 'neutral' | 'info' | 'warning' | 'success' | 'danger'

const STATUS_VARIANT: Record<AppStatus, BadgeVariant> = {
  SENT: 'neutral',
  HR_SCREEN: 'info',
  TECH_INTERVIEW: 'warning',
  OFFER: 'success',
  REJECTED: 'danger',
}

type SortKey = 'company' | 'position' | 'status' | 'appliedAt'
type SortDir = 'asc' | 'desc'

const STATUS_ORDER: Record<AppStatus, number> = {
  SENT: 0,
  HR_SCREEN: 1,
  TECH_INTERVIEW: 2,
  OFFER: 3,
  REJECTED: 4,
}

interface ApplicationsTableProps {
  applications: Application[]
  onStatusChange: (id: string, status: AppStatus) => void
  onDelete: (id: string) => void
  onOpen?: (id: string) => void
}

export const ApplicationsTable = ({
  applications,
  onStatusChange,
  onDelete,
  onOpen,
}: ApplicationsTableProps) => {
  const [sortKey, setSortKey] = useState<SortKey>('appliedAt')
  const [sortDir, setSortDir] = useState<SortDir>('desc')

  const handleSort = useCallback(
    (key: SortKey) => {
      if (sortKey === key) {
        setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
      } else {
        setSortKey(key)
        setSortDir(key === 'appliedAt' ? 'desc' : 'asc')
      }
    },
    [sortKey],
  )

  const sorted = [...applications].sort((a, b) => {
    let cmp = 0
    switch (sortKey) {
      case 'company':
        cmp = a.company.localeCompare(b.company, 'ru')
        break
      case 'position':
        cmp = a.position.localeCompare(b.position, 'ru')
        break
      case 'status':
        cmp = STATUS_ORDER[a.status] - STATUS_ORDER[b.status]
        break
      case 'appliedAt':
        cmp = new Date(a.appliedAt).getTime() - new Date(b.appliedAt).getTime()
        break
    }
    return sortDir === 'asc' ? cmp : -cmp
  })

  const renderTh = (key: SortKey, label: string) => {
    const isActive = sortKey === key
    return (
      <th
        className={clsx(styles.th, styles.thSortable)}
        onClick={() => handleSort(key)}
        aria-sort={isActive ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
      >
        <span className={styles.thContent}>
          {label}
          <ArrowUp
            size={12}
            className={clsx(
              styles.sortIcon,
              isActive && styles.sortIconActive,
              isActive && sortDir === 'desc' && styles.sortIconDesc,
            )}
          />
        </span>
      </th>
    )
  }

  return (
    <div className={styles.wrap}>
      <table className={styles.table} role="table">
        <thead>
          <tr>
            {renderTh('company', 'Компания')}
            {renderTh('position', 'Должность')}
            {renderTh('status', 'Статус')}
            {renderTh('appliedAt', 'Дата')}
            <th className={styles.th}>Ссылка</th>
            <th className={styles.th}>Действия</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((app) => (
            <tr
              key={app.id}
              className={clsx(styles.tr, onOpen && styles.trClickable)}
              tabIndex={onOpen ? 0 : undefined}
              onClick={() => onOpen?.(app.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') onOpen?.(app.id)
              }}
            >
              <td className={clsx(styles.td, styles.company)} title={app.company}>
                {app.company}
              </td>
              <td className={clsx(styles.td, styles.position)} title={app.position}>
                {app.position}
              </td>
              <td className={styles.td}>
                <Badge variant={STATUS_VARIANT[app.status]} dot size="sm">
                  {APP_STATUS_LABEL[app.status]}
                </Badge>
              </td>
              <td className={clsx(styles.td, styles.date)}>
                {new Date(app.appliedAt).toLocaleDateString('ru-RU', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </td>
              <td className={styles.td}>
                {app.link ? (
                  <a
                    href={app.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.link}
                    aria-label={`Вакансия ${app.company}`}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <ExternalLink size={13} />
                    Открыть
                  </a>
                ) : (
                  <span className={styles.noLink}>—</span>
                )}
              </td>
              {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/click-events-have-key-events */}
              <td className={styles.td} onClick={(e) => e.stopPropagation()}>
                <div className={styles.actions}>
                  <Select
                    label=""
                    options={APP_STATUS_OPTIONS}
                    value={app.status}
                    className={styles.statusSelect}
                    aria-label="Изменить статус"
                    onChange={(e) =>
                      onStatusChange(app.id, e.target.value as AppStatus)
                    }
                  />
                  <button
                    type="button"
                    className={styles.deleteBtn}
                    aria-label={`Удалить ${app.company}`}
                    onClick={() => onDelete(app.id)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
