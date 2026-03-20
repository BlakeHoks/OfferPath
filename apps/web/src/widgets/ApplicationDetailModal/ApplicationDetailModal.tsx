import { useState, useEffect } from 'react'
import { ExternalLink, Loader2 } from 'lucide-react'
import { Modal } from '@/shared/ui/Modal/Modal'
import { Skeleton } from '@/shared/ui/Skeleton/Skeleton'
import { useApplication, useUpdateApplication } from '@/features/applications/useApplications'
import {
  APP_STATUS_LABEL,
  STATUS_COLOR,
  type AppStatus,
} from '@/entities/application/types'
import styles from './ApplicationDetailModal.module.css'

interface ApplicationDetailModalProps {
  applicationId: string | null
  isOpen: boolean
  onClose: () => void
}

export const ApplicationDetailModal = ({
  applicationId,
  isOpen,
  onClose,
}: ApplicationDetailModalProps) => {
  const { data: application, isLoading } = useApplication(applicationId)
  const updateApplication = useUpdateApplication()

  const [localNotes, setLocalNotes] = useState('')
  const [notesInitialized, setNotesInitialized] = useState(false)

  useEffect(() => {
    if (application) {
      setLocalNotes(application.notes ?? '')
      setNotesInitialized(true)
    }
  }, [application])

  useEffect(() => {
    if (!isOpen) {
      setNotesInitialized(false)
    }
  }, [isOpen])

  const handleNotesBlur = () => {
    if (!application || !notesInitialized) return
    const trimmed = localNotes.trim()
    const original = (application.notes ?? '').trim()
    if (trimmed !== original) {
      updateApplication.mutate({ id: application.id, notes: trimmed || undefined })
    }
  }

  const formatDateTime = (iso: string) => {
    return new Date(iso).toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={application?.company ?? ''}
      description={application?.position}
      size="md"
    >
      {isLoading || !application ? (
        <div className={styles.skeletons}>
          <Skeleton height={20} width="60%" />
          <Skeleton height={80} />
          <Skeleton height={120} />
        </div>
      ) : (
        <div className={styles.content}>
          {application.link && (
            <a
              href={application.link}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.link}
            >
              <ExternalLink size={14} />
              Открыть вакансию
            </a>
          )}

          <div className={styles.section}>
            <p className={styles.sectionTitle}>Заметки</p>
            <div className={styles.notesWrap}>
              <textarea
                className={styles.notesArea}
                value={localNotes}
                onChange={(e) => setLocalNotes(e.target.value)}
                onBlur={handleNotesBlur}
                placeholder="Добавь заметки по отклику..."
                rows={4}
              />
              {updateApplication.isPending && (
                <Loader2 size={14} className={styles.notesSaving} />
              )}
            </div>
          </div>

          <div className={styles.section}>
            <p className={styles.sectionTitle}>История статусов</p>
            <ul className={styles.timeline}>
              {application.statusHistory.map((entry) => (
                <li key={entry.id} className={styles.timelineItem}>
                  <span
                    className={styles.timelineDot}
                    style={{ backgroundColor: STATUS_COLOR[entry.status] }}
                  />
                  <div className={styles.timelineContent}>
                    <span className={styles.timelineStatus}>
                      {APP_STATUS_LABEL[entry.status]}
                    </span>
                    <span className={styles.timelineDate}>
                      {formatDateTime(entry.changedAt)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </Modal>
  )
}
