import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatRelativeTime(date: string): string {
  const now = new Date()
  const then = new Date(date)
  const diffMs = now.getTime() - then.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  return formatDate(date)
}

export function getDaysOpen(createdAt: string): number {
  const created = new Date(createdAt)
  const now = new Date()
  return Math.floor((now.getTime() - created.getTime()) / 86400000)
}

export function getSlaStatus(createdAt: string): 'normal' | 'warning' | 'overdue' {
  const days = getDaysOpen(createdAt)
  if (days > 14) return 'overdue'
  if (days > 7) return 'warning'
  return 'normal'
}

export function haversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371000
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export function getPasswordStrength(password: string): {
  score: number
  label: string
  color: string
} {
  let score = 0
  if (password.length >= 8) score++
  if (password.length >= 12) score++
  if (/[A-Z]/.test(password)) score++
  if (/[0-9]/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++

  if (score <= 1) return { score: 20, label: 'Weak', color: 'bg-red-500' }
  if (score <= 2) return { score: 40, label: 'Fair', color: 'bg-orange-500' }
  if (score <= 3) return { score: 60, label: 'Good', color: 'bg-yellow-500' }
  if (score <= 4) return { score: 80, label: 'Strong', color: 'bg-teal-500' }
  return { score: 100, label: 'Excellent', color: 'bg-emerald-500' }
}

export function getIssueShareUrl(issueId: string): string {
  return `${window.location.origin}/issues/${issueId}`
}

export function buildShareMessage(issue: {
  region: string
  category: string
  urgency: string
  status: string
  id: string
}): string {
  return `🚨 Civic Issue Reported on SmartNagar
📍 Location: ${issue.region}
🏷️ Category: ${issue.category}
⚡ Urgency: ${issue.urgency}
📊 Status: ${issue.status}
🔗 View: ${getIssueShareUrl(issue.id)}`
}

export function copyToClipboard(text: string): Promise<void> {
  return navigator.clipboard.writeText(text)
}
