import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { motion, useReducedMotion } from 'framer-motion'
import { useAuth } from '../contexts/AuthContext'
import { BrandHeader } from '../components/BrandHeader'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { useToast } from '../contexts/ToastContext'
import { useI18n } from '../contexts/I18nContext'
import { features } from '../config/features'

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
})

type LoginInput = z.infer<typeof schema>

export function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const { push } = useToast()
  const { t, language, setLanguage } = useI18n()
  const reduceMotion = useReducedMotion()
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginInput>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = async (values: LoginInput) => {
    try {
      await login(values.email, values.password)
      push(t('login.success'))
      navigate('/dashboard')
    } catch {
      push(t('login.failed'), 'error')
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
            {t('login.title')}
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="mt-1 text-sm text-slate-500 dark:text-slate-400"
          >
            {t('login.subtitle')}
          </motion.p>

          <motion.form
            variants={itemVariants}
            className="mt-6 space-y-4"
            onSubmit={handleSubmit(onSubmit)}
          >
            <Input
              label={t('login.email')}
              type="email"
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              label={t('login.password')}
              type="password"
              error={errors.password?.message}
              {...register('password')}
            />
            <div className="text-right">
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-primary hover:underline dark:text-primary-light"
              >
                {t('login.forgotPassword')}
              </Link>
            </div>
            <motion.div variants={itemVariants}>
              <Button
                type="submit"
                className="w-full"
                disabled={isSubmitting}
                loading={isSubmitting}
              >
                {isSubmitting ? t('login.loading') : t('login.submit')}
              </Button>
            </motion.div>
          </motion.form>
          <div className="mt-6 space-y-3 text-center text-xs text-[var(--color-text-muted)]">
            {features.registration && (
              <p>
                <Link to="/register" className="font-bold text-primary-dark hover:underline dark:text-sky-200">
                  {t('login.createAccount')}
                </Link>
              </p>
            )}
            <p>
              <a href="/legal" className="font-medium text-primary-dark hover:underline dark:text-sky-300 dark:hover:text-sky-200">
                {t('legal.link')}
              </a>
            </p>
          </div>
        </Card>
      </motion.div>
    </div>
  )
}
