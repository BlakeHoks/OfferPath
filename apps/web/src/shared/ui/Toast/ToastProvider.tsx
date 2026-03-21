import ReactDOM from 'react-dom'
import { useToastStore } from './toastStore'
import { Toast } from './Toast'
import styles from './Toast.module.css'

export const ToastProvider = () => {
  const { toasts, dismiss } = useToastStore()

  return ReactDOM.createPortal(
    <div className={styles.container} role="region" aria-label="Уведомления" aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          id={toast.id}
          variant={toast.variant}
          title={toast.title}
          description={toast.description}
          duration={toast.duration}
          onDismiss={dismiss}
        />
      ))}
    </div>,
    document.body,
  )
}
