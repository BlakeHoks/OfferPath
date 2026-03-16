import clsx from 'clsx'
import styles from './Skeleton.module.css'

interface SkeletonProps {
  width?: string | number
  height?: string | number
  borderRadius?: string
  className?: string
  count?: number
}

export const Skeleton = ({ width, height, borderRadius, className, count = 1 }: SkeletonProps) => {
  const w = typeof width === 'number' ? `${width}px` : (width ?? '100%')
  const h = typeof height === 'number' ? `${height}px` : (height ?? '1em')
  const style = { '--sk-w': w, '--sk-h': h, ...(borderRadius ? { '--sk-r': borderRadius } : {}) } as React.CSSProperties

  if (count > 1) {
    return (
      <div aria-hidden="true" className={styles.stack}>
        {Array.from({ length: count }, (_, i) => (
          <span key={i} className={clsx(styles.skeleton, className)} style={style} />
        ))}
      </div>
    )
  }

  return <span aria-hidden="true" className={clsx(styles.skeleton, className)} style={style} />
}
