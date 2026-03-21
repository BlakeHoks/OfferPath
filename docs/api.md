# API

Swagger-документация доступна по адресу `http://localhost:3001/docs` при запущенном `api` контейнере.

---

## Переменные окружения

Все порты, URL и чувствительные данные — **только через `.env`**. Никаких хардкодов в коде.

### `apps/web/.env`

```env
VITE_API_URL=http://localhost:3001
VITE_SUPABASE_URL=http://localhost:8000
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### `apps/api/.env`

```env
PORT=3001
WEB_URL=http://localhost:5173

DATABASE_URL=postgresql://postgres:password@localhost:5432/offerpass

SUPABASE_URL=http://localhost:8000
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

JWT_SECRET=your-jwt-secret

TELEGRAM_BOT_TOKEN=your-bot-token
TELEGRAM_BOT_USERNAME=OfferPathBot
```

> Файлы `.env` не коммитятся в git. Для примера хранится `.env.example` с теми же ключами, но без значений.

---

## Эндпоинты

Все защищённые маршруты требуют заголовок `Authorization: Bearer <jwt>`.

### Auth (Supabase)

Аутентификация полностью на стороне Supabase — через клиентский SDK. API-бэк только валидирует JWT.

### Applications

| Метод | Путь | Описание |
|---|---|---|
| `GET` | `/applications` | Список откликов текущего пользователя |
| `POST` | `/applications` | Создать отклик |
| `GET` | `/applications/:id` | Отклик с историей статусов |
| `PATCH` | `/applications/:id` | Обновить поля (status, notes, ...) |
| `DELETE` | `/applications/:id` | Удалить отклик |

При изменении `status` автоматически создаётся запись в `status_history`.

Пагинация (для таблицы): `GET /applications?page=1&limit=20`

### Goals

| Метод | Путь | Описание |
|---|---|---|
| `GET` | `/goals` | Цели текущего пользователя |
| `PUT` | `/goals` | Создать или обновить цель (upsert) |
| `GET` | `/goals/progress` | Прогресс по целям (текущий / целевой) |

### Stats

| Метод | Путь | Описание |
|---|---|---|
| `GET` | `/stats` | Распределение откликов по статусам |
| `GET` | `/stats/metrics` | Ключевые метрики (конверсия, среднее время ответа и др.) |
| `GET` | `/stats/activity` | Активность по дням (параметр `days`: 30 / 90 / 180) |
| `GET` | `/stats/streak` | Текущий стрик (дней подряд с откликами) |

### Profile

| Метод | Путь | Описание |
|---|---|---|
| `GET` | `/profile` | Получить профиль (`{ positions: string[] }`) |
| `PATCH` | `/profile` | Обновить целевые должности (max 3) |

### Telegram

| Метод | Путь | Описание |
|---|---|---|
| `POST` | `/telegram/generate-link` | Сгенерировать one-time deep link (TTL 15 мин) |
| `GET` | `/telegram/status` | Проверить привязку (`{ linked: boolean }`) |
| `DELETE` | `/telegram/unlink` | Отвязать Telegram-аккаунт |
| `GET` | `/telegram/settings` | Настройки уведомлений пользователя |
| `PATCH` | `/telegram/settings` | Обновить настройки уведомлений |

---

## Схема данных (Prisma)

Файл схемы: `apps/api/prisma/schema.prisma`

### User

| Поле | Тип | Описание |
|---|---|---|
| id | String (UUID) | Зеркало Supabase Auth UUID |
| email | String | Уникальный email |
| telegramChatId | String? | Chat ID привязанного Telegram |
| positions | String[] | Целевые должности (max 3) |
| notifyDailyDigest | Boolean | Ежедневный дайджест (default: true) |
| notifyGoalReminder | Boolean | Напоминание о цели (default: true) |
| notifyFollowup | Boolean | Напоминание о неактивных откликах (default: true) |
| notifyFollowupDays | Int | Через сколько дней напоминать (3/5/7/10, default: 7) |

### Application

| Поле | Тип | Описание |
|---|---|---|
| id | UUID | PK |
| userId | UUID | FK → User |
| company | String | Название компании |
| position | String | Должность |
| status | AppStatus | Текущий статус |
| link | String? | Ссылка на вакансию |
| notes | String? | Заметки |
| appliedAt | DateTime | Дата отклика |

Статусы (`AppStatus`): `SENT` → `HR_SCREEN` → `TECH_INTERVIEW` → `OFFER` / `REJECTED`

### StatusHistory

| Поле | Тип | Описание |
|---|---|---|
| id | UUID | PK |
| applicationId | UUID | FK → Application (Cascade) |
| status | AppStatus | Новый статус |
| changedAt | DateTime | Время перехода (UTC) |

### Goal

| Поле | Тип | Описание |
|---|---|---|
| id | UUID | PK |
| userId | UUID | FK → User |
| type | GoalType | DAILY / WEEKLY / MONTHLY |
| target | Int | Целевое количество откликов |

### TelegramLinkToken

| Поле | Тип | Описание |
|---|---|---|
| token | String | PK (hex, 16 байт) |
| userId | UUID | FK → User (unique) |
| expiresAt | DateTime | Истекает через 15 минут |
