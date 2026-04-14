import { useMemo } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { motion, useReducedMotion } from 'framer-motion'
import { BrandHeader } from '../components/BrandHeader'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { useToast } from '../contexts/ToastContext'
import { useAuth } from '../contexts/AuthContext'
import { useI18n } from '../contexts/I18nContext'
import { authApi } from '../lib/api'
import type { AxiosError } from 'axios'

const passwordStrong = z
  .string()
  .min(10, 'min10')
  .regex(/[a-z]/, 'lower')
  .regex(/[A-Z]/, 'upper')
  .regex(/[0-9]/, 'digit')
  .regex(/[^a-zA-Z0-9]/, 'symbol')

const schema = z
  .object({
    password: passwordStrong,
    password_confirmation: z.string(),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: 'match',
    path: ['password_confirmation'],
  })

type FormValues = z.infer<typeof schema>

function mapPasswordError(code: string | undefined, t: (k: string) => string) {
  switch (code) {
    case 'min10':
      return t('passwordReset.errorMin')
    case 'lower':
    case 'upper':
    case 'digit':
    case 'symbol':
      return t('passwordReset.errorRules')
    case 'match':
      return t('passwordReset.errorMatch')
    default:
      return t('passwordReset.errorRules')
  }
}

export function ResetPasswordPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { push } = useToast()
  const { setSession } = useAuth()
  const { t, language, setLanguage } = useI18n()
  const reduceMotion = useReducedMotion()

  const token = params.get('token') ?? ''
  const email = params.get('email') ?? ''

  const hasParams = useMemo(() => Boolean(token && email), [token, email])

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { password: '', password_confirmation: '' },
  })

  const onSubmit = async (values: FormValues) => {
    if (!hasParams) return
    try {
      const res = await authApi.resetPasswordWithToken({
        email,
        token,
        password: values.password,
        password_confirmation: values.password_confirmation,
      })
      setSession(res.data.user, res.data.token)
      push(t('passwordReset.success'))
      navigate('/dashboard')
    } catch (e) {
      const err = e as AxiosError<{ message?: string }>
      const msg = err.response?.data?.message ?? t('passwordReset.failed')
      push(msg, 'error')
    }
  }

  const containerVariants = reduceMotion
    ? { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { duration: 0.15 } } }
    : { hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0, transition: { duration: 0.18 } } }

  const itemVariants = reduceMotion
    ? { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { duration: 0.12 } } }
    : { hidden: { opacity: 0, y: 8 }, visible: { opacity: 1, y: 0, transition: { duration: 0.15 } } }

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

          <motion.h1
            variants={itemVariants}
            className="mt-6 text-2xl font-bold text-slate-900 dark:text-white"
          >
            {t('passwordReset.title')}
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="mt-1 text-sm text-slate-600 dark:text-slate-400"
          >
            {t('passwordReset.subtitle')}
          </motion.p>

          {!hasParams && (
            <motion.p variants={itemVariants} className="mt-4 rounded-xl border border-amber-200/80 bg-amber-50/80 p-3 text-sm text-amber-900 dark:border-amber-800/50 dark:bg-amber-950/40 dark:text-amber-100">
              {t('passwordReset.missingToken')}
            </motion.p>
          )}

          <motion.form
            variants={itemVariants}
            className="mt-6 space-y-4"
            onSubmit={handleSubmit(onSubmit)}
          >
            <Input
              label={t('passwordReset.newPassword')}
              type="password"
              autoComplete="new-password"
              disabled={!hasParams}
              error={errors.password?.message ? mapPasswordError(errors.password.message, t) : undefined}
              {...register('password')}
            />
            <Input
              label={t('passwordReset.confirm')}
              type="password"
              autoComplete="new-password"
              disabled={!hasParams}
              error={errors.password_confirmation?.message ? mapPasswordError(errors.password_confirmation.message, t) : undefined}
              {...register('password_confirmation')}
            />
            <motion.div variants={itemVariants}>
              <Button
                type="submit"
                className="w-full"
                disabled={isSubmitting || !hasParams}
                loading={isSubmitting}
              >
                {isSubmitting ? t('passwordReset.loading') : t('passwordReset.submit')}
              </Button>
            </motion.div>
          </motion.form>

          <div className="mt-6 text-center text-sm">
            <Link to="/login" className="font-semibold text-primary hover:underline dark:text-primary-light">
              {t('passwordForgot.backToLogin')}
            </Link>
          </div>
        </Card>
      </motion.div>
    </div>
  )
}
