import { Link, useNavigate } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { motion, useReducedMotion } from 'framer-motion'
import { BrandHeader } from '../components/BrandHeader'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { useToast } from '../contexts/ToastContext'
import { useI18n } from '../contexts/I18nContext'
import { useAuth } from '../contexts/AuthContext'
import { authApi } from '../lib/api'
import { features } from '../config/features'

const schema = z
  .object({
    name: z.string().min(2, { message: 'min' }).max(120),
    email: z.string().email(),
    phone: z.string().max(32).optional(),
    password: z.string().min(8, { message: 'min8' }),
    password_confirmation: z.string().min(8, { message: 'min8' }),
    accept_terms: z.boolean().refine((v) => v === true, { message: 'terms' }),
  })
  .refine((d) => d.password === d.password_confirmation, {
    path: ['password_confirmation'],
    message: 'mismatch',
  })

type RegisterInput = z.infer<typeof schema>

export function RegisterPage() {
  const navigate = useNavigate()
  const { setSession } = useAuth()
  const { push } = useToast()
  const { t, language, setLanguage } = useI18n()
  const reduceMotion = useReducedMotion()

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      password_confirmation: '',
      accept_terms: false,
    },
  })

  const onSubmit = async (values: RegisterInput) => {
    try {
      const res = await authApi.register({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        password_confirmation: values.password_confirmation,
        phone: values.phone?.trim() || undefined,
        accept_terms: true,
      })
      const { token, user, pending_approval: pending } = res.data
      if (pending || !token) {
        push(t('register.pendingApproval'), 'success')
        navigate('/login')
        return
      }
      setSession(user, token)
      push(t('register.success'))
      navigate('/dashboard')
    } catch (e: unknown) {
      const err = e as { response?: { data?: { errors?: Record<string, string[]>; message?: string } } }
      const bag = err.response?.data?.errors
      if (bag) {
        for (const [key, msgs] of Object.entries(bag)) {
          const msg = msgs?.[0]
          if (
            msg &&
            (key === 'email' ||
              key === 'name' ||
              key === 'phone' ||
              key === 'password' ||
              key === 'password_confirmation')
          ) {
            setError(key as 'email' | 'name' | 'phone' | 'password' | 'password_confirmation', { message: msg })
          }
        }
      }
      push(err.response?.data?.message || t('register.failed'), 'error')
    }
  }

  const containerVariants = reduceMotion
    ? { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { duration: 0.15 } } }
    : { hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0, transition: { duration: 0.18 } } }

  const itemVariants = reduceMotion
    ? { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { duration: 0.12 } } }
    : { hidden: { opacity: 0, y: 8 }, visible: { opacity: 1, y: 0, transition: { duration: 0.15 } } }

  if (!features.registration) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[var(--color-surface)] p-4">
        <Card className="max-w-md p-8 text-center">
          <p className="text-sm font-medium text-[var(--color-text-secondary)]">{t('register.failed')}</p>
          <Link to="/login" className="mt-4 inline-block text-sm font-bold text-primary-dark dark:text-sky-200">
            {t('register.signIn')}
          </Link>
        </Card>
      </div>
    )
  }

  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-x-clip overflow-y-auto bg-[var(--color-surface)] p-4">
      <div
        className="pointer-events-none absolute inset-0 opacity-90"
        aria-hidden
        style={{
          backgroundImage:
            'radial-gradient(ellipse 90% 70% at 10% -10%, rgb(11 79 214 / 0.12), transparent 50%), radial-gradient(ellipse 70% 50% at 100% 0%, rgb(14 165 233 / 0.1), transparent 45%)',
        }}
      />
      <div className="absolute right-4 top-4 z-10">
        <select
          aria-label={t('lang.label')}
          value={language}
          onChange={(event) => setLanguage(event.target.value as typeof language)}
          className="select-control text-xs font-semibold"
        >
          <option value="fr">FR</option>
          <option value="en">EN</option>
          <option value="ar">AR</option>
        </select>
      </div>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full max-w-md"
      >
        <Card hoverable className="relative z-[1] shadow-elevated">
          <motion.div variants={itemVariants}>
            <BrandHeader />
          </motion.div>

          <motion.h1 variants={itemVariants} className="mt-6 text-2xl font-bold text-slate-900 dark:text-white">
            {t('register.title')}
          </motion.h1>
          <motion.p variants={itemVariants} className="mt-1 text-sm text-[var(--color-text-muted)]">
            {t('register.subtitle')}
          </motion.p>

          <motion.form variants={itemVariants} className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <Input label={t('register.name')} error={errors.name?.message} {...register('name')} />
            <Input label={t('login.email')} type="email" error={errors.email?.message} {...register('email')} />
            <Input label={t('register.phone')} error={errors.phone?.message} {...register('phone')} />
            <Input
              label={t('login.password')}
              type="password"
              error={
                errors.password?.message === 'min8'
                  ? t('register.passwordHint')
                  : errors.password?.message
              }
              {...register('password')}
            />
            <p className="text-[11px] text-[var(--color-text-muted)]">{t('register.passwordHint')}</p>
            <Input
              label={t('register.passwordConfirm')}
              type="password"
              error={
                errors.password_confirmation?.message === 'mismatch'
                  ? t('register.passwordMismatch')
                  : errors.password_confirmation?.message === 'min8'
                    ? t('register.passwordHint')
                    : errors.password_confirmation?.message
              }
              {...register('password_confirmation')}
            />
            <label className="flex cursor-pointer items-start gap-3 text-sm text-[var(--color-text-secondary)]">
              <Controller
                name="accept_terms"
                control={control}
                render={({ field: { value, onChange, ...field } }) => (
                  <input
                    type="checkbox"
                    className="mt-1 h-4 w-4 rounded border-[var(--color-border)]"
                    checked={!!value}
                    onChange={(e) => onChange(e.target.checked)}
                    {...field}
                  />
                )}
              />
              <span>
                {t('register.acceptTerms')}{' '}
                <Link to="/legal" className="font-semibold text-primary-dark underline-offset-2 hover:underline dark:text-sky-200">
                  {t('legal.link')}
                </Link>
              </span>
            </label>
            {errors.accept_terms?.message === 'terms' && (
              <p className="text-xs font-medium text-red-600 dark:text-red-400">{t('register.acceptTermsRequired')}</p>
            )}
            <motion.div variants={itemVariants}>
              <Button type="submit" className="w-full" disabled={isSubmitting} loading={isSubmitting}>
                {isSubmitting ? t('register.loading') : t('register.submit')}
              </Button>
            </motion.div>
          </motion.form>
          <p className="mt-6 text-center text-sm text-[var(--color-text-muted)]">
            {t('register.hasAccount')}{' '}
            <Link to="/login" className="font-bold text-primary-dark hover:underline dark:text-sky-200">
              {t('register.signIn')}
            </Link>
          </p>
        </Card>
      </motion.div>
    </div>
  )
}
