# OfferPath

## Суть проекта

**OfferPath** — персональный трекер поиска работы.

Приложение позволяет фиксировать каждый отклик на вакансию, отслеживать его статус и результат, собирать статистику по активности, а также ставить дневные, недельные или месячные цели по количеству откликов. Цель — дать соискателю полный контроль над процессом поиска работы: видеть воронку, анализировать конверсию и держать темп.

---

## Стек технологий

### Frontend

- **React** — UI-библиотека
- **React Query** — серверный стейт-менеджмент, кэширование и синхронизация данных
- **Zustand** — клиентский стейт (при необходимости)
- **react-hook-form** — управление формами
- **Zod** — схемы валидации и вывод типов
- **TypeScript** — строгая типизация
- **CSS Modules** — стили в отдельных `.module.css` файлах, один файл на компонент
- **Recharts** — диаграммы (donut, area, funnel) для виджетов статистики
- **dnd-kit** — drag & drop для канбан-доски
- **Vitest** — юнит и интеграционные тесты
- **Playwright** — E2E тесты

### Backend

- **NestJS** — серверный фреймворк
- **Prisma** — ORM для работы с базой данных
- **Supabase** (локально в Docker) — база данных PostgreSQL + Auth
- **TypeScript** — строгая типизация
- **@nestjs/swagger** — автогенерация документации API
- **@nestjs/schedule** — cron-задачи для Telegram-уведомлений и напоминаний
- **Telegraf** — библиотека для Telegram Bot API
- **Docker / docker-compose** — контейнеризация всех сервисов (web, api, Supabase/PostgreSQL)

---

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

## Соглашения по коду

### Компоненты shared/ui

Список всех переиспользуемых UI-компонентов проекта. Всё что выходит за рамки этого списка — создаётся по месту в `features/` или `widgets/`.

#### Базовые
- `Button` — кнопка (варианты: primary, ghost, danger, cta)
- `Input` — текстовое поле с label, ошибкой, подсказкой, иконкой, toggle пароля
- `Card` — glassmorphism-контейнер
- `Badge` — цветной тег статуса отклика
- `Avatar` — аватар пользователя

#### Формы
- `Textarea` — многострочный ввод
- `Select` — выпадающий список
- `Checkbox` — чекбокс

#### Обратная связь
- `Spinner` — индикатор загрузки
- `Toast` — всплывающие уведомления
- `EmptyState` — пустой список с иконкой и текстом
- `Skeleton` — placeholder при загрузке данных

#### Навигация и оверлеи
- `Modal` — модальное окно
- `Tooltip` — подсказка при hover

---

### Классы — только через clsx

Для объединения CSS-классов используется **clsx**. Ручная конкатенация строк запрещена.

```ts
import clsx from 'clsx'

// ✅ Правильно
<div className={clsx(styles.card, isActive && styles.active, className)} />

// ❌ Неправильно
<div className={[styles.card, isActive ? styles.active : ''].join(' ')} />
<div className={`${styles.card} ${isActive ? styles.active : ''}`} />
```

---

### React-компоненты — только именованные экспорты

```ts
// ✅ Правильно
export const ApplicationCard = () => { ... }

// ❌ Неправильно
export default function ApplicationCard() { ... }
```

Все компоненты, хуки, утилиты и константы экспортируются через `export const` — никаких `export default`.

---

### Формы — react-hook-form + Zod

Все формы строятся на `react-hook-form` с `zodResolver`. Схема Zod определяет как валидацию, так и тип данных формы — дублировать типы вручную запрещено.

```ts
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const schema = z.object({
  company: z.string().min(1, 'Обязательное поле'),
  position: z.string().min(1, 'Обязательное поле'),
})

type FormValues = z.infer<typeof schema>  // ✅ тип из схемы, не вручную

export const AddApplicationForm = () => {
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  })

  const onSubmit = (data: FormValues) => { ... }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register('company')} />
      {errors.company && <span>{errors.company.message}</span>}
    </form>
  )
}
```

- Схемы Zod хранятся рядом с формой или в `shared/lib/schemas/`, если переиспользуются
- Типы форм выводятся через `z.infer<typeof schema>` — никаких дублирующих `interface`/`type`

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
    ├── telegram.service.ts      # sendMessage, sendReport и т.д.
    └── telegram.controller.ts  # webhook от Telegram (если нужен)
```

Выносить в отдельное приложение имеет смысл только если бот вырастет в самостоятельный продукт со своим стейтом и сценариями — для OfferPath это не актуально.

---

## Переменные окружения

Все порты, URL и чувствительные данные — **только через `.env`**. Никаких хардкодов в коде.

### `apps/web/.env`

```env
VITE_API_URL=http://localhost:3001
```

### `apps/api/.env`

```env
PORT=3001

DATABASE_URL=postgresql://postgres:password@localhost:5432/offerpass

SUPABASE_URL=http://localhost:8000
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

JWT_SECRET=your-jwt-secret
```

### Использование на фронте

```ts
// ✅ Правильно
const apiUrl = import.meta.env.VITE_API_URL

// ❌ Неправильно
const apiUrl = 'http://localhost:3001'
```

### Использование на бэке

```ts
// ✅ Правильно
const port = process.env.PORT

// ❌ Неправильно
const port = 3001
```

> Файлы `.env` не коммитятся в git. Для примера хранится `.env.example` с теми же ключами, но без значений.

---

## Запрещено — строгие правила

Следующее **полностью запрещено** в проекте. Claude никогда не должен генерировать такой код:

### ❌ `any`

```ts
// ❌ Запрещено
const handle = (data: any) => { ... }
const result: any = fetch(...)

// ✅ Правильно — явный тип или unknown с narrowing
const handle = (data: Application) => { ... }
const handle = (data: unknown) => { ... }
```

### ❌ `export default`

```ts
// ❌ Запрещено
export default function Button() { ... }
export default Button

// ✅ Правильно
export const Button = () => { ... }
```

### ❌ Инлайн-стили

```tsx
// ❌ Запрещено
<div style={{ color: 'red', marginTop: 12 }}>...</div>

// ✅ Правильно — только CSS Modules
import styles from './Card.module.css'
<div className={styles.card}>...</div>
```

---

## Дашборд — представления откликов

На дашборде (`/dashboard`) пользователь может переключаться между двумя представлениями списка откликов:

### 1. Карточки (текущий вариант)

Отклики отображаются в виде карточек — glassmorphism-блоки в адаптивной сетке. Подходит для быстрого просмотра и визуальной работы с небольшим количеством откликов.

### 2. Таблица

Отклики отображаются строками таблицы — компактно, больше информации на экране. Два варианта реализации (выбирается при разработке):

- **Пагинация** — стандартная разбивка на страницы (`GET /applications?page=1&limit=20`)
- **Виртуализация** — бесконечный скролл с рендером только видимых строк (через `@tanstack/react-virtual` или аналог)

### Переключение

Кнопки-переключатели в шапке блока откликов (иконки `LayoutGrid` и `Table` из lucide-react). Состояние хранится локально (не в URL и не на сервере) — при перезагрузке сбрасывается к карточкам.

### Реализация

Состояние вида: `'cards' | 'table'` — через `useState` в `DashboardPage`.

Компоненты:
- `ApplicationsGrid` — текущая сетка карточек
- `ApplicationsTable` — таблица (создаётся при реализации этой фичи)

---

## Страница статистики

Маршрут `/stats` — детальная аналитика по всем откликам пользователя.

### Содержимое

- **Ключевые метрики** — всего откликов, конверсия в оффер (%), среднее время от отклика до ответа, активных откликов сейчас
- **Воронка конверсии** — горизонтальная funnel-диаграмма по статусам: Отправлен → HR-скрининг → Техническое → Оффер (с отдельным счётчиком Отказов)
- **График активности** — area chart по дням за последние 30/90/180 дней (как GitHub contribution graph)
- **Распределение по статусам** — donut-диаграмма с общим числом откликов в центре

### Почему такие диаграммы

- **Funnel** — центральный визуализатор для трекера поиска работы: буквально показывает "путь оффера" (OfferPath)
- **Area chart** — наглядно видна активность и спады, мотивирует держать темп
- **Donut** — компактно, читается на тёмном фоне, центр используется как KPI-число

### Структура

```
pages/
└── StatsPage/
    ├── StatsPage.tsx
    └── StatsPage.module.css

widgets/
├── FunnelWidget/
│   ├── FunnelWidget.tsx
│   └── FunnelWidget.module.css
├── ActivityWidget/
│   ├── ActivityWidget.tsx
│   └── ActivityWidget.module.css
```

### Библиотека

Для диаграмм — **Recharts** (легковесная, хорошо совместима с React, поддерживает кастомизацию под тёмную тему через CSS-переменные).

---

## Виджет статистики (дашборд)

Компактный виджет `StatsWidget` на дашборде (`/dashboard`) — краткий срез без перехода на страницу статистики.

### Содержимое

- **Donut-диаграмма** — распределение откликов по статусам, в центре — общее число откликов
- Список статусов с цветовыми точками и счётчиками (служит a11y-fallback для диаграммы)

### Почему donut

Компактна (занимает меньше места, чем funnel), хорошо смотрится в glassmorphism-карточке, центральный KPI виден без дополнительных элементов.

### Структура

```
widgets/
└── StatsWidget/
    ├── StatsWidget.tsx
    └── StatsWidget.module.css
```

---

## Детальная карточка отклика

Расширенный просмотр открывается кликом по области «компания / должность» на карточке дашборда — модальное окно (`Modal`, size="md").

### Содержимое

- **Заголовок модала**: название компании
- **Описание модала**: должность
- **Ссылка на вакансию** — если задана
- **Заметки** — полный текст, редактируется прямо в модале (textarea, сохраняется при потере фокуса через PATCH)
- **История статусов** — вертикальный таймлайн переходов: цветная точка + название статуса + дата и время

### История статусов — StatusHistory

Хранится в отдельной таблице `status_history`. Первая запись создаётся при создании отклика (status = SENT, changedAt = appliedAt). Последующие — при каждом PATCH с изменением поля `status`.

| Поле          | Тип       | Описание                              |
|---------------|-----------|---------------------------------------|
| id            | UUID      | PK                                    |
| applicationId | UUID      | FK → Application (onDelete: Cascade)  |
| status        | AppStatus | Новый статус                          |
| changedAt     | DateTime  | Время перехода (UTC, auto)            |

### Заметки на карточке дашборда

На компактной карточке (`ApplicationCard`) заметки отображаются усечённо — максимум 2 строки (`-webkit-line-clamp: 2`), только если `notes` не пустое.

### Структура

```
widgets/
└── ApplicationDetailModal/
    ├── ApplicationDetailModal.tsx
    └── ApplicationDetailModal.module.css
```

---

## Лендинг (главная страница)

Маршрут `/` для неавторизованных пользователей отображает лендинг — публичную страницу с демонстрацией возможностей сервиса.

### Содержимое

- **Hero-секция** — заголовок, короткое описание и CTA-кнопки («Начать бесплатно» → `/register`, «Войти» → `/login`)
- **Возможности** — блок с ключевыми фичами: трекинг откликов, статусы, статистика, недельные цели, воронка и конверсия
- **Как это работает** — краткий пошаговый сценарий использования
- **Footer** — минималистичный подвал

### Поведение

- Авторизованный пользователь, зашедший на `/`, перенаправляется на дашборд (`/dashboard`)
- Страница полностью статична — никаких запросов к API

### Структура

```
pages/
└── LandingPage/
    ├── LandingPage.tsx
    └── LandingPage.module.css
```

---

## Аутентификация

Проект включает полноценный флоу регистрации и входа через Supabase Auth.

### Страницы

- `/register` — регистрация (email + пароль)
- `/login` — вход (email + пароль)

После успешной авторизации пользователь перенаправляется на главную страницу приложения (`/`). Неавторизованным пользователям доступны только `/login` и `/register` — остальные маршруты защищены.

### Функционал

- Регистрация через Supabase Auth (`supabase.auth.signUp`)
- Вход через Supabase Auth (`supabase.auth.signInWithPassword`)
- Выход (`supabase.auth.signOut`)
- Хранение JWT-токена и передача его в заголовке `Authorization: Bearer <token>` при запросах к API
- На бэке — валидация JWT через `JWT_SECRET` и guard для защиты маршрутов

### Структура

```
features/
├── auth/
│   ├── RegisterForm/
│   │   ├── RegisterForm.tsx
│   │   └── RegisterForm.module.css
│   ├── LoginForm/
│   │   ├── LoginForm.tsx
│   │   └── LoginForm.module.css
│   └── useAuth.ts          # хук: login, register, logout, currentUser

pages/
├── RegisterPage/
│   ├── RegisterPage.tsx
│   └── RegisterPage.module.css
└── LoginPage/
    ├── LoginPage.tsx
    └── LoginPage.module.css
```

---

## Тестирование

### Frontend — Vitest

Юнит и интеграционные тесты пишутся на **Vitest**. Тестируются хуки, утилиты и компоненты.

```
apps/web/src/
└── features/
    └── applications/
        ├── useApplications.ts
        └── useApplications.test.ts   # рядом с файлом
```

- Тесты лежат рядом с тестируемым файлом (`*.test.ts` / `*.test.tsx`)
- Для рендера компонентов используется `@testing-library/react`
- Моки запросов через `msw` (Mock Service Worker)

### Frontend — Playwright

E2E тесты покрывают критичные пользовательские сценарии:

- Регистрация и вход
- Добавление отклика
- Изменение статуса

```
apps/web/
└── e2e/
    ├── auth.spec.ts
    └── applications.spec.ts
```

### Backend — Jest

NestJS использует **Jest** из коробки. Тестируются сервисы и контроллеры.

```
apps/api/src/
└── applications/
    ├── applications.service.ts
    └── applications.service.spec.ts  # рядом с файлом
```

- Юнит-тесты: сервисы тестируются с замоканными зависимостями
- Интеграционные тесты: поднимается тестовая БД через Prisma

---

## Роадмап

### Этап 0 — MVP (текущий)

- Регистрация и вход (email + пароль через Supabase Auth)
- Добавление откликов на вакансии
- Статусы откликов
- Статистика по активности — виджет с donut-диаграммой
- Дневные, недельные и месячные цели по количеству откликов с прогресс-баром и toast-уведомлением при выполнении
- Лендинг с демонстрацией возможностей
- Telegram-бот как канал уведомлений

---

### Этап 1 — После MVP

- **Детальная карточка отклика** — история переходов по статусам с датами, заметки (редактируемые)
- **Канбан-доска** — колонки по статусам (Отправлен → HR-скрининг → Техническое → Оффер / Отказ), drag & drop между колонками
- **Follow-up напоминания через Telegram** — уведомление если по отклику нет активности N дней
- **Стрики** — серия дней с откликами подряд
- **Страница статистики** — воронка конверсии, area chart активности, ключевые метрики

---

### Этап 2 — Аналитика

- **Воронка конверсии** — сколько откликов → скрининги → интервью → офферы
- **График активности** — визуализация активности по дням (как GitHub contribution graph)
- **Среднее время в статусе** — сколько дней обычно проходит от отклика до ответа

---

### Этап 3 — Расширение для браузера

- Кнопка на страницах вакансий (hh.ru, LinkedIn и др.), которая одним кликом заносит вакансию в трекер

---

## Локальный запуск

Все сервисы запускаются через `docker-compose`. Никаких ручных запусков `npm run dev` — всё поднимается одной командой.

```bash
# Первый запуск — собрать образы и поднять все сервисы
docker-compose up --build

# Последующие запуски
docker-compose up

# Применение миграций Prisma (один раз после первого запуска)
docker-compose exec api npx prisma migrate dev

# Остановка
docker-compose down
```

### Сервисы в docker-compose

| Сервис | Порт | Описание |
|---|---|---|
| `web` | 5173 | React-приложение (Vite) |
| `api` | 3001 | NestJS API |
| `db` | 5432 | PostgreSQL (через Supabase) |
| `supabase` | 8000 | Supabase (Auth, Storage) |

### Переменные окружения

Каждый сервис читает переменные из своего `.env` файла. `docker-compose.yml` прокидывает их через `env_file`.
