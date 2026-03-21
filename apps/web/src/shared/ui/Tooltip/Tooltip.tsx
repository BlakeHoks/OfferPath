import { useId, useRef, useState, useCallback, useLayoutEffect, type ReactElement } from 'react'
import { createPortal } from 'react-dom'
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
  const [isVisible, setIsVisible] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const triggerRef = useRef<HTMLSpanElement>(null)
  const tooltipRef = useRef<HTMLDivElement>(null)
  const [coords, setCoords] = useState({ top: 0, left: 0 })

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current
    const tooltip = tooltipRef.current
    if (!trigger || !tooltip) return

    const rect = trigger.getBoundingClientRect()
    const tt = tooltip.getBoundingClientRect()
    const gap = 8

    let top = 0
    let left = 0

    switch (placement) {
      case 'top':
        top = rect.top - tt.height - gap
        left = rect.left + rect.width / 2 - tt.width / 2
        break
      case 'bottom':
        top = rect.bottom + gap
        left = rect.left + rect.width / 2 - tt.width / 2
        break
      case 'left':
        top = rect.top + rect.height / 2 - tt.height / 2
        left = rect.left - tt.width - gap
        break
      case 'right':
        top = rect.top + rect.height / 2 - tt.height / 2
        left = rect.right + gap
        break
    }

    setCoords({ top, left })
  }, [placement])

  useLayoutEffect(() => {
    if (isVisible) updatePosition()
  }, [isVisible, updatePosition])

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
    <>
      <span
        ref={triggerRef}
        className={styles.trigger}
        onMouseEnter={handleShow}
        onMouseLeave={handleHide}
        onFocus={handleShow}
        onBlur={handleHide}
        aria-describedby={tooltipId}
      >
        {children}
      </span>
      {createPortal(
        <div
          ref={tooltipRef}
          id={tooltipId}
          role="tooltip"
          className={clsx(styles.content, isVisible && styles.visible)}
          style={{ top: coords.top, left: coords.left }}
        >
          {content}
        </div>,
        document.body,
      )}
    </>
  )
}
