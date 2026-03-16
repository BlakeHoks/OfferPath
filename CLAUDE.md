# OfferPath

## Суть проекта

**OfferPath** — персональный трекер поиска работы.

Приложение позволяет фиксировать каждый отклик на вакансию, отслеживать его статус и результат, собирать статистику по активности, а также ставить недельные цели по количеству откликов. Цель — дать соискателю полный контроль над процессом поиска работы: видеть воронку, анализировать конверсию и держать темп.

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

### Backend

- **NestJS** — серверный фреймворк
- **Prisma** — ORM для работы с базой данных
- **Supabase** (локально в Docker) — база данных PostgreSQL + Auth
- **TypeScript** — строгая типизация

---

## Соглашения по коду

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
offerpass/
├── apps/
│   ├── web/          # React-приложение
│   └── api/          # NestJS-приложение
├── packages/
│   └── types/        # Общие TypeScript-типы
├── docker-compose.yml
└── CLAUDE.md
```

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

## Локальный запуск

```bash
# Запуск Supabase / PostgreSQL в Docker
docker-compose up -d

# Применение миграций Prisma
cd apps/api && npx prisma migrate dev

# Запуск API
cd apps/api && npm run start:dev

# Запуск фронта
cd apps/web && npm run dev
```
