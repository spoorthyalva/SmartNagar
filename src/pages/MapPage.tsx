import { useState } from 'react'
import { IssuesMap, CategoryFilter } from '@/components/map/IssuesMap'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { getDemoIssues } from '@/lib/mock-data'
import type { IssueCategory, IssueStatus, IssueUrgency } from '@/types'
import { URGENCY_LABELS, STATUS_LABELS } from '@/types'

export default function MapPage() {
  const [category, setCategory] = useState<IssueCategory | 'all'>('all')
  const [status, setStatus] = useState<IssueStatus | 'all'>('all')
  const [urgency, setUrgency] = useState<IssueUrgency | 'all'>('all')
  const issues = getDemoIssues()

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="font-sora text-3xl font-bold text-civic-900">Issue Map</h1>
      <p className="mt-2 text-civic-600">Explore civic issues across the city on an interactive map</p>

      <div className="mt-6 space-y-4">
        <CategoryFilter value={category} onChange={setCategory} />
        <div className="flex flex-wrap gap-3">
          <Select value={status} onValueChange={(v) => setStatus(v as IssueStatus | 'all')}>
            <SelectTrigger className="w-40"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              {Object.entries(STATUS_LABELS).map(([k, v]) => (
                <SelectItem key={k} value={k}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={urgency} onValueChange={(v) => setUrgency(v as IssueUrgency | 'all')}>
            <SelectTrigger className="w-40"><SelectValue placeholder="Urgency" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Urgency</SelectItem>
              {Object.entries(URGENCY_LABELS).map(([k, v]) => (
                <SelectItem key={k} value={k}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="mt-6">
        <IssuesMap
          issues={issues}
          height="calc(100vh - 320px)"
          filters={{ category, status, urgency }}
        />
      </div>
    </div>
  )
}
