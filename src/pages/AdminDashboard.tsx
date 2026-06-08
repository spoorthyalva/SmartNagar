import { useState, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { AlertTriangle, Filter, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { UrgencyBadge, StatusBadge, CategoryBadge, SlaBadge } from '@/components/ui/badge'
import { IssuesMap } from '@/components/map/IssuesMap'
import { CiviBot } from '@/components/civibot/CiviBot'
import { useAuth } from '@/contexts/AuthContext'
import {
  getDemoIssues, updateDemoIssue, getOverdueDemoIssues, addDemoNotification,
} from '@/lib/mock-data'
import { getDaysOpen, formatRelativeTime } from '@/lib/utils'
import { CATEGORIES, REGIONS, STATUS_LABELS, URGENCY_LABELS, type IssueStatus, type IssueCategory, type IssueUrgency } from '@/types'

function generateNotificationId() {
  return `n-${Date.now()}`
}

export default function AdminDashboard() {
  const { t } = useTranslation()
  const { user, isGovernment } = useAuth()
  const [issues, setIssues] = useState(getDemoIssues())
  const [regionFilter, setRegionFilter] = useState<string>('all')
  const [categoryFilter, setCategoryFilter] = useState<IssueCategory | 'all'>('all')
  const [statusFilter, setStatusFilter] = useState<IssueStatus | 'all'>('all')
  const [urgencyFilter, setUrgencyFilter] = useState<IssueUrgency | 'all'>('all')
  const [showOverdueOnly, setShowOverdueOnly] = useState(false)
  const [view, setView] = useState<'list' | 'map'>('list')

  const overdueCount = getOverdueDemoIssues().length

  const filtered = useMemo(() => {
    let list = [...issues].filter((i) => i.status !== 'resolved' || statusFilter === 'all' || statusFilter === 'resolved')
    if (showOverdueOnly) list = list.filter((i) => getDaysOpen(i.created_at) > 14 && i.status !== 'resolved')
    if (regionFilter !== 'all') list = list.filter((i) => i.region === regionFilter)
    if (categoryFilter !== 'all') list = list.filter((i) => i.category === categoryFilter)
    if (statusFilter !== 'all') list = list.filter((i) => i.status === statusFilter)
    if (urgencyFilter !== 'all') list = list.filter((i) => i.urgency === urgencyFilter)

    const urgencyOrder = { critical: 0, high: 1, medium: 2, low: 3 }
    return list.sort((a, b) => urgencyOrder[a.urgency] - urgencyOrder[b.urgency])
  }, [issues, regionFilter, categoryFilter, statusFilter, urgencyFilter, showOverdueOnly])

  function updateStatus(id: string, status: IssueStatus, afterImage?: string) {
    const updates: Record<string, unknown> = { status }
    if (afterImage) updates.after_image_url = afterImage
    updateDemoIssue(id, updates)
    setIssues(getDemoIssues())

    const issue = issues.find((i) => i.id === id)
    if (issue) {
      addDemoNotification({
        id: generateNotificationId(),
        user_id: issue.user_id,
        message: `Your issue "${issue.title}" status updated to ${STATUS_LABELS[status]}`,
        type: 'status_change',
        read: false,
        issue_id: id,
        created_at: new Date().toISOString(),
      })
    }
  }

  function handleAfterImageUpload(id: string, e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    updateStatus(id, 'resolved', url)
  }

  if (!user || !isGovernment) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <CiviBot message="Government access required. Sign in with admin credentials." />
        <Link to="/login" className="mt-6 inline-block"><Button>Sign In</Button></Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-sora text-3xl font-bold text-civic-900">{t('admin.title')}</h1>
          <p className="mt-1 text-civic-600">Manage and resolve civic issues</p>
        </div>
        <div className="flex gap-2">
          <Button variant={view === 'list' ? 'default' : 'secondary'} size="sm" onClick={() => setView('list')}>List</Button>
          <Button variant={view === 'map' ? 'default' : 'secondary'} size="sm" onClick={() => setView('map')}>Heatmap</Button>
        </div>
      </div>

      {/* SLA Summary */}
      {overdueCount > 0 && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mt-6">
          <Card className="border-red-200 bg-red-50/50">
            <CardContent className="flex items-center gap-3 py-4">
              <AlertTriangle className="h-6 w-6 text-red-600" />
              <div>
                <p className="font-semibold text-red-800">
                  {overdueCount} {t('admin.overdueToday')}
                </p>
                <p className="text-sm text-red-600">Issues open for more than 14 days require immediate attention</p>
              </div>
              <Button
                variant={showOverdueOnly ? 'destructive' : 'outline'}
                size="sm"
                className="ml-auto"
                onClick={() => setShowOverdueOnly(!showOverdueOnly)}
              >
                {t('admin.overdue')}
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Filters */}
      <div className="mt-6 flex flex-wrap gap-3">
        <Filter className="h-5 w-5 text-civic-500 self-center" />
        <Select value={regionFilter} onValueChange={setRegionFilter}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Region" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Regions</SelectItem>
            {REGIONS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={categoryFilter} onValueChange={(v) => setCategoryFilter(v as IssueCategory | 'all')}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Category" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {CATEGORIES.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as IssueStatus | 'all')}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            {Object.entries(STATUS_LABELS).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={urgencyFilter} onValueChange={(v) => setUrgencyFilter(v as IssueUrgency | 'all')}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Urgency" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Urgency</SelectItem>
            {Object.entries(URGENCY_LABELS).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {view === 'map' ? (
        <div className="mt-6">
          <IssuesMap issues={filtered} height="600px" />
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {filtered.map((issue, i) => (
            <motion.div key={issue.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
              <Card>
                <CardContent className="py-4">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                    {issue.media_url && (
                      <img src={issue.media_url} alt="" className="h-20 w-20 rounded-xl object-cover flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <CategoryBadge category={issue.category} />
                        <UrgencyBadge urgency={issue.urgency} />
                        <StatusBadge status={issue.status} />
                        <SlaBadge daysOpen={getDaysOpen(issue.created_at)} />
                      </div>
                      <Link to={`/issues/${issue.id}`} className="font-sora font-semibold text-civic-900 hover:text-teal-700">
                        {issue.title}
                      </Link>
                      <p className="text-xs text-civic-500 mt-1">
                        {issue.region} · {formatRelativeTime(issue.created_at)} · {getDaysOpen(issue.created_at)}d open
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {issue.status !== 'in_progress' && issue.status !== 'resolved' && (
                        <Button size="sm" variant="outline" onClick={() => updateStatus(issue.id, 'in_progress')}>
                          {t('admin.markProgress')}
                        </Button>
                      )}
                      {issue.status !== 'assigned' && issue.status !== 'resolved' && (
                        <Button size="sm" variant="outline" onClick={() => updateStatus(issue.id, 'assigned')}>
                          {t('admin.markAssigned')}
                        </Button>
                      )}
                      {issue.status !== 'resolved' && (
                        <>
                          <label>
                            <Button size="sm" variant="success" className="gap-1 cursor-pointer" asChild>
                              <span>
                                <Upload className="h-3 w-3" /> {t('admin.markResolved')}
                              </span>
                            </Button>
                            <input type="file" accept="image/*" className="hidden" onChange={(e) => handleAfterImageUpload(issue.id, e)} />
                          </label>
                        </>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
          {filtered.length === 0 && (
            <p className="text-center text-civic-500 py-12">No issues match your filters.</p>
          )}
        </div>
      )}
    </div>
  )
}
