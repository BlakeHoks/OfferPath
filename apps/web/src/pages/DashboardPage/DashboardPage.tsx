import { useState } from 'react'
import { Inbox, Plus } from 'lucide-react'
import { AppShell } from '@/widgets/AppShell/AppShell'
import { StatsWidget } from '@/widgets/StatsWidget/StatsWidget'
import { GoalsWidget } from '@/widgets/GoalsWidget/GoalsWidget'
import { ApplicationDetailModal } from '@/widgets/ApplicationDetailModal/ApplicationDetailModal'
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
import type { AppStatus } from '@/entities/application/types'
import styles from './DashboardPage.module.css'

export const DashboardPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null)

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
        </div>

        <div className={styles.pageHeader}>
          <div>
            <h1 className={styles.title}>Мои отклики</h1>
            <p className={styles.subtitle}>
              {applications ? `${applications.length} откликов` : ''}
            </p>
          </div>

          <Button variant="cta" onClick={() => setIsModalOpen(true)}>
            <Plus size={16} />
            Добавить отклик
          </Button>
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

        {!isLoading && applications && applications.length > 0 && (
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
