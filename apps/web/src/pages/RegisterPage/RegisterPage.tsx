import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Card } from '@/shared/ui/Card/Card'
import { RegisterForm } from '@/features/auth/RegisterForm/RegisterForm'
import { useAuth } from '@/features/auth/useAuth'
import styles from './RegisterPage.module.css'

export const RegisterPage = () => {
  const [serverError, setServerError] = useState<string | undefined>()
  const { register } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (values: { email: string; password: string }) => {
    setServerError(undefined)
    try {
      await register(values.email, values.password)
      navigate('/')
    } catch {
      setServerError('Не удалось создать аккаунт. Попробуйте ещё раз.')
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.glow} aria-hidden="true" />

      <div className={styles.content}>
        <Link to="/" className={styles.logo}>
          OfferPath
        </Link>

        <Card className={styles.card} padding="lg">
          <div className={styles.header}>
            <h1 className={styles.title}>Создать аккаунт</h1>
            <p className={styles.subtitle}>Начни отслеживать отклики бесплатно</p>
          </div>

          <RegisterForm onSubmit={handleSubmit} serverError={serverError} />

          <p className={styles.footer}>
            Уже есть аккаунт?{' '}
            <Link to="/login" className={styles.link}>
              Войти
            </Link>
          </p>
        </Card>
      </div>
    </div>
  )
}
