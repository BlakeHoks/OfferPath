import { type ReactNode } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import clsx from 'clsx'
import { useAuth } from '@/features/auth/useAuth'
import styles from './AppShell.module.css'

interface AppShellProps {
  children: ReactNode
}

export const AppShell = ({ children }: AppShellProps) => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.leftArea}>
          <Link to="/" className={styles.logo}>
            OfferPath
          </Link>

          <nav className={styles.nav}>
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                clsx(styles.navLink, isActive && styles.navLinkActive)
              }
            >
              Дашборд
            </NavLink>
            <NavLink
              to="/stats"
              className={({ isActive }) =>
                clsx(styles.navLink, isActive && styles.navLinkActive)
              }
            >
              Статистика
            </NavLink>
          </nav>
        </div>

        <div className={styles.userArea}>
          {user?.email && (
            <span className={styles.email}>{user.email}</span>
          )}
          <button
            type="button"
            className={styles.logoutBtn}
            aria-label="Выйти"
            onClick={handleLogout}
          >
            <LogOut size={16} />
            Выйти
          </button>
        </div>
      </header>

      <main className={styles.main}>{children}</main>
    </div>
  )
}
