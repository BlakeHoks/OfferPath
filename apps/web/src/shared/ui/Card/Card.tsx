import { type ReactNode } from 'react'
import clsx from 'clsx'
import styles from './Card.module.css'

interface CardProps extends React.HTMLAttributes<HTMLElement> {
  children: ReactNode
  className?: string
  padding?: 'none' | 'sm' | 'md' | 'lg'
  hoverable?: boolean
  as?: React.ElementType
}

export const Card = ({
  children,
  className,
  padding = 'md',
  hoverable = false,
  as,
  ...props
}: CardProps) => {
  const Tag = as ?? 'div'

  return (
    <Tag
      className={clsx(
        styles.card,
        padding === 'none' && styles.paddingNone,
        padding === 'sm' && styles.paddingSm,
        padding === 'md' && styles.paddingMd,
        padding === 'lg' && styles.paddingLg,
        hoverable && styles.hoverable,
        className,
      )}
      {...props}
    >
      {children}
    </Tag>
  )
}
