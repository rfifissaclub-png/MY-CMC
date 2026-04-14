import { useAuth } from '../contexts/AuthContext'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Mail, Phone, Shield, Calendar, KeyRound } from 'lucide-react'
import { useI18n } from '../contexts/I18nContext'
import Modal from '../components/ui/Modal'
import { Input } from '../components/ui/Input'
import { useForm } from 'react-hook-form'
import { useState } from 'react'
import { authApi } from '../lib/api'
import { useToast } from '../contexts/ToastContext'

export function ProfilePage() {
  const { user, setSession } = useAuth()
  const { t } = useI18n()
  const { push } = useToast()
  const [open, setOpen] = useState(false)
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm<{
    current_password: string
    new_password: string
  }>({
    defaultValues: { current_password: '', new_password: '' },
  })

  if (!user) {
    return <div className="p-4">{t('common.loading')}</div>
  }

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="section-title">{t('profile.title')}</h1>
        <p className="section-subtitle">{t('profile.subtitle')}</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Basic Info */}
        <Card>
          <h2 className="mb-4 text-lg font-semibold">{t('profile.personalInfo')}</h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-500">{t('users.name')}</label>
              <p className="mt-1 text-lg font-medium text-slate-900 dark:text-white">{user.name}</p>
            </div>
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-slate-500">
                <Mail className="h-4 w-4" />
                {t('login.email')}
              </label>
              <p className="mt-1 text-lg font-medium text-slate-900 dark:text-white">{user.email}</p>
            </div>
            {user.phone && (
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-slate-500">
                  <Phone className="h-4 w-4" />
                  {t('profile.phone')}
                </label>
                <p className="mt-1 text-lg font-medium text-slate-900 dark:text-white">{user.phone}</p>
              </div>
            )}
          </div>
        </Card>

        {/* Roles & Permissions */}
        <Card>
          <h2 className="mb-4 text-lg font-semibold">{t('profile.accessControl')}</h2>
          <div className="space-y-4">
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-slate-500">
                <Shield className="h-4 w-4" />
                {t('users.roles')}
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {user.roles && user.roles.length > 0 ? (
                  user.roles.map((role) => (
                    <span
                      key={typeof role === 'string' ? role : role.id}
                      className="chip border-primary/30 text-primary"
                    >
                      {typeof role === 'string' ? role : role.name}
                    </span>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">{t('profile.noRoles')}</p>
                )}
              </div>
            </div>
          </div>
        </Card>

        {/* Account Created */}
        <Card>
          <h2 className="mb-4 text-lg font-semibold">{t('profile.accountDetails')}</h2>
          <div className="space-y-4">
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-slate-500">
                <Calendar className="h-4 w-4" />
                {t('profile.memberSince')}
              </label>
              <p className="mt-1 text-lg font-medium text-slate-900 dark:text-white">
                {user.created_at ? new Date(user.created_at).toLocaleDateString() : t('common.na')}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-500">{t('users.status')}</label>
              <div className="mt-2">
                <span className="chip border-emerald-200 text-emerald-600 dark:border-emerald-500/40 dark:text-emerald-300">
                  {user.is_active ? t('users.active') : t('users.inactive')}
                </span>
              </div>
            </div>
          </div>
        </Card>

        {/* Actions */}
        <Card>
          <h2 className="mb-4 text-lg font-semibold">{t('common.actions')}</h2>
          <div className="flex flex-col gap-2">
            <Button
              variant="secondary"
              className="w-full justify-start"
              onClick={() => setOpen(true)}
            >
              <KeyRound className="mr-2 h-4 w-4" />
              {t('profile.changePassword')}
            </Button>
            <Button variant="secondary" className="w-full justify-start">
              {t('profile.downloadData')}
            </Button>
          </div>
        </Card>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} className="max-w-md">
        <form
          className="space-y-4"
          onSubmit={handleSubmit(async (values) => {
            try {
              const response = await authApi.changePassword(values)
              setSession(response.data.user, response.data.token)
              push(t('profile.passwordUpdated'))
              reset()
              setOpen(false)
            } catch {
              push(t('profile.passwordUpdateFailed'), 'error')
            }
          })}
        >
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{t('profile.changePassword')}</h3>
          <Input
            label={t('profile.currentPassword')}
            type="password"
            {...register('current_password', { required: true })}
          />
          <Input
            label={t('profile.newPassword')}
            type="password"
            {...register('new_password', { required: true })}
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" loading={isSubmitting}>
              {t('common.save')}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
