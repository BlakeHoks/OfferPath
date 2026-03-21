import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X } from 'lucide-react'
import { AppShell } from '@/widgets/AppShell/AppShell'
import { Card } from '@/shared/ui/Card/Card'
import { Input } from '@/shared/ui/Input/Input'
import { Button } from '@/shared/ui/Button/Button'
import { useAuth } from '@/features/auth/useAuth'
import { useTelegramStatus, useGenerateTelegramLink, useUnlinkTelegram } from '@/features/profile/useTelegram'
import { useProfile, useUpdateProfile } from '@/features/profile/useProfile'
import { useToastStore } from '@/shared/ui/Toast/toastStore'
import { supabase } from '@/shared/lib/supabase'
import styles from './ProfilePage.module.css'

const MAX_POSITIONS = 3

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Обязательное поле'),
    newPassword: z.string().min(8, 'Минимум 8 символов'),
    confirmPassword: z.string().min(1, 'Обязательное поле'),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: 'Пароли не совпадают',
    path: ['confirmPassword'],
  })

type PasswordFormValues = z.infer<typeof passwordSchema>

export const ProfilePage = () => {
  const { user } = useAuth()
  const { push } = useToastStore()

  // Telegram
  const { data: telegramStatus, isLoading: isStatusLoading } = useTelegramStatus()
  const generateLink = useGenerateTelegramLink()
  const unlinkTelegram = useUnlinkTelegram()

  // Positions
  const { data: profileData } = useProfile()
  const updateProfile = useUpdateProfile()
  const [positions, setPositions] = useState<string[]>(['', '', ''])
  const [positionInput, setPositionInput] = useState('')

  useEffect(() => {
    if (profileData) {
      const filled = [...profileData.positions]
      while (filled.length < MAX_POSITIONS) filled.push('')
      setPositions(filled)
    }
  }, [profileData])

  // Password form
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
  })

  const onChangePassword = async (data: PasswordFormValues) => {
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: user!.email!,
      password: data.currentPassword,
    })

    if (signInError) {
      push({ variant: 'error', title: 'Неверный текущий пароль' })
      return
    }

    const { error } = await supabase.auth.updateUser({ password: data.newPassword })

    if (error) {
      push({ variant: 'error', title: 'Не удалось изменить пароль' })
      return
    }

    push({ variant: 'success', title: 'Пароль успешно изменён' })
    reset()
  }

  // Positions handlers
  const handleAddPosition = () => {
    const trimmed = positionInput.trim()
    if (!trimmed) return
    const filled = positions.filter((p) => p.trim().length > 0)
    if (filled.length >= MAX_POSITIONS) return
    const next = [...filled, trimmed]
    while (next.length < MAX_POSITIONS) next.push('')
    setPositions(next)
    setPositionInput('')
  }

  const handleRemovePosition = (index: number) => {
    const next = positions.filter((_, i) => i !== index).filter((p) => p.trim().length > 0)
    while (next.length < MAX_POSITIONS) next.push('')
    setPositions(next)
  }

  const handleSavePositions = async () => {
    const filtered = positions.filter((p) => p.trim().length > 0)
    try {
      await updateProfile.mutateAsync(filtered)
      push({ variant: 'success', title: 'Должности сохранены' })
    } catch {
      push({ variant: 'error', title: 'Не удалось сохранить должности' })
    }
  }

  // Telegram handlers
  const handleConnectTelegram = async () => {
    try {
      const { deepLink } = await generateLink.mutateAsync()
      window.open(deepLink, '_blank', 'noopener,noreferrer')
    } catch {
      push({ variant: 'error', title: 'Не удалось сгенерировать ссылку' })
    }
  }

  const handleUnlinkTelegram = async () => {
    try {
      await unlinkTelegram.mutateAsync()
      push({ variant: 'success', title: 'Telegram отвязан' })
    } catch {
      push({ variant: 'error', title: 'Не удалось отвязать Telegram' })
    }
  }

  const filledPositions = positions.filter((p) => p.trim().length > 0)
  const canAddMore = filledPositions.length < MAX_POSITIONS

  return (
    <AppShell>
      <div className={styles.page}>
        <div className={styles.pageHeader}>
          <h1 className={styles.title}>Профиль</h1>
        </div>

        <div className={styles.sections}>
          {/* Аккаунт */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Аккаунт</h2>
            <Card padding="lg">
              <div className={styles.field}>
                <span className={styles.fieldLabel}>Email</span>
                <div className={styles.fieldReadonly}>{user?.email}</div>
              </div>
            </Card>
          </section>

          {/* Целевые должности */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Целевые должности</h2>
            <Card padding="lg">
              <div className={styles.positionsSection}>
                <p className={styles.positionsDescription}>
                  Укажите до {MAX_POSITIONS} должностей для быстрого заполнения формы отклика.
                </p>

                {canAddMore && (
                  <div className={styles.positionInput}>
                    <Input
                      label="Должность"
                      placeholder="Например: Frontend Developer"
                      value={positionInput}
                      onChange={(e) => setPositionInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          handleAddPosition()
                        }
                      }}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={handleAddPosition}
                      disabled={!positionInput.trim()}
                    >
                      Добавить
                    </Button>
                  </div>
                )}

                {filledPositions.length > 0 ? (
                  <div className={styles.chips}>
                    {filledPositions.map((pos, i) => (
                      <div key={i} className={styles.chip}>
                        <span className={styles.chipLabel}>{pos}</span>
                        <button
                          type="button"
                          className={styles.chipRemove}
                          aria-label={`Удалить ${pos}`}
                          onClick={() => handleRemovePosition(i)}
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className={styles.positionsEmpty}>
                    Нет добавленных должностей
                  </p>
                )}

                <div className={styles.positionsFooter}>
                  <span className={styles.positionsCount}>
                    {filledPositions.length} / {MAX_POSITIONS}
                  </span>
                  <Button
                    onClick={handleSavePositions}
                    isLoading={updateProfile.isPending}
                    disabled={filledPositions.length === 0}
                  >
                    Сохранить
                  </Button>
                </div>
              </div>
            </Card>
          </section>

          {/* Смена пароля */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Смена пароля</h2>
            <Card padding="lg">
              <form
                onSubmit={handleSubmit(onChangePassword)}
                className={styles.form}
                noValidate
              >
                <Input
                  label="Текущий пароль"
                  type="password"
                  autoComplete="current-password"
                  error={errors.currentPassword?.message}
                  {...register('currentPassword')}
                />
                <Input
                  label="Новый пароль"
                  type="password"
                  autoComplete="new-password"
                  hint="Минимум 8 символов"
                  error={errors.newPassword?.message}
                  {...register('newPassword')}
                />
                <Input
                  label="Подтверждение нового пароля"
                  type="password"
                  autoComplete="new-password"
                  error={errors.confirmPassword?.message}
                  {...register('confirmPassword')}
                />
                <div className={styles.formActions}>
                  <Button type="submit" isLoading={isSubmitting}>
                    Изменить пароль
                  </Button>
                </div>
              </form>
            </Card>
          </section>

          {/* Telegram */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Telegram</h2>
            <Card padding="lg">
              <div className={styles.telegramSection}>
                <p className={styles.telegramDescription}>
                  Подключите Telegram-бот для уведомлений: дайджест, напоминания о целях
                  и неактивных откликах. Настроить уведомления можно командой /settings в боте.
                </p>

                {!isStatusLoading && (
                  telegramStatus?.linked ? (
                    <div className={styles.telegramConnected}>
                      <div className={styles.connectedBadge}>
                        <span className={styles.connectedDot} />
                        Подключён
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleUnlinkTelegram}
                        isLoading={unlinkTelegram.isPending}
                      >
                        Отвязать
                      </Button>
                    </div>
                  ) : (
                    <div className={styles.telegramActions}>
                      <Button
                        onClick={handleConnectTelegram}
                        isLoading={generateLink.isPending}
                      >
                        Подключить Telegram
                      </Button>
                      <p className={styles.telegramHint}>
                        Откроется чат с ботом — нажмите Start для завершения привязки.
                        Ссылка действительна 15 минут.
                      </p>
                    </div>
                  )
                )}
              </div>
            </Card>
          </section>
        </div>
      </div>
    </AppShell>
  )
}
