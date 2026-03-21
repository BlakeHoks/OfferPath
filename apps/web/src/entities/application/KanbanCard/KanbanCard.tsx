import { forwardRef } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Calendar, ExternalLink, Trash2 } from 'lucide-react'
import clsx from 'clsx'
import type { Application } from '@/entities/application/types'
import styles from './KanbanCard.module.css'

interface KanbanCardProps {
  application: Application
  onDelete: (id: string) => void
  onOpen?: (id: string) => void
  isDragOverlay?: boolean
}

const KanbanCardInner = forwardRef<HTMLDivElement, KanbanCardProps & {
  style?: React.CSSProperties
  listeners?: Record<string, unknown>
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  attributes?: Record<string, any>
  isDragging?: boolean
}>(({ application, onDelete, onOpen, isDragOverlay, style, listeners, attributes, isDragging }, ref) => {
  const { id, company, position, notes, link, appliedAt } = application

  const formattedDate = new Date(appliedAt).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'short',
  })

  return (
    <div
      ref={ref}
      className={clsx(
        styles.card,
        isDragging && styles.dragging,
        isDragOverlay && styles.overlay,
      )}
      style={style}
      {...attributes}
      {...listeners}
    >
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

      {notes && <p className={styles.notes}>{notes}</p>}

      <div className={styles.footer}>
        <div className={styles.meta}>
          <span className={styles.date}>
            <Calendar size={11} />
            {formattedDate}
          </span>
          {link && (
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.link}
              aria-label="Открыть вакансию"
              onClick={(e) => e.stopPropagation()}
            >
              <ExternalLink size={11} />
            </a>
          )}
        </div>

        <button
          type="button"
          className={styles.deleteBtn}
          aria-label="Удалить отклик"
          onClick={(e) => {
            e.stopPropagation()
            onDelete(id)
          }}
        >
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  )
})

KanbanCardInner.displayName = 'KanbanCardInner'

export const KanbanCard = ({ application, onDelete, onOpen }: KanbanCardProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: application.id, data: { application } })

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <KanbanCardInner
      ref={setNodeRef}
      application={application}
      onDelete={onDelete}
      onOpen={onOpen}
      style={style}
      listeners={listeners}
      attributes={attributes}
      isDragging={isDragging}
    />
  )
}

export const KanbanCardOverlay = ({ application, onDelete }: Omit<KanbanCardProps, 'onOpen'>) => (
  <KanbanCardInner
    application={application}
    onDelete={onDelete}
    isDragOverlay
  />
)
