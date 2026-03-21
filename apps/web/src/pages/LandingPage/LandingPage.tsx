import { Link, Navigate } from 'react-router-dom'
import {
  ArrowRight,
  Bell,
  CheckCircle,
  Flame,
  Kanban,
  LayoutDashboard,
  PlusCircle,
  Target,
  TrendingUp,
  UserCircle,
} from 'lucide-react'
import { Card } from '@/shared/ui/Card/Card'
import { useAuth } from '@/features/auth/useAuth'
import styles from './LandingPage.module.css'

const features = [
  {
    icon: <PlusCircle size={24} />,
    title: 'Трекинг откликов',
    description: 'Фиксируй каждый отклик — компания, должность, ссылка. Карточки, таблица или канбан на выбор.',
  },
  {
    icon: <Kanban size={24} />,
    title: 'Канбан-доска',
    description: 'Перетаскивай отклики между статусами — от отправки до оффера, drag & drop.',
  },
  {
    icon: <TrendingUp size={24} />,
    title: 'Аналитика и воронка',
    description: 'Конверсия по этапам, график активности, ключевые метрики — всё на одной странице.',
  },
  {
    icon: <Target size={24} />,
    title: 'Цели и стрики',
    description: 'Дневные, недельные и месячные цели. Серия дней без пропусков — держи темп.',
  },
  {
    icon: <Bell size={24} />,
    title: 'Telegram-бот',
    description: 'Ежедневный дайджест, напоминания по неактивным откликам — прямо в Telegram.',
  },
  {
    icon: <UserCircle size={24} />,
    title: 'Профиль и онбординг',
    description: 'Целевые должности с автоподстановкой. Настройка за 2 шага после регистрации.',
  },
]

const steps = [
  {
    number: '01',
    icon: <PlusCircle size={28} />,
    title: 'Зарегистрируйся',
    description: 'Укажи целевые должности и подключи Telegram-бот за пару минут.',
  },
  {
    number: '02',
    icon: <LayoutDashboard size={28} />,
    title: 'Веди отклики',
    description: 'Добавляй вакансии, обновляй статусы на канбан-доске или в таблице.',
  },
  {
    number: '03',
    icon: <Flame size={28} />,
    title: 'Держи темп',
    description: 'Следи за стриками, выполняй цели и анализируй воронку конверсии.',
  },
]

export const LandingPage = () => {
  const { user } = useAuth()

  if (user) {
    return <Navigate to="/dashboard" replace />
  }

  return (
    <div className={styles.page}>
      {/* ── Navbar ──────────────────────────────────────────── */}
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link to="/" className={styles.logo}>OfferPath</Link>
          <nav className={styles.nav}>
            <Link to="/login" className={styles.navLogin}>
              Войти
            </Link>
            <Link to="/register" className={styles.navCta}>
              Начать бесплатно
            </Link>
          </nav>
        </div>
      </header>

      <main>
        {/* ── Hero ────────────────────────────────────────────── */}
        <section className={styles.hero} aria-labelledby="hero-heading">
          <div className={styles.heroGlow} aria-hidden="true" />
          <div className={styles.container}>
            <div className={styles.heroBadge}>
              <CheckCircle size={14} />
              Бесплатно для соискателей
            </div>
            <h1 id="hero-heading" className={styles.heroTitle}>
              Полный контроль над{' '}
              <span className={styles.heroAccent}>поиском работы</span>
            </h1>
            <p className={styles.heroSubtitle}>
              Канбан-доска, воронка конверсии, стрики, цели и Telegram-уведомления.
              Все отклики под контролем — без таблиц и заметок.
            </p>
            <div className={styles.heroCta}>
              <Link to="/register" className={styles.btnCta}>
                Начать бесплатно
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link to="/login" className={styles.btnGhost}>
                Уже есть аккаунт
              </Link>
            </div>
          </div>
        </section>

        {/* ── Features ────────────────────────────────────────── */}
        <section className={styles.section} aria-labelledby="features-heading">
          <div className={styles.container}>
            <div className={styles.sectionHeader}>
              <h2 id="features-heading" className={styles.sectionTitle}>
                Всё для эффективного поиска
              </h2>
              <p className={styles.sectionSubtitle}>
                Канбан, аналитика, стрики и Telegram-бот — всё в одном месте
              </p>
            </div>
            <ul className={styles.featuresGrid} role="list">
              {features.map((feature) => (
                <li key={feature.title}>
                  <Card className={styles.featureCard} hoverable>
                    <span className={styles.featureIcon} aria-hidden="true">
                      {feature.icon}
                    </span>
                    <h3 className={styles.featureTitle}>{feature.title}</h3>
                    <p className={styles.featureDesc}>{feature.description}</p>
                  </Card>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── How it works ────────────────────────────────────── */}
        <section
          className={styles.section}
          aria-labelledby="how-heading"
        >
          <div className={styles.container}>
            <div className={styles.sectionHeader}>
              <h2 id="how-heading" className={styles.sectionTitle}>
                Как это работает
              </h2>
              <p className={styles.sectionSubtitle}>От регистрации до первого оффера</p>
            </div>
            <ol className={styles.stepsGrid} role="list">
              {steps.map((step) => (
                <li key={step.number} className={styles.step}>
                  <div className={styles.stepNumber} aria-hidden="true">
                    {step.number}
                  </div>
                  <span className={styles.stepIcon} aria-hidden="true">
                    {step.icon}
                  </span>
                  <h3 className={styles.stepTitle}>{step.title}</h3>
                  <p className={styles.stepDesc}>{step.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ── CTA Banner ──────────────────────────────────────── */}
        <section className={styles.ctaBanner} aria-labelledby="cta-heading">
          <div className={styles.ctaGlow} aria-hidden="true" />
          <div className={styles.container}>
            <h2 id="cta-heading" className={styles.ctaTitle}>
              Начни отслеживать отклики сегодня
            </h2>
            <p className={styles.ctaSubtitle}>
              Бесплатно. Без кредитной карты. Регистрация за 30 секунд.
            </p>
            <Link to="/register" className={styles.btnCta}>
              Создать аккаунт
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      {/* ── Footer ──────────────────────────────────────────── */}
      <footer className={styles.footer}>
        <div className={styles.container}>
          <span className={styles.footerLogo}>OfferPath</span>
          <p className={styles.footerText}>
            © {new Date().getFullYear()} OfferPath. Сделано для тех, кто ищет работу.
          </p>
        </div>
      </footer>
    </div>
  )
}
