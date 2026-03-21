import { Routes, Route } from 'react-router-dom'
import { LandingPage } from '@/pages/LandingPage/LandingPage'
import { LoginPage } from '@/pages/LoginPage/LoginPage'
import { RegisterPage } from '@/pages/RegisterPage/RegisterPage'
import { OnboardingPage } from '@/pages/OnboardingPage/OnboardingPage'
import { DashboardPage } from '@/pages/DashboardPage/DashboardPage'
import { StatsPage } from '@/pages/StatsPage/StatsPage'
import { ProfilePage } from '@/pages/ProfilePage/ProfilePage'
import { ProtectedRoute } from './ProtectedRoute'

export const Router = () => {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route
        path="/login"
        element={
          <ProtectedRoute guestOnly>
            <LoginPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/register"
        element={
          <ProtectedRoute guestOnly>
            <RegisterPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/onboarding"
        element={
          <ProtectedRoute onboardingRoute>
            <OnboardingPage />
          </ProtectedRoute>
        }
      />

      {/* Protected routes — add here as features are built */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/stats"
        element={
          <ProtectedRoute>
            <StatsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }
      />
    </Routes>
  )
}
