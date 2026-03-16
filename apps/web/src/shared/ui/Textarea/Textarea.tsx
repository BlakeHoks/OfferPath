import { type TextareaHTMLAttributes, useId } from 'react'
import clsx from 'clsx'
import styles from './Textarea.module.css'

interface TextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> {
  label: string
  error?: string
  hint?: string
  required?: boolean
  resize?: 'none' | 'vertical' | 'both'
}

export const Textarea = ({
  label,
  error,
  hint,
  required,
  resize = 'vertical',
  disabled,
  className,
  style,
  ...props
}: TextareaProps) => {
  const id = useId()
  const errorId = `${id}-error`
  const hintId = `${id}-hint`

  const describedBy = [error ? errorId : null, hint ? hintId : null]
    .filter(Boolean)
    .join(' ') || undefined

  return (
    <div className={clsx(styles.wrapper, className)}>
      <label htmlFor={id} className={styles.label}>
        {label}
        {required && (
          <span className={styles.required} aria-hidden="true">
            *
          </span>
        )}
      </label>

      <div className={clsx(styles.inputWrapper, error && styles.hasError, disabled && styles.disabled)}>
        <textarea
          id={id}
          disabled={disabled}
          required={required}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          className={clsx(
            styles.textarea,
            resize === 'none' && styles.resizeNone,
            resize === 'both' && styles.resizeBoth,
          )}
          {...props}
        />
      </div>

      {hint && !error && (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      )}

      {error && (
        <p id={errorId} className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
