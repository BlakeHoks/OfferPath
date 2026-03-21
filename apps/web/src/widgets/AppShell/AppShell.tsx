import { useState, type ReactNode } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { LogOut, Menu, UserCircle, X } from 'lucide-react'
import clsx from 'clsx'
import { useAuth } from '@/features/auth/useAuth'
import styles from './AppShell.module.css'

interface AppShellProps {
  children: ReactNode
}

export const AppShell = ({ children }: AppShellProps) => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = async () => {
    setMenuOpen(false)
    await logout()
    navigate('/')
  }

  const closeMobileNav = () => setMenuOpen(false)

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.leftArea}>
          <button
            type="button"
            className={styles.menuBtn}
            aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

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
          <NavLink
            to="/profile"
            className={({ isActive }) =>
              clsx(styles.profileLink, isActive && styles.profileLinkActive)
            }
            aria-label="Профиль"
          >
            <UserCircle size={16} />
            <span className={styles.profileEmail}>{user?.email}</span>
          </NavLink>
          <button
            type="button"
            className={styles.logoutBtn}
            aria-label="Выйти"
            onClick={handleLogout}
          >
            <LogOut size={16} />
            <span className={styles.logoutText}>Выйти</span>
          </button>
        </div>
      </header>

      {menuOpen && (
        <nav className={styles.mobileNav}>
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              clsx(styles.mobileNavLink, isActive && styles.mobileNavLinkActive)
            }
            onClick={closeMobileNav}
          >
            Дашборд
          </NavLink>
          <NavLink
            to="/stats"
            className={({ isActive }) =>
              clsx(styles.mobileNavLink, isActive && styles.mobileNavLinkActive)
            }
            onClick={closeMobileNav}
          >
            Статистика
          </NavLink>
          <NavLink
            to="/profile"
            className={({ isActive }) =>
              clsx(styles.mobileNavLink, isActive && styles.mobileNavLinkActive)
            }
            onClick={closeMobileNav}
          >
            Профиль
          </NavLink>
        </nav>
      )}

      <main className={styles.main}>{children}</main>
    </div>
  )
}
