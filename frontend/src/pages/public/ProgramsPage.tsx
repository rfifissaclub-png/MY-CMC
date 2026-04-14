import { Link } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { useI18n } from '../../contexts/I18nContext'
import { useSeo } from '../../hooks/useSeo'
import { brand } from '../../config/brand'

const programs = [
  { code: 'IND', titleKey: 'public.programs.list.industrie', descKey: 'public.programs.list.industrieHint' },
  { code: 'AGR', titleKey: 'public.programs.list.agri', descKey: 'public.programs.list.agriHint' },
  { code: 'DIG', titleKey: 'public.programs.list.digital', descKey: 'public.programs.list.digitalHint' },
  { code: 'TRH', titleKey: 'public.programs.list.tourisme', descKey: 'public.programs.list.tourismeHint' },
  { code: 'GCO', titleKey: 'public.programs.list.gestion', descKey: 'public.programs.list.gestionHint' },
  { code: 'SAP', titleKey: 'public.programs.list.service', descKey: 'public.programs.list.serviceHint' },
]

export function ProgramsPage() {
  const { t } = useI18n()
  useSeo({
    title: `${t('public.programs.title')} | ${brand.organisationName}`,
    description: t('public.programs.subtitle'),
  })

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="section-title">{t('public.programs.title')}</h1>
        <p className="section-subtitle">{t('public.programs.subtitle')}</p>
      </header>
      <div className="grid gap-6 md:grid-cols-2">
        {programs.map((program) => (
          <Card key={program.code} className="hoverable p-5">
            <div className="text-xs font-semibold uppercase tracking-wide text-blue-600">{program.code}</div>
            <h3 className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">{t(program.titleKey)}</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{t(program.descKey)}</p>
            <div className="mt-4 text-xs text-slate-500">{t('public.programs.duration')}</div>
          </Card>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        <Link to="/poles"><Button variant="secondary">{t('public.poles')}</Button></Link>
        <Link to="/admissions"><Button>{t('public.admissions')}</Button></Link>
      </div>
    </div>
  )
}
