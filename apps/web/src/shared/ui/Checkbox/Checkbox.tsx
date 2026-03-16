import { type InputHTMLAttributes, useEffect, useId, useRef } from 'react'
import { Check, Minus } from 'lucide-react'
import clsx from 'clsx'
import styles from './Checkbox.module.css'

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'type' | 'size'> {
  label: string
  description?: string
  error?: string
  required?: boolean
  indeterminate?: boolean
}

export const Checkbox = ({
  label,
  description,
  error,
  required,
  indeterminate,
  checked,
  disabled,
  className,
  ...props
}: CheckboxProps) => {
  const baseId = useId()
  const id = `${baseId}-checkbox`
  const descId = `${baseId}-desc`
  const errorId = `${baseId}-error`

  const ref = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (ref.current) {
      ref.current.indeterminate = indeterminate ?? false
    }
  }, [indeterminate])

  const ariaDescribedBy = [
    description ? descId : null,
    error ? errorId : null,
  ]
    .filter(Boolean)
    .join(' ') || undefined

  return (
    <div className={clsx(styles.root, className)}>
      <label
        htmlFor={id}
        className={clsx(
          styles.row,
          disabled && styles.disabled,
        )}
      >
        <input
          ref={ref}
          type="checkbox"
          id={id}
          checked={checked}
          disabled={disabled}
          required={required}
          aria-describedby={ariaDescribedBy}
          aria-invalid={error ? true : undefined}
          className={styles.nativeInput}
          {...props}
        />
        <span
          className={clsx(
            styles.box,
            (checked || indeterminate) && styles.boxChecked,
            error && styles.boxError,
          )}
        >
          {checked && !indeterminate && <Check size={12} aria-hidden="true" />}
          {indeterminate && <Minus size={12} aria-hidden="true" />}
        </span>
        <span className={styles.labelText}>
          {label}
          {required && <span className={styles.required} aria-hidden="true"> *</span>}
        </span>
      </label>

      {description && (
        <p id={descId} className={styles.description}>
          {description}
        </p>
      )}

      {error && (
        <p id={errorId} role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </div>
  )
}
