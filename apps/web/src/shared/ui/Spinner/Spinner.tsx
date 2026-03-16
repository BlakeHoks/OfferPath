import clsx from 'clsx'
import styles from './Spinner.module.css'

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  className?: string
  label?: string
}

export const Spinner = ({ size = 'md', className, label = 'Загрузка...' }: SpinnerProps) => {
  return (
    <span
      role="status"
      aria-label={label}
      className={clsx(styles.root, className)}
    >
      <span aria-hidden="true" className={clsx(styles.ring, styles[size])} />
    </span>
  )
}
