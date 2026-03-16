import { useId, useRef, useState, type ReactElement } from 'react'
import clsx from 'clsx'
import styles from './Tooltip.module.css'

type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right'

interface TooltipProps {
  content: string
  placement?: TooltipPlacement
  delay?: number
  children: ReactElement
}

export const Tooltip = ({ content, placement = 'top', delay = 400, children }: TooltipProps) => {
  const tooltipId = useId()
  const [isVisible, setIsVisible] = useState<boolean>(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleShow = () => {
    timerRef.current = setTimeout(() => {
      setIsVisible(true)
    }, delay)
  }

  const handleHide = () => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
    setIsVisible(false)
  }

  return (
    <span
      className={styles.trigger}
      onMouseEnter={handleShow}
      onMouseLeave={handleHide}
      onFocus={handleShow}
      onBlur={handleHide}
      aria-describedby={tooltipId}
    >
      {children}
      <div
        id={tooltipId}
        role="tooltip"
        className={clsx(styles.content, styles[placement], isVisible && styles.visible)}
      >
        {content}
      </div>
    </span>
  )
}
