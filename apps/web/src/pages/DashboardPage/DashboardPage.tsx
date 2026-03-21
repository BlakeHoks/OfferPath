import { useState } from 'react'
import { Inbox, Plus, LayoutGrid, Columns3, List } from 'lucide-react'
import clsx from 'clsx'
import { AppShell } from '@/widgets/AppShell/AppShell'
import { StatsWidget } from '@/widgets/StatsWidget/StatsWidget'
import { GoalsWidget } from '@/widgets/GoalsWidget/GoalsWidget'
import { StreakWidget } from '@/widgets/StreakWidget/StreakWidget'
import { ApplicationDetailModal } from '@/widgets/ApplicationDetailModal/ApplicationDetailModal'
import { KanbanBoard } from '@/widgets/KanbanBoard/KanbanBoard'
import { ApplicationsTable } from '@/entities/application/ApplicationsTable/ApplicationsTable'
import { ApplicationCard } from '@/entities/application/ApplicationCard/ApplicationCard'
import { AddApplicationForm } from '@/features/applications/AddApplicationForm/AddApplicationForm'
import {
  useApplications,
  useCreateApplication,
  useUpdateApplication,
  useDeleteApplication,
} from '@/features/applications/useApplications'
import { Modal } from '@/shared/ui/Modal/Modal'
import { Button } from '@/shared/ui/Button/Button'
import { EmptyState } from '@/shared/ui/EmptyState/EmptyState'
import { Skeleton } from '@/shared/ui/Skeleton/Skeleton'
import { Tooltip } from '@/shared/ui/Tooltip/Tooltip'
import type { AppStatus } from '@/entities/application/types'
import styles from './DashboardPage.module.css'

export const DashboardPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null)
  const [view, setView] = useState<'cards' | 'kanban' | 'table'>('cards')

  const { data: applications, isLoading } = useApplications()
  const createApplication = useCreateApplication()
  const updateApplication = useUpdateApplication()
  const deleteApplication = useDeleteApplication()

  const handleCreate = async (values: {
    company: string
    position: string
    link?: string
    notes?: string
  }) => {
    await createApplication.mutateAsync(values)
    setIsModalOpen(false)
  }

  const handleStatusChange = (id: string, status: AppStatus) => {
    updateApplication.mutate({ id, status })
  }

  const handleDelete = (id: string) => {
    deleteApplication.mutate(id)
  }

  return (
    <AppShell>
      <div className={styles.page}>
        <div className={styles.widgets}>
          <StatsWidget />
          <GoalsWidget />
          <StreakWidget />
        </div>

        <div className={styles.pageHeader}>
          <div>
            <h1 className={styles.title}>Мои отклики</h1>
            <p className={styles.subtitle}>
              {applications ? `${applications.length} откликов` : ''}
            </p>
          </div>

          <div className={styles.headerActions}>
            <div className={styles.viewToggle}>
              <Tooltip content="Карточки" placement="bottom">
                <button
                  type="button"
                  className={clsx(styles.viewBtn, view === 'cards' && styles.viewBtnActive)}
                  onClick={() => setView('cards')}
                  aria-label="Карточки"
                >
                  <LayoutGrid size={16} />
                </button>
              </Tooltip>
              <Tooltip content="Канбан" placement="bottom">
                <button
                  type="button"
                  className={clsx(styles.viewBtn, view === 'kanban' && styles.viewBtnActive)}
                  onClick={() => setView('kanban')}
                  aria-label="Канбан"
                >
                  <Columns3 size={16} />
                </button>
              </Tooltip>
              <Tooltip content="Таблица" placement="bottom">
                <button
                  type="button"
                  className={clsx(styles.viewBtn, view === 'table' && styles.viewBtnActive)}
                  onClick={() => setView('table')}
                  aria-label="Таблица"
                >
                  <List size={16} />
                </button>
              </Tooltip>
            </div>

            <Button variant="cta" onClick={() => setIsModalOpen(true)}>
              <Plus size={16} />
              Добавить отклик
            </Button>
          </div>
        </div>

        {isLoading && (
          <div className={styles.grid}>
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} height={130} borderRadius="var(--radius-md)" />
            ))}
          </div>
        )}

        {!isLoading && applications?.length === 0 && (
          <EmptyState
            icon={<Inbox size={40} />}
            title="Нет откликов"
            description="Добавь первый отклик, чтобы начать отслеживать поиск работы"
            action={
              <Button variant="cta" onClick={() => setIsModalOpen(true)}>
                <Plus size={16} />
                Добавить отклик
              </Button>
            }
            className={styles.emptyState}
          />
        )}

        {!isLoading && applications && applications.length > 0 && view === 'cards' && (
          <div className={styles.grid}>
            {applications.map((app) => (
              <ApplicationCard
                key={app.id}
                application={app}
                onStatusChange={handleStatusChange}
                onDelete={handleDelete}
                onOpen={setSelectedAppId}
              />
            ))}
          </div>
        )}

        {!isLoading && applications && applications.length > 0 && view === 'kanban' && (
          <KanbanBoard
            applications={applications}
            onStatusChange={handleStatusChange}
            onDelete={handleDelete}
            onOpen={setSelectedAppId}
          />
        )}

        {!isLoading && applications && applications.length > 0 && view === 'table' && (
          <ApplicationsTable
            applications={applications}
            onStatusChange={handleStatusChange}
            onDelete={handleDelete}
            onOpen={setSelectedAppId}
          />
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Добавить отклик"
        description="Заполни информацию о вакансии"
        size="sm"
      >
        <AddApplicationForm
          onSubmit={handleCreate}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>

      <ApplicationDetailModal
        applicationId={selectedAppId}
        isOpen={!!selectedAppId}
        onClose={() => setSelectedAppId(null)}
      />
    </AppShell>
  )
}
