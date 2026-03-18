import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Card } from '@/shared/ui/Card/Card'
import { LoginForm } from '@/features/auth/LoginForm/LoginForm'
import { useAuth } from '@/features/auth/useAuth'
import styles from './LoginPage.module.css'

export const LoginPage = () => {
  const [serverError, setServerError] = useState<string | undefined>()
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (values: { email: string; password: string }) => {
    setServerError(undefined)
    try {
      await login(values.email, values.password)
      navigate('/')
    } catch {
      setServerError('Неверный email или пароль. Попробуйте ещё раз.')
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
            <h1 className={styles.title}>С возвращением</h1>
            <p className={styles.subtitle}>Войдите, чтобы продолжить</p>
          </div>

          <LoginForm onSubmit={handleSubmit} serverError={serverError} />

          <p className={styles.footer}>
            Нет аккаунта?{' '}
            <Link to="/register" className={styles.link}>
              Зарегистрироваться
            </Link>
          </p>
        </Card>
      </div>
    </div>
  )
}
