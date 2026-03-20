import { useState, useMemo } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  useDroppable,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { KanbanCard, KanbanCardOverlay } from '@/entities/application/KanbanCard/KanbanCard'
import { APP_STATUS_LABEL, STATUS_COLOR, type AppStatus } from '@/entities/application/types'
import type { Application } from '@/entities/application/types'
import styles from './KanbanBoard.module.css'

const COLUMNS: AppStatus[] = ['SENT', 'HR_SCREEN', 'TECH_INTERVIEW', 'OFFER', 'REJECTED']

interface KanbanBoardProps {
  applications: Application[]
  onStatusChange: (id: string, status: AppStatus) => void
  onDelete: (id: string) => void
  onOpen: (id: string) => void
}

const KanbanColumn = ({
  status,
  applications,
  onDelete,
  onOpen,
}: {
  status: AppStatus
  applications: Application[]
  onDelete: (id: string) => void
  onOpen: (id: string) => void
}) => {
  const { setNodeRef, isOver } = useDroppable({ id: status })

  return (
    <div
      ref={setNodeRef}
      className={styles.column}
      data-over={isOver || undefined}
    >
      <div className={styles.columnHeader}>
        <span
          className={styles.columnDot}
          style={{ backgroundColor: STATUS_COLOR[status] }}
        />
        <span className={styles.columnTitle}>{APP_STATUS_LABEL[status]}</span>
        <span className={styles.columnCount}>{applications.length}</span>
      </div>

      <SortableContext
        items={applications.map((a) => a.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className={styles.columnCards}>
          {applications.map((app) => (
            <KanbanCard
              key={app.id}
              application={app}
              onDelete={onDelete}
              onOpen={onOpen}
            />
          ))}
        </div>
      </SortableContext>
    </div>
  )
}

export const KanbanBoard = ({
  applications,
  onStatusChange,
  onDelete,
  onOpen,
}: KanbanBoardProps) => {
  const [activeId, setActiveId] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor),
  )

  const columnMap = useMemo(() => {
    const map: Record<AppStatus, Application[]> = {
      SENT: [],
      HR_SCREEN: [],
      TECH_INTERVIEW: [],
      OFFER: [],
      REJECTED: [],
    }
    for (const app of applications) {
      map[app.status].push(app)
    }
    return map
  }, [applications])

  const activeApp = activeId
    ? applications.find((a) => a.id === activeId) ?? null
    : null

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }

  const handleDragOver = (_event: DragOverEvent) => {
    // Visual feedback handled by useDroppable isOver
  }

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null)

    const { active, over } = event
    if (!over) return

    const appId = active.id as string
    const app = applications.find((a) => a.id === appId)
    if (!app) return

    // Determine target column — over.id is either a column status or a card id
    let targetStatus: AppStatus | undefined
    if (COLUMNS.includes(over.id as AppStatus)) {
      targetStatus = over.id as AppStatus
    } else {
      // Dropped over another card — find which column it belongs to
      const overApp = applications.find((a) => a.id === over.id)
      if (overApp) {
        targetStatus = overApp.status
      }
    }

    if (targetStatus && targetStatus !== app.status) {
      onStatusChange(appId, targetStatus)
    }
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className={styles.board}>
        {COLUMNS.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            applications={columnMap[status]}
            onDelete={onDelete}
            onOpen={onOpen}
          />
        ))}
      </div>

      <DragOverlay dropAnimation={null}>
        {activeApp && (
          <KanbanCardOverlay application={activeApp} onDelete={onDelete} />
        )}
      </DragOverlay>
    </DndContext>
  )
}
