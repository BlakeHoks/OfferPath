import { useState } from 'react'
import clsx from 'clsx'
import styles from './Avatar.module.css'

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg'

interface AvatarProps {
  src?: string
  alt?: string
  name?: string
  size?: AvatarSize
  className?: string
}

const COLORS = ['var(--accent)', 'var(--status-success)', 'var(--status-info)', 'var(--status-warning)']

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
  return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase()
}

export const Avatar = ({ src, alt, name, size = 'md', className }: AvatarProps) => {
  const [imgError, setImgError] = useState<boolean>(false)

  const showImage = src && !imgError

  if (showImage) {
    return (
      <span className={clsx(styles.avatar, styles[size], className)}>
        <img
          src={src}
          alt={alt ?? name ?? ''}
          onError={() => setImgError(true)}
          className={styles.image}
        />
      </span>
    )
  }

  const initials = name ? getInitials(name) : ''
  const color = name ? COLORS[name.charCodeAt(0) % COLORS.length] : COLORS[0]

  return (
    <span
      role="img"
      aria-label={name ?? 'Аватар'}
      className={clsx(styles.avatar, styles[size], className)}
      style={{ background: color } as React.CSSProperties}
    >
      {initials}
    </span>
  )
}
