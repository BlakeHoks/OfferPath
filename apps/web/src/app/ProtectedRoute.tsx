import { Navigate } from 'react-router-dom'
import { useAuth } from '@/features/auth/useAuth'
import { useProfile } from '@/features/profile/useProfile'
import { Spinner } from '@/shared/ui/Spinner/Spinner'
import styles from './ProtectedRoute.module.css'

interface ProtectedRouteProps {
  children: React.ReactNode
  /** If true, redirects authenticated users away (for /login, /register) */
  guestOnly?: boolean
  /** If true, this is the /onboarding route itself */
  onboardingRoute?: boolean
}

export const ProtectedRoute = ({
  children,
  guestOnly = false,
  onboardingRoute = false,
}: ProtectedRouteProps) => {
  const { user, isLoading } = useAuth()
  const { data: profile, isLoading: profileLoading } = useProfile({
    enabled: !!user && !guestOnly,
  })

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

  // Wait for profile to determine onboarding status
  if (!guestOnly && profileLoading) {
    return (
      <div className={styles.loader}>
        <Spinner size="lg" />
      </div>
    )
  }

  // Onboarding route: if already completed, redirect to dashboard
  if (onboardingRoute && profile?.onboardingCompleted) {
    return <Navigate to="/dashboard" replace />
  }

  // Protected routes: if onboarding not completed, redirect to onboarding
  if (!guestOnly && !onboardingRoute && profile && !profile.onboardingCompleted) {
    return <Navigate to="/onboarding" replace />
  }

  return <>{children}</>
}
