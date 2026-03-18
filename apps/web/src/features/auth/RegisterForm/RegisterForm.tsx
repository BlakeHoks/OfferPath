import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Mail, Lock } from 'lucide-react'
import { Input } from '@/shared/ui/Input/Input'
import { Button } from '@/shared/ui/Button/Button'
import styles from './RegisterForm.module.css'

const schema = z
  .object({
    email: z.string().min(1, 'Введите email').email('Неверный формат email'),
    password: z
      .string()
      .min(8, 'Пароль должен быть не менее 8 символов'),
    confirmPassword: z.string().min(1, 'Подтвердите пароль'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Пароли не совпадают',
    path: ['confirmPassword'],
  })

type FormValues = z.infer<typeof schema>

interface RegisterFormProps {
  onSubmit: (values: Pick<FormValues, 'email' | 'password'>) => Promise<void>
  serverError?: string
}

export const RegisterForm = ({ onSubmit, serverError }: RegisterFormProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
  })

  const handleFormSubmit = async (values: FormValues) => {
    await onSubmit({ email: values.email, password: values.password })
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className={styles.form} noValidate>
      <Input
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        leftIcon={<Mail size={16} />}
        required
        error={errors.email?.message}
        {...register('email')}
      />

      <Input
        label="Пароль"
        type="password"
        autoComplete="new-password"
        placeholder="Минимум 8 символов"
        leftIcon={<Lock size={16} />}
        required
        hint="Не менее 8 символов"
        error={errors.password?.message}
        {...register('password')}
      />

      <Input
        label="Подтверждение пароля"
        type="password"
        autoComplete="new-password"
        placeholder="••••••••"
        leftIcon={<Lock size={16} />}
        required
        error={errors.confirmPassword?.message}
        {...register('confirmPassword')}
      />

      {serverError && (
        <p className={styles.serverError} role="alert">
          {serverError}
        </p>
      )}

      <Button
        type="submit"
        variant="cta"
        size="lg"
        isLoading={isSubmitting}
        className={styles.submit}
      >
        Создать аккаунт
      </Button>
    </form>
  )
}
