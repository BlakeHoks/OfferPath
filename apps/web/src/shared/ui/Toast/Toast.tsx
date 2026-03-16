import { useEffect, useState } from 'react'
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from 'lucide-react'
import clsx from 'clsx'
import styles from './Toast.module.css'

/* ─── Types ─── */

interface ToastProps {
  id: string
  variant: 'success' | 'error' | 'warning' | 'info'
  title: string
  description?: string
  duration?: number
  onDismiss: (id: string) => void
}

/* ─── Icon map ─── */

const icons = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
} as const

const iconStyles = {
  success: styles.iconSuccess,
  error: styles.iconError,
  warning: styles.iconWarning,
  info: styles.iconInfo,
} as const

const variantStyles = {
  success: styles.success,
  error: styles.error,
  warning: styles.warning,
  info: styles.info,
} as const

/* ─── Component ─── */

export const Toast = ({ id, variant, title, description, duration, onDismiss }: ToastProps) => {
  const [isExiting, setIsExiting] = useState(false)

  const effectiveDuration = duration ?? 4000

  useEffect(() => {
    if (effectiveDuration === 0) return
    const timer = setTimeout(() => onDismiss(id), effectiveDuration)
    return () => clearTimeout(timer)
  }, [id, effectiveDuration, onDismiss])

  const handleClose = () => {
    setIsExiting(true)
    setTimeout(() => onDismiss(id), 200)
  }

  const Icon = icons[variant]

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={clsx(styles.toast, variantStyles[variant], isExiting && styles.exiting)}
    >
      {/* ─── Icon ─── */}
      <div className={clsx(styles.icon, iconStyles[variant])}>
        <Icon size={18} />
      </div>

      {/* ─── Content ─── */}
      <div className={styles.content}>
        <p className={styles.title}>{title}</p>
        {description && <p className={styles.description}>{description}</p>}
      </div>

      {/* ─── Close button ─── */}
      <button
        className={styles.closeBtn}
        aria-label="Закрыть"
        onClick={handleClose}
      >
        <X size={14} />
      </button>
    </div>
  )
}
