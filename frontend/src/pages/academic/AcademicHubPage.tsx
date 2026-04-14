import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Library, Layers, Users, Calendar, GraduationCap } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { useI18n } from '../../contexts/I18nContext'
import { features } from '../../config/features'

const item = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
}

export function AcademicHubPage() {
  const { t } = useI18n()

  const tiles = [
    { to: '/academic/poles', icon: Library, title: t('academic.poles.title'), hint: t('academic.poles.subtitle'), color: 'from-sky-500 to-primary' },
    { to: '/academic/filieres', icon: Layers, title: t('academic.filieres.title'), hint: t('academic.filieres.subtitle'), color: 'from-violet-500 to-purple-600' },
    { to: '/academic/groupes', icon: Users, title: t('academic.groupes.title'), hint: t('academic.groupes.subtitle'), color: 'from-emerald-500 to-teal-600' },
    { to: '/academic/schedule', icon: Calendar, title: t('academic.schedule.title'), hint: t('academic.schedule.subtitle'), color: 'from-amber-500 to-orange-600' },
    ...(features.learning
      ? [
          {
            to: '/admin/learning/courses',
            icon: GraduationCap,
            title: t('admin.learning.coursesNav'),
            hint: t('admin.learning.coursesNavHint'),
            color: 'from-indigo-500 to-sky-600',
          },
        ]
      : []),
  ]

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="section-title">{t('academic.hub.title')}</h1>
        <p className="section-subtitle">{t('academic.hub.subtitle')}</p>
      </header>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map((tile, i) => (
          <motion.div key={tile.to} {...item} transition={{ delay: i * 0.05 }}>
            <Link to={tile.to} className="block h-full">
              <Card className="group h-full overflow-hidden border-slate-200/80 p-0 transition hover:border-primary/35 hover:shadow-xl dark:border-slate-700/80">
                <div className={`bg-gradient-to-br ${tile.color} p-6 text-white`}>
                  <tile.icon className="h-8 w-8 opacity-95" />
                  <h2 className="mt-4 text-lg font-bold">{tile.title}</h2>
                  <p className="mt-1 text-sm text-white/90">{tile.hint}</p>
                </div>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
