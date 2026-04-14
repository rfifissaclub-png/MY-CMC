import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { DataTable } from '../components/DataTable'
import { EmptyState } from '../components/ui/EmptyState'
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton'
import { academicApi, rbacApi, usersApi } from '../lib/api'
import type { User } from '../types/api'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { getCollectionMeta, getCollectionRows } from '../utils/apiCollection'
import { useI18n } from '../contexts/I18nContext'
import { Button } from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import { Input } from '../components/ui/Input'
import { useToast } from '../contexts/ToastContext'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { useForm } from 'react-hook-form'
import { usePrefetchNextPage } from '../hooks/usePrefetchNextPage'

type UserForm = {
  name: string
  email: string
  phone?: string | null
  password?: string
  status: 'active' | 'inactive'
  roles: string[]
  group_id?: number
  student_matricule?: string
  trainer_employee_code?: string
}

export function UsersPage() {
  const { t } = useI18n()
  const { push } = useToast()
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(20)
  const [sortBy, setSortBy] = useState('name')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<User | null>(null)
  const [confirmDeactivate, setConfirmDeactivate] = useState<User | null>(null)
  const [confirmReactivate, setConfirmReactivate] = useState<User | null>(null)
  const [tempPassword, setTempPassword] = useState<string | null>(null)
  const debouncedSearch = useDebouncedValue(search, 300)
  const { register, handleSubmit, reset, watch, setValue } = useForm<UserForm>({
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      status: 'active',
      roles: [],
      group_id: undefined,
      student_matricule: '',
      trainer_employee_code: '',
    },
  })

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['users', debouncedSearch, status, page, perPage, sortBy, sortDir],
    queryFn: () =>
      usersApi.list({
        search: debouncedSearch,
        status,
        per_page: perPage,
        page,
        sort_by: sortBy,
        sort_dir: sortDir,
      }),
    placeholderData: keepPreviousData,
  })

  const { data: rolesData } = useQuery({
    queryKey: ['roles'],
    queryFn: () => rbacApi.roles(),
  })

  const { data: groupsData } = useQuery({
    queryKey: ['groups'],
    queryFn: () => academicApi.groupes(),
  })

  const createMutation = useMutation({
    mutationFn: (payload: UserForm) =>
      usersApi.create({
        name: payload.name,
        email: payload.email,
        phone: payload.phone || null,
        password: payload.password || 'password',
        status: payload.status,
        roles: payload.roles,
        group_id: payload.group_id != null && Number.isFinite(payload.group_id) ? payload.group_id : undefined,
        student: payload.student_matricule ? { matricule: payload.student_matricule } : undefined,
        trainer: payload.trainer_employee_code ? { employee_code: payload.trainer_employee_code } : undefined,
      }),
    onSuccess: () => {
      push(t('users.created'))
      setModalOpen(false)
      void queryClient.invalidateQueries({ queryKey: ['users'] })
    },
    onError: () => push(t('common.failed'), 'error'),
  })

  const updateMutation = useMutation({
    mutationFn: (payload: UserForm) => {
      if (!editing) throw new Error('missing user')
      return usersApi.update(editing.id, {
        name: payload.name,
        email: payload.email,
        phone: payload.phone || null,
        password: payload.password || undefined,
        status: payload.status,
        roles: payload.roles,
        group_id: payload.group_id != null && Number.isFinite(payload.group_id) ? payload.group_id : undefined,
        student: payload.student_matricule ? { matricule: payload.student_matricule } : undefined,
        trainer: payload.trainer_employee_code ? { employee_code: payload.trainer_employee_code } : undefined,
      })
    },
    onSuccess: () => {
      push(t('users.updated'))
      setModalOpen(false)
      void queryClient.invalidateQueries({ queryKey: ['users'] })
    },
    onError: () => push(t('common.failed'), 'error'),
  })

  const deactivateMutation = useMutation({
    mutationFn: (id: number) => usersApi.deactivate(id),
    onSuccess: () => {
      push(t('users.deactivated'))
      setConfirmDeactivate(null)
      void queryClient.invalidateQueries({ queryKey: ['users'] })
    },
    onError: () => push(t('common.failed'), 'error'),
  })

  const reactivateMutation = useMutation({
    mutationFn: (id: number) => usersApi.reactivate(id),
    onSuccess: () => {
      push(t('users.reactivated'))
      setConfirmReactivate(null)
      void queryClient.invalidateQueries({ queryKey: ['users'] })
    },
    onError: () => push(t('common.failed'), 'error'),
  })

  const resetPasswordMutation = useMutation({
    mutationFn: (id: number) => usersApi.resetPassword(id),
    onSuccess: (res) => {
      setTempPassword(res.data.temporary_password)
      push(t('users.resetOk'))
      void queryClient.invalidateQueries({ queryKey: ['users'] })
    },
    onError: () => push(t('common.failed'), 'error'),
  })

  const rows = useMemo(() => getCollectionRows(data?.data).filter(Boolean), [data])
  const meta = getCollectionMeta(data?.data)

  usePrefetchNextPage({
    page,
    totalPages: meta.totalPages,
    getQuery: (nextPage) => ({
      queryKey: ['users', debouncedSearch, status, nextPage, perPage, sortBy, sortDir],
      queryFn: () =>
        usersApi.list({
          search: debouncedSearch,
          status,
          per_page: perPage,
          page: nextPage,
          sort_by: sortBy,
          sort_dir: sortDir,
        }),
    }),
  })
  const roles = Array.isArray(rolesData?.data) ? rolesData?.data : []
  const groups = getCollectionRows(groupsData?.data)
  const selectedRoles = watch('roles') ?? []

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h2 className="section-title">{t('users.title')}</h2>
        <p className="section-subtitle">{t('users.subtitle')}</p>
      </header>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-sm text-slate-500">{t('users.manageHint')}</div>
        <Button
          size="sm"
          onClick={() => {
            setEditing(null)
            reset({
              name: '',
              email: '',
              phone: '',
              password: '',
              status: 'active',
              roles: [],
              group_id: undefined,
              student_matricule: '',
              trainer_employee_code: '',
            })
            setModalOpen(true)
          }}
        >
          {t('users.create')}
        </Button>
      </div>

      <div className="surface-card grid gap-3 p-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
          placeholder={t('users.search')}
          aria-label={t('users.search')}
          className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary dark:border-slate-700 dark:bg-slate-900/80"
        />
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value)
            setPage(1)
          }}
          aria-label={t('users.status')}
          className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary dark:border-slate-700 dark:bg-slate-900/80"
        >
          <option value="">{t('users.allStatus')}</option>
          <option value="active">{t('users.active')}</option>
          <option value="inactive">{t('users.inactive')}</option>
        </select>
      </div>

      {isLoading ? (
        <LoadingSkeleton lines={5} />
      ) : rows.length === 0 ? (
        <EmptyState title={t('users.emptyTitle')} subtitle={t('users.emptySubtitle')} />
      ) : (
        <div className="space-y-2">
          <DataTable<User>
            rows={rows}
            page={meta.currentPage}
            perPage={perPage}
            totalPages={meta.totalPages}
            totalItems={meta.total}
            storageKey="users-table"
            isFetching={isFetching}
            onPageChange={setPage}
            onPerPageChange={(value) => {
              setPerPage(value)
              setPage(1)
            }}
            sortBy={sortBy}
            sortDir={sortDir}
            onSortChange={(nextBy, nextDir) => {
              setSortBy(nextBy)
              setSortDir(nextDir)
              setPage(1)
            }}
            columns={[
              { key: 'name', header: t('users.name'), sortable: true, sortKey: 'name' },
              { key: 'email', header: t('common.email'), sortable: true, sortKey: 'email' },
              { key: 'status', header: t('users.status'), sortable: true, sortKey: 'status' },
              {
                key: 'roles',
                header: t('users.roles'),
                render: (row) => (
                  <span className="text-xs text-slate-600 dark:text-slate-300">
                    {(row.roles ?? [])
                      .map((r) => (typeof r === 'string' ? r : r.name))
                      .join(', ') || '-'}
                  </span>
                ),
              },
              {
                key: 'actions',
                header: t('common.actions'),
                render: (row) => (
                  <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setEditing(row)
                        reset({
                          name: row.name,
                          email: row.email,
                          phone: row.phone || '',
                          password: '',
                          status: (row.status as 'active' | 'inactive') || 'active',
                          roles: (row.roles ?? []).map((r) => (typeof r === 'string' ? r : r.name)),
                          group_id: undefined,
                          student_matricule: '',
                          trainer_employee_code: '',
                        })
                        setModalOpen(true)
                      }}
                    >
                      {t('common.edit')}
                    </Button>
                    <Button
                      variant="warning"
                      size="sm"
                      onClick={() => resetPasswordMutation.mutate(row.id)}
                    >
                      {t('users.resetPassword')}
                    </Button>
                    {row.status === 'inactive' ? (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => setConfirmReactivate(row)}
                      >
                        {t('users.reactivate')}
                      </Button>
                    ) : (
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => setConfirmDeactivate(row)}
                      >
                        {t('users.deactivate')}
                      </Button>
                    )}
                  </div>
                ),
              },
            ]}
          />
          {isFetching && <p className="text-xs text-slate-500">{t('common.updating')}</p>}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} className="max-w-2xl">
        <form
          className="space-y-4"
          onSubmit={handleSubmit((values) => {
            if (editing) {
              updateMutation.mutate(values)
            } else {
              createMutation.mutate(values)
            }
          })}
        >
          <div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              {editing ? t('users.editTitle') : t('users.createTitle')}
            </h3>
            <p className="text-sm text-slate-500">
              {t('users.formHint')}
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Input label={t('users.name')} {...register('name', { required: true })} />
            <Input label={t('common.email')} type="email" {...register('email', { required: true })} />
            <Input label={t('users.phone')} {...register('phone')} />
            <Input
              label={t('users.password')}
              type="password"
              placeholder={editing ? t('users.passwordOptional') : t('users.passwordRequired')}
              {...register('password')}
            />
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
                {t('users.status')}
              </label>
              <select
                {...register('status')}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-primary dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="active">{t('users.active')}</option>
                <option value="inactive">{t('users.inactive')}</option>
              </select>
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              {t('users.roles')}
            </p>
            <div className="flex flex-wrap gap-2">
              {roles.map((role) => {
                const checked = selectedRoles.includes(role.name)
                return (
                  <label
                    key={role.id}
                    className={`flex items-center gap-2 rounded-full border px-3 py-1 text-xs ${
                      checked
                        ? 'border-primary bg-primary/10 text-primary-dark dark:text-sky-200'
                        : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        const next = checked
                          ? selectedRoles.filter((r) => r !== role.name)
                          : [...selectedRoles, role.name]
                        setValue('roles', next)
                      }}
                    />
                    {role.name}
                  </label>
                )
              })}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
                {t('users.group')}
              </label>
              <select
                {...register('group_id', { valueAsNumber: true })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-primary dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="">{t('users.groupPlaceholder')}</option>
                {groups.map((group: any) => (
                  <option key={group.id} value={group.id}>{group.name ?? group.code ?? `#${group.id}`}</option>
                ))}
              </select>
            </div>
            <Input label={t('users.matricule')} {...register('student_matricule')} />
            <Input label={t('users.employeeCode')} {...register('trainer_employee_code')} />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" loading={createMutation.isPending || updateMutation.isPending}>
              {editing ? t('common.save') : t('common.create')}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!confirmDeactivate}
        title={t('users.deactivateTitle')}
        description={t('users.deactivateConfirm')}
        onCancel={() => setConfirmDeactivate(null)}
        onConfirm={() => confirmDeactivate && deactivateMutation.mutate(confirmDeactivate.id)}
      />

      <ConfirmDialog
        open={!!confirmReactivate}
        title={t('users.reactivateTitle')}
        description={t('users.reactivateConfirm')}
        onCancel={() => setConfirmReactivate(null)}
        onConfirm={() => confirmReactivate && reactivateMutation.mutate(confirmReactivate.id)}
      />

      <Modal open={!!tempPassword} onClose={() => setTempPassword(null)} className="max-w-md">
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{t('users.tempPasswordTitle')}</h3>
          <p className="text-sm text-slate-500">{t('users.tempPasswordHint')}</p>
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-800">
            {tempPassword}
          </div>
          <Button variant="secondary" onClick={() => setTempPassword(null)}>
            {t('common.close')}
          </Button>
        </div>
      </Modal>
    </div>
  )
}
