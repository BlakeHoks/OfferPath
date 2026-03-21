# Соглашения по коду

## Компоненты shared/ui

Список всех переиспользуемых UI-компонентов проекта. Всё что выходит за рамки этого списка — создаётся по месту в `features/` или `widgets/`.

### Базовые
- `Button` — кнопка (варианты: primary, ghost, danger, cta)
- `Input` — текстовое поле с label, ошибкой, подсказкой, иконкой, toggle пароля
- `Card` — glassmorphism-контейнер
- `Badge` — цветной тег статуса отклика
- `Avatar` — аватар пользователя

### Формы
- `Textarea` — многострочный ввод
- `Select` — выпадающий список
- `Checkbox` — чекбокс

### Обратная связь
- `Spinner` — индикатор загрузки
- `Toast` — всплывающие уведомления
- `EmptyState` — пустой список с иконкой и текстом
- `Skeleton` — placeholder при загрузке данных

### Навигация и оверлеи
- `Modal` — модальное окно
- `Tooltip` — подсказка при hover

---

## Классы — только через clsx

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

## React-компоненты — только именованные экспорты

```ts
// ✅ Правильно
export const ApplicationCard = () => { ... }

// ❌ Неправильно
export default function ApplicationCard() { ... }
```

Все компоненты, хуки, утилиты и константы экспортируются через `export const` — никаких `export default`.

---

## Формы — react-hook-form + Zod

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
