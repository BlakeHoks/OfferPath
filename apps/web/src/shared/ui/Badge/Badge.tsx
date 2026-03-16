import { type ReactNode } from 'react'
import clsx from 'clsx'
import styles from './Badge.module.css'

type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'neutral'

interface BadgeProps {
  variant?: BadgeVariant
  size?: 'sm' | 'md'
  dot?: boolean
  children: ReactNode
  className?: string
}

export const Badge = ({
  variant = 'neutral',
  size = 'md',
  dot = false,
  children,
  className,
}: BadgeProps) => {
  return (
    <span className={clsx(styles.badge, styles[variant], styles[size], className)}>
      {dot && <span className={styles.dotEl} aria-hidden="true" />}
      {children}
    </span>
  )
}
