import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Textarea } from '../../components/ui/Textarea'
import { Button } from '../../components/ui/Button'
import { useI18n } from '../../contexts/I18nContext'
import { brand } from '../../config/brand'
import { publicApi, publicContactApi } from '../../lib/api'
import { useSeo } from '../../hooks/useSeo'
import { useToast } from '../../contexts/ToastContext'
import type { ContentBlock } from '../../types/api'

export function ContactPage() {
  const { t } = useI18n()
  const { push } = useToast()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')

  useSeo({
    title: `${t('public.contact.title')} | ${brand.organisationName}`,
    description: t('public.contact.subtitle'),
  })
  const { data } = useQuery({
    queryKey: ['public-content', 'contact'],
    queryFn: () => publicApi.content({ key: 'contact' }),
  })
  const block = (Array.isArray(data?.data) ? (data?.data?.[0] as ContentBlock) : null)

  const contactMutation = useMutation({
    mutationFn: () => publicContactApi.submit({ name: name.trim(), email: email.trim(), message: message.trim() }),
    onSuccess: () => {
      push(t('public.contact.sent'))
      setName('')
      setEmail('')
      setMessage('')
    },
    onError: () => push(t('public.contact.sendError'), 'error'),
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.trim() || !message.trim()) {
      push(t('public.contact.sendError'), 'warning')
      return
    }
    contactMutation.mutate()
  }

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="section-title">{t('public.contact.title')}</h1>
        <p className="section-subtitle">{t('public.contact.subtitle')}</p>
      </header>
      <div className="grid gap-6 md:grid-cols-[1.1fr_0.9fr]">
        <Card className="border-slate-200/80 p-5 shadow-sm dark:border-slate-700/80">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{t('public.contact.visit')}</h3>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{block?.body || t('public.contact.address')}</p>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{t('public.contact.hours')}</p>
        </Card>
        <Card className="border-slate-200/80 p-5 shadow-sm dark:border-slate-700/80">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{t('public.contact.reach')}</h3>
          <div className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
            <div>{brand.support.phone}</div>
            <div>{block?.data?.email || brand.support.email}</div>
            <div>{brand.social.website}</div>
          </div>
        </Card>
        <Card className="border-primary/15 bg-gradient-to-br from-white to-sky-50/50 p-5 shadow-md dark:from-slate-900 dark:to-slate-900/80 md:col-span-2">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{t('public.contact.formTitle')}</h3>
          <p className="mt-2 text-xs text-slate-500">{t('public.contact.formHint')}</p>
          <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('public.contact.formName')}
              autoComplete="name"
            />
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('public.contact.formEmail')}
              autoComplete="email"
            />
            <Textarea rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={t('public.contact.formMessage')} />
            <div className="flex flex-wrap gap-3">
              <Button type="submit" size="sm" disabled={contactMutation.isPending}>
                {contactMutation.isPending ? t('public.contact.sending') : t('public.contact.submit')}
              </Button>
              <a href={`mailto:${block?.data?.email || brand.support.email}`} className="inline-flex items-center text-sm text-primary hover:underline">
                {t('public.contact.formCta')}
              </a>
            </div>
          </form>
        </Card>
      </div>
    </div>
  )
}
