import { cn } from '@/lib/utils'
import type { IssueUrgency, IssueStatus, IssueCategory } from '@/types'
import { URGENCY_LABELS, STATUS_LABELS, CATEGORIES } from '@/types'

interface BadgeProps {
  children: React.ReactNode
  className?: string
}

export function Badge({ children, className }: BadgeProps) {
  return (
    <span className={cn('inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold', className)}>
      {children}
    </span>
  )
}

export function UrgencyBadge({ urgency }: { urgency: IssueUrgency }) {
  const colors: Record<IssueUrgency, string> = {
    low: 'urgency-low',
    medium: 'urgency-medium',
    high: 'urgency-high',
    critical: 'urgency-critical',
  }
  return <Badge className={colors[urgency]}>{URGENCY_LABELS[urgency]}</Badge>
}

export function StatusBadge({ status }: { status: IssueStatus }) {
  const colors: Record<IssueStatus, string> = {
    reported: 'bg-slate-100 text-slate-700 border-slate-200',
    in_review: 'bg-blue-100 text-blue-700 border-blue-200',
    assigned: 'bg-purple-100 text-purple-700 border-purple-200',
    in_progress: 'bg-amber-100 text-amber-700 border-amber-200',
    resolved: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  }
  return <Badge className={colors[status]}>{STATUS_LABELS[status]}</Badge>
}

export function CategoryBadge({ category }: { category: IssueCategory }) {
  const cat = CATEGORIES.find((c) => c.value === category)
  return (
    <Badge className="bg-civic-100 text-civic-700 border-civic-200">
      {cat?.icon} {cat?.label || category}
    </Badge>
  )
}

export function SlaBadge({ daysOpen }: { daysOpen: number }) {
  if (daysOpen <= 7) return null
  if (daysOpen <= 14) {
    return <Badge className="urgency-medium">{daysOpen}d open</Badge>
  }
  return <Badge className="urgency-critical">Overdue · {daysOpen}d</Badge>
}
