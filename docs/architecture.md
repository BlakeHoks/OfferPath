# Архитектура

## Дизайн-система

### Стиль: Modern Dark + Glassmorphism

Весь UI проекта выполнен в едином стиле — тёмная тема с эффектом матового стекла (glassmorphism). Все компоненты, страницы и виджеты должны следовать этой системе без исключений.

### CSS-переменные (global.css)

```css
:root {
  /* Фон */
  --bg-deep:    #020203;
  --bg-base:    #050506;
  --bg-elevated: #0a0a0c;

  /* Поверхности (glassmorphism) */
  --surface:    rgba(255, 255, 255, 0.05);
  --surface-hover: rgba(255, 255, 255, 0.08);
  --border:     rgba(255, 255, 255, 0.08);
  --border-glass: rgba(255, 255, 255, 0.15);

  /* Текст */
  --text-primary:  #EDEDEF;
  --text-muted:    #8A8F98;

  /* Акцент */
  --accent:     #5E6AD2;
  --accent-glow: rgba(94, 106, 210, 0.2);
  --cta:        #F97316;

  /* Типографика */
  --font-base:  'Plus Jakarta Sans', sans-serif;
  --font-mono:  'JetBrains Mono', monospace; /* для цифр и статистики */

  /* Радиус */
  --radius-sm:  8px;
  --radius-md:  16px;
  --radius-lg:  24px;

  /* Анимация */
  --ease:       cubic-bezier(0.16, 1, 0.3, 1);
  --duration:   200ms;
}
```

### Glassmorphism-карточка (паттерн)

```css
.card {
  background: var(--surface);
  border: 1px solid var(--border-glass);
  border-radius: var(--radius-md);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}
```

### CSS-переменные статусов

```css
:root {
  --status-success: #22c55e;   /* Оффер, выполненная цель */
  --status-warning: #f59e0b;   /* Техническое интервью */
  --status-danger:  #ef4444;   /* Отказ, ошибки */
  --status-info:    #3b82f6;   /* HR-скрининг */
}
```

Эти токены используются в `Badge`, точках статуса в `StatsWidget` и `GoalsWidget`. Цвета согласованы между всеми компонентами — при изменении менять только в `global.css`.

### Правила

- Фон страницы — всегда `--bg-base` или `--bg-deep`, никогда светлый
- Карточки и панели — `--surface` + `backdrop-filter: blur(12–20px)`
- Акцент `--accent` (#5E6AD2) — для интерактивных элементов, активных состояний
- CTA-кнопки — `--cta` (#F97316)
- Иконки — только SVG (Lucide React), без emoji
- Анимации — `var(--ease)`, длительность 150–300ms
- Текст на тёмном фоне — контраст минимум 4.5:1

### Шрифты

```css
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap');
```

- **Заголовки и UI:** Plus Jakarta Sans
- **Цифры и статистика:** JetBrains Mono

---

## Архитектура Frontend — адаптированный FSD

Используется идеология **Feature-Sliced Design**, адаптированная для удобства:
- Нет обязательных `index.ts` в каждой папке для реэкспорта
- Импорты идут напрямую к файлу компонента/хука
- Сохраняется деление по слоям: смысл и ответственность каждого слоя остаётся из FSD

### Структура слоёв

```
src/
├── app/              # Инициализация приложения, провайдеры, роутер
├── pages/            # Страницы (точки входа для роутов)
├── widgets/          # Крупные самодостаточные блоки UI (шапка, боковая панель, дашборд)
├── features/         # Пользовательские сценарии (добавить отклик, установить цель)
├── entities/         # Бизнес-сущности (Application, Goal, Stats)
└── shared/           # Переиспользуемое: ui-компоненты, хуки, утилиты, типы, константы
```

### Пример импорта

```ts
// ✅ Прямой импорт без index.ts
import { ApplicationCard } from '@/entities/application/ApplicationCard'
import { useApplications } from '@/features/applications/useApplications'
import { Button } from '@/shared/ui/Button/Button'
```

---

## Структура проекта (монорепо)

```
offerpath/
├── apps/
│   ├── web/          # React-приложение
│   └── api/          # NestJS-приложение (включает Telegram-модуль)
├── packages/
│   └── types/        # Общие TypeScript-типы
├── docs/             # Документация проекта
├── docker-compose.yml
└── CLAUDE.md
```

### Telegram-бот

Бот — это канал доставки уведомлений, а не самостоятельный сервис. Вся логика (когда и кому отправить) живёт в `apps/api`. Отдельного репозитория или отдельного приложения (`apps/bot/`) не нужно.

Бот реализован как **модуль внутри `apps/api`**:

```
apps/api/src/
└── telegram/
    ├── telegram.module.ts
    ├── telegram.service.ts       # бот, команды, inline-клавиатуры
    ├── telegram.controller.ts    # REST: generate-link, status, unlink, settings
    ├── notifications.service.ts  # cron: дайджест, цели, follow-up
    └── dto/
        └── update-notification-settings.dto.ts
```

#### Команды бота

| Команда | Описание |
|---|---|
| `/start [token]` | Привязка аккаунта через deep link |
| `/status` | Текущая статистика (стрик, отклики, цели) |
| `/settings` | Настройки уведомлений (inline-клавиатура) |
| `/unlink` | Отвязать Telegram-аккаунт |

#### Уведомления

Пользователь управляет уведомлениями через `/settings` в боте — inline-клавиатура с тогглами и выбором параметров:

| Уведомление | Крон | Описание |
|---|---|---|
| Ежедневный дайджест | 9:00 | Статистика, стрик, прогресс по целям |
| Напоминание о цели | 21:00 | Если дневная цель не выполнена — сколько осталось |
| Неактивные отклики | 10:00 | Отклики без движения N дней (3 / 5 / 7 / 10 — выбор пользователя) |

Все уведомления включены по умолчанию. Настройки хранятся в полях `notify*` модели `User`.

Выносить в отдельное приложение имеет смысл только если бот вырастет в самостоятельный продукт со своим стейтом и сценариями — для OfferPath это не актуально.

---

## Страницы и виджеты

### Дашборд — представления откликов

На дашборде (`/dashboard`) пользователь переключается между тремя представлениями:

| Вид | Компонент | Статус |
|---|---|---|
| Карточки | `ApplicationCard` | ✅ Реализовано |
| Канбан | `KanbanBoard` + `KanbanCard` | ✅ Реализовано |
| Таблица | `ApplicationsTable` | Этап 2 |

Переключатель — иконки `LayoutGrid`, `Columns3`, `Table` из lucide-react. Состояние `'cards' | 'kanban' | 'table'` хранится локально через `useState`.

Таблица реализуется с пагинацией (`GET /applications?page=1&limit=20`) или виртуализацией (`@tanstack/react-virtual`).

### Страница статистики (`/stats`)

```
pages/StatsPage/
widgets/FunnelWidget/    — горизонтальная funnel-диаграмма конверсии
widgets/ActivityWidget/  — area chart активности за 30/90/180 дней
```

Содержимое: ключевые метрики (всего, конверсия, среднее время ответа, активных), воронка, area chart, donut по статусам. Библиотека — **Recharts**.

Почему такие диаграммы:
- **Funnel** — центральный визуализатор для трекера: буквально показывает «путь оффера» (OfferPath)
- **Area chart** — наглядно видна активность и спады, мотивирует держать темп
- **Donut** — компактно, читается на тёмном фоне, центр используется как KPI-число

### Виджет статистики на дашборде

`widgets/StatsWidget/` — компактный donut с общим числом откликов в центре + список статусов с цветовыми точками. Donut выбран за компактность: занимает меньше места, чем funnel, центральный KPI виден без дополнительных элементов.

### Детальная карточка отклика

`widgets/ApplicationDetailModal/` — открывается кликом по области «компания / должность» на карточке (`Modal`, size="md").

Содержимое: ссылка на вакансию, редактируемые заметки (PATCH при потере фокуса), история статусов (вертикальный таймлайн).

История статусов хранится в таблице `status_history`. Первая запись — при создании отклика (status=SENT, changedAt=appliedAt). Последующие — при каждом PATCH с изменением поля `status`.

**Заметки на компактной карточке** (`ApplicationCard`): отображаются усечённо — максимум 2 строки (`-webkit-line-clamp: 2`), только если `notes` не пустое.

### Лендинг (`/`)

`pages/LandingPage/` — статичная страница для неавторизованных. Авторизованный пользователь перенаправляется на `/dashboard`. Содержимое: Hero + возможности + как это работает + Footer.

### Аутентификация

Флоу через Supabase Auth:
- `/register` — `supabase.auth.signUp`
- `/login` — `supabase.auth.signInWithPassword`
- Выход — `supabase.auth.signOut`
- JWT передаётся в заголовке `Authorization: Bearer <token>`
- На бэке — guard валидирует через `JWT_SECRET`

```
features/auth/
├── RegisterForm/
├── LoginForm/
└── useAuth.ts   # login, register, logout, currentUser

pages/RegisterPage/
pages/LoginPage/
```

### Профиль (`/profile`)

`pages/ProfilePage/` — личный кабинет.

Содержимое:
- Email (readonly)
- Целевые должности (до 3, chips-интерфейс) → `PATCH /profile`
- Смена пароля (верификация текущего через re-auth Supabase, затем `updateUser`)
- Привязка Telegram (кнопка генерирует deep link через `POST /telegram/generate-link`, статус, кнопка «Отвязать»)

Ссылка на профиль — иконка `UserCircle` в AppShell (правый угол шапки).

---

## Тестирование

### Frontend — Vitest

```
apps/web/src/features/applications/
├── useApplications.ts
└── useApplications.test.ts   # рядом с файлом
```

- Тесты рядом с тестируемым файлом (`*.test.ts` / `*.test.tsx`)
- Рендер компонентов — `@testing-library/react`
- Моки запросов — `msw` (Mock Service Worker)

### Frontend — Playwright (E2E)

```
apps/web/e2e/
├── auth.spec.ts
└── applications.spec.ts
```

Покрывает: регистрация, вход, добавление отклика, изменение статуса.

### Backend — Jest

```
apps/api/src/applications/
├── applications.service.ts
└── applications.service.spec.ts
```

- Юнит-тесты: сервисы с замоканными зависимостями
- Интеграционные тесты: тестовая БД через Prisma
