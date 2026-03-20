import { ExternalLink, Calendar, Trash2 } from 'lucide-react'
import clsx from 'clsx'
import { Card } from '@/shared/ui/Card/Card'
import { Badge } from '@/shared/ui/Badge/Badge'
import { Select } from '@/shared/ui/Select/Select'
import type { Application, AppStatus } from '@/entities/application/types'
import { APP_STATUS_LABEL, APP_STATUS_OPTIONS } from '@/entities/application/types'
import styles from './ApplicationCard.module.css'

type BadgeVariant = 'neutral' | 'info' | 'warning' | 'success' | 'danger'

const STATUS_VARIANT: Record<AppStatus, BadgeVariant> = {
  SENT: 'neutral',
  HR_SCREEN: 'info',
  TECH_INTERVIEW: 'warning',
  OFFER: 'success',
  REJECTED: 'danger',
}

interface ApplicationCardProps {
  application: Application
  onStatusChange: (id: string, status: AppStatus) => void
  onDelete: (id: string) => void
  onOpen?: (id: string) => void
  className?: string
}

export const ApplicationCard = ({
  application,
  onStatusChange,
  onDelete,
  onOpen,
  className,
}: ApplicationCardProps) => {
  const { id, company, position, status, link, notes, appliedAt } = application

  const formattedDate = new Date(appliedAt).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  return (
    <Card className={clsx(styles.card, className)} padding="md">
      <div className={styles.header}>
        <div
          className={clsx(styles.info, onOpen && styles.infoClickable)}
          role={onOpen ? 'button' : undefined}
          tabIndex={onOpen ? 0 : undefined}
          onClick={() => onOpen?.(id)}
          onKeyDown={(e) => { if (e.key === 'Enter') onOpen?.(id) }}
        >
          <p className={styles.company}>{company}</p>
          <p className={styles.position}>{position}</p>
        </div>

        <div className={styles.headerRight}>
          <Badge variant={STATUS_VARIANT[status]} dot size="sm">
            {APP_STATUS_LABEL[status]}
          </Badge>

          <button
            type="button"
            className={styles.deleteBtn}
            aria-label="Удалить отклик"
            onClick={() => onDelete(id)}
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {notes && <p className={styles.notes}>{notes}</p>}

      <div className={styles.footer}>
        <div className={styles.meta}>
          <span className={styles.date}>
            <Calendar size={13} />
            {formattedDate}
          </span>

          {link && (
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.link}
              aria-label="Открыть вакансию"
            >
              <ExternalLink size={13} />
              Вакансия
            </a>
          )}
        </div>

        <Select
          label=""
          options={APP_STATUS_OPTIONS}
          value={status}
          className={styles.statusSelect}
          aria-label="Изменить статус"
          onChange={(e) => onStatusChange(id, e.target.value as AppStatus)}
        />
      </div>
    </Card>
  )
}
