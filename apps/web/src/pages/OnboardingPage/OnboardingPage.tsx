import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, X } from 'lucide-react'
import clsx from 'clsx'
import { Card } from '@/shared/ui/Card/Card'
import { Input } from '@/shared/ui/Input/Input'
import { Button } from '@/shared/ui/Button/Button'
import { useToast } from '@/shared/ui/Toast/useToast'
import { useUpdateProfile, useCompleteOnboarding } from '@/features/profile/useProfile'
import { useTelegramStatus, useGenerateTelegramLink } from '@/features/profile/useTelegram'
import styles from './OnboardingPage.module.css'

const MAX_POSITIONS = 3
const TOTAL_STEPS = 2

export const OnboardingPage = () => {
  const navigate = useNavigate()
  const toast = useToast()

  const [step, setStep] = useState(1)

  // Step 1: positions
  const [positions, setPositions] = useState<string[]>([])
  const [positionInput, setPositionInput] = useState('')
  const updateProfile = useUpdateProfile()

  // Step 2: telegram
  const { data: telegramStatus } = useTelegramStatus()
  const generateLink = useGenerateTelegramLink()

  const completeOnboarding = useCompleteOnboarding()

  // ── Positions handlers ──

  const handleAddPosition = () => {
    const trimmed = positionInput.trim()
    if (!trimmed || positions.length >= MAX_POSITIONS) return
    setPositions((prev) => [...prev, trimmed])
    setPositionInput('')
  }

  const handleRemovePosition = (index: number) => {
    setPositions((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSavePositions = async () => {
    if (positions.length > 0) {
      try {
        await updateProfile.mutateAsync(positions)
      } catch {
        toast.error('Не удалось сохранить должности')
        return
      }
    }
    setStep(2)
  }

  // ── Telegram handlers ──

  const handleConnectTelegram = async () => {
    try {
      const { deepLink } = await generateLink.mutateAsync()
      window.open(deepLink, '_blank', 'noopener,noreferrer')
    } catch {
      toast.error('Не удалось сгенерировать ссылку')
    }
  }

  // ── Finish ──

  const handleFinish = async () => {
    await completeOnboarding.mutateAsync()
    navigate('/dashboard', { replace: true })
  }

  return (
    <div className={styles.page}>
      <div className={styles.glow} aria-hidden="true" />

      <div className={styles.content}>
        <span className={styles.logo}>OfferPath</span>

        {/* Step indicator */}
        <nav className={styles.steps} aria-label={`Шаг ${step} из ${TOTAL_STEPS}`}>
          {Array.from({ length: TOTAL_STEPS }, (_, i) => {
            const s = i + 1
            return (
              <span
                key={s}
                className={clsx(
                  styles.stepDot,
                  s === step && styles.stepDotActive,
                  s < step && styles.stepDotDone,
                )}
                aria-hidden="true"
              />
            )
          })}
          <span className={styles.stepLabel}>
            {step} / {TOTAL_STEPS}
          </span>
        </nav>

        <Card className={styles.card} padding="lg">
          {step === 1 && (
            <>
              <div className={styles.header}>
                <h1 className={styles.title}>Целевые должности</h1>
                <p className={styles.description}>
                  Укажите до {MAX_POSITIONS} должностей, на которые вы откликаетесь.
                  Они будут подставляться автоматически при добавлении отклика.
                </p>
              </div>

              {positions.length < MAX_POSITIONS && (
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

              {positions.length > 0 ? (
                <div className={styles.chips}>
                  {positions.map((pos, i) => (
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
                  Пока не добавлено ни одной должности
                </p>
              )}

              <div className={styles.actions}>
                <Button variant="ghost" onClick={() => setStep(2)}>
                  Пропустить
                </Button>
                <Button
                  onClick={handleSavePositions}
                  isLoading={updateProfile.isPending}
                >
                  Продолжить
                </Button>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className={styles.header}>
                <button
                  type="button"
                  className={styles.backBtn}
                  onClick={() => setStep(1)}
                  aria-label="Вернуться к шагу 1"
                >
                  <ArrowLeft size={16} />
                  Назад
                </button>
                <h1 className={styles.title}>Telegram-бот</h1>
                <p className={styles.description}>
                  Подключите бот для уведомлений: ежедневный дайджест, напоминания
                  о целях и неактивных откликах.
                </p>
              </div>

              <div className={styles.telegramContent}>
                {telegramStatus?.linked ? (
                  <div className={styles.connectedBadge}>
                    <span className={styles.connectedDot} />
                    Telegram подключён
                  </div>
                ) : (
                  <>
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
                  </>
                )}
              </div>

              <div className={styles.actions}>
                <Button variant="ghost" onClick={handleFinish} disabled={completeOnboarding.isPending}>
                  Пропустить
                </Button>
                <Button
                  variant="cta"
                  onClick={handleFinish}
                  isLoading={completeOnboarding.isPending}
                >
                  Завершить
                </Button>
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  )
}
