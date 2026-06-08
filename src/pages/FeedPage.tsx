import { useState, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { IssueCard } from '@/components/issues/IssueCard'
import { CategoryFilter } from '@/components/map/IssuesMap'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { getDemoIssues } from '@/lib/mock-data'
import type { IssueCategory, IssueStatus, IssueUrgency } from '@/types'
import { URGENCY_LABELS, STATUS_LABELS } from '@/types'

interface FeedPageProps {
  mode: 'nearby' | 'trending' | 'resolved'
}

export default function FeedPage({ mode }: FeedPageProps) {
  const { t } = useTranslation()
  const [category, setCategory] = useState<IssueCategory | 'all'>('all')
  const [urgency, setUrgency] = useState<IssueUrgency | 'all'>('all')
  const [status, setStatus] = useState<IssueStatus | 'all'>('all')

  const titles = {
    nearby: t('nav.nearby'),
    trending: t('nav.trending'),
    resolved: 'Recently Resolved',
  }

  const issues = useMemo(() => {
    let list = getDemoIssues()
    if (mode === 'trending') list = [...list].sort((a, b) => b.upvotes - a.upvotes)
    if (mode === 'resolved') list = list.filter((i) => i.status === 'resolved')
    if (category !== 'all') list = list.filter((i) => i.category === category)
    if (urgency !== 'all') list = list.filter((i) => i.urgency === urgency)
    if (status !== 'all') list = list.filter((i) => i.status === status)
    return list
  }, [mode, category, urgency, status])

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="font-sora text-3xl font-bold text-civic-900">{titles[mode]}</h1>
      <p className="mt-2 text-civic-600">
        {mode === 'nearby' && 'Issues reported in your area'}
        {mode === 'trending' && 'Most upvoted civic issues right now'}
        {mode === 'resolved' && 'Success stories — issues that got fixed'}
      </p>

      <div className="mt-6 space-y-4">
        <CategoryFilter value={category} onChange={setCategory} />
        <div className="flex flex-wrap gap-3">
          <Select value={urgency} onValueChange={(v) => setUrgency(v as IssueUrgency | 'all')}>
            <SelectTrigger className="w-40"><SelectValue placeholder="Urgency" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('common.all')} Urgency</SelectItem>
              {Object.entries(URGENCY_LABELS).map(([k, v]) => (
                <SelectItem key={k} value={k}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={(v) => setStatus(v as IssueStatus | 'all')}>
            <SelectTrigger className="w-40"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('common.all')} Status</SelectItem>
              {Object.entries(STATUS_LABELS).map(([k, v]) => (
                <SelectItem key={k} value={k}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {issues.length === 0 ? (
          <p className="col-span-full text-center text-civic-500 py-12">No issues found matching your filters.</p>
        ) : (
          issues.map((issue, i) => <IssueCard key={issue.id} issue={issue} index={i} />)
        )}
      </div>
    </div>
  )
}
