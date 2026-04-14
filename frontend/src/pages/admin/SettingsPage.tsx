import { useQuery } from '@tanstack/react-query'
import { settingsApi } from '../../lib/api'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Settings, Database, Activity } from 'lucide-react'

export function SettingsPage() {
  const { data: permMatrix, isLoading: loadingPerms } = useQuery({
    queryKey: ['settings.perms'],
    queryFn: () => settingsApi.permissionsMatrix(),
  })

  const { data: healthData, isLoading: loadingHealth } = useQuery({
    queryKey: ['health'],
    queryFn: () => settingsApi.health(),
  })

  const { data: readyData, isLoading: loadingReady } = useQuery({
    queryKey: ['ready'],
    queryFn: () => settingsApi.ready(),
  })

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="section-title flex items-center gap-2">
          <Settings className="h-6 w-6 text-primary" />
          System Settings
        </h1>
        <p className="section-subtitle">Admin configuration and system status</p>
      </header>

      {/* System Health */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                <Activity className="mb-1 inline-block mr-2 h-4 w-4" />
                Health Status
              </p>
              <p className="mt-2 text-2xl font-bold">
                {loadingHealth ? '...' : (healthData as any)?.data?.status === 'ok' ? '✓ OK' : '✗ Error'}
              </p>
            </div>
            <Badge variant={(healthData as any)?.data?.status === 'ok' ? 'success' : 'danger'}>
              {(healthData as any)?.data?.status || 'checking'}
            </Badge>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                <Database className="mb-1 inline-block mr-2 h-4 w-4" />
                Ready Status
              </p>
              <p className="mt-2 text-2xl font-bold">
                {loadingReady ? '...' : (readyData as any)?.data?.ready ? '✓ Ready' : '✗ Not Ready'}
              </p>
            </div>
            <Badge variant={(readyData as any)?.data?.ready ? 'success' : 'warning'}>
              {(readyData as any)?.data?.ready ? 'ready' : 'not-ready'}
            </Badge>
          </div>
        </Card>
      </div>

      {/* Permissions Matrix */}
      <Card className="p-5">
        <h2 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">Permissions Matrix</h2>
        {loadingPerms ? (
          <p className="text-slate-500">Loading...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  <th className="text-left py-2 px-2 font-semibold">Role</th>
                  <th className="text-left py-2 px-2 font-semibold">Permissions</th>
                </tr>
              </thead>
              <tbody>
                {/* Populate from API */}
                {Object.entries((permMatrix as any)?.data || {}).map(([role, perms]: [string, any]) => (
                  <tr key={role} className="border-b border-slate-200 dark:border-slate-700">
                    <td className="py-3 px-2 font-medium capitalize">{role}</td>
                    <td className="py-3 px-2">
                      <div className="flex flex-wrap gap-1">
                        {(Array.isArray(perms) ? perms : []).map((perm) => (
                          <Badge key={perm} variant="default">
                            {perm}
                          </Badge>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Configuration */}
      <Card className="p-5">
        <h2 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">Application Configuration</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="text-sm font-medium text-slate-500">App Name</label>
            <p className="mt-1 font-medium">MyCMC – My Way</p>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-500">Version</label>
            <p className="mt-1 font-medium">1.0.0</p>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-500">Environment</label>
            <p className="mt-1 font-medium">{import.meta.env.MODE || 'development'}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-500">API Base URL</label>
            <p className="mt-1 font-medium text-xs">{import.meta.env.VITE_API_BASE_URL || 'http://localhost:8090/api/v1'}</p>
          </div>
        </div>
      </Card>
    </div>
  )
}
