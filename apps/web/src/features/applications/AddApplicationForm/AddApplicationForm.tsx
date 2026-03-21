import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Input } from '@/shared/ui/Input/Input'
import { Textarea } from '@/shared/ui/Textarea/Textarea'
import { Button } from '@/shared/ui/Button/Button'
import { useProfile } from '@/features/profile/useProfile'
import { Building2, Briefcase, Link } from 'lucide-react'
import styles from './AddApplicationForm.module.css'

const schema = z.object({
  company: z.string().min(1, 'Обязательное поле'),
  position: z.string().min(1, 'Обязательное поле'),
  link: z.string().min(1, 'Обязательное поле').check(z.url({ error: 'Неверный URL' })),
  notes: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

interface AddApplicationFormProps {
  onSubmit: (values: FormValues) => Promise<void>
  onCancel: () => void
}

export const AddApplicationForm = ({ onSubmit, onCancel }: AddApplicationFormProps) => {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
  })

  const { data: profileData } = useProfile()
  const positionValue = watch('position', '')
  const suggestions = profileData?.positions.filter((p) => p.trim().length > 0) ?? []
  const showSuggestions = suggestions.length > 0 && positionValue !== suggestions.find((s) => s === positionValue)

  const handlePickPosition = (position: string) => {
    setValue('position', position, { shouldValidate: true })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className={styles.form} noValidate>
      <Input
        label="Компания"
        placeholder="Google, Яндекс..."
        leftIcon={<Building2 size={16} />}
        required
        error={errors.company?.message}
        {...register('company')}
      />

      <div className={styles.positionField}>
        <Input
          label="Должность"
          placeholder="Frontend Developer"
          leftIcon={<Briefcase size={16} />}
          required
          error={errors.position?.message}
          {...register('position')}
        />
        {showSuggestions && (
          <div className={styles.suggestions}>
            {suggestions.map((pos) => (
              <button
                key={pos}
                type="button"
                className={styles.suggestion}
                onClick={() => handlePickPosition(pos)}
              >
                {pos}
              </button>
            ))}
          </div>
        )}
      </div>

      <Input
        label="Ссылка на вакансию"
        type="url"
        placeholder="https://..."
        leftIcon={<Link size={16} />}
        required
        error={errors.link?.message}
        {...register('link')}
      />

      <Textarea
        label="Заметки"
        placeholder="Дополнительная информация..."
        rows={3}
        resize="none"
        {...register('notes')}
      />

      <div className={styles.actions}>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Отмена
        </Button>
        <Button type="submit" variant="cta" isLoading={isSubmitting}>
          Добавить
        </Button>
      </div>
    </form>
  )
}
