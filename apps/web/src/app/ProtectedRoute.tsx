import { Navigate } from 'react-router-dom'
import { useAuth } from '@/features/auth/useAuth'
import { Spinner } from '@/shared/ui/Spinner/Spinner'
import styles from './ProtectedRoute.module.css'

interface ProtectedRouteProps {
  children: React.ReactNode
  /** If true, redirects authenticated users away (for /login, /register) */
  guestOnly?: boolean
}

export const ProtectedRoute = ({ children, guestOnly = false }: ProtectedRouteProps) => {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className={styles.loader}>
        <Spinner size="lg" />
      </div>
    )
  }

  if (guestOnly && user) {
    return <Navigate to="/dashboard" replace />
  }

  if (!guestOnly && !user) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}
