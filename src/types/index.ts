export type UserRole = 'citizen' | 'government' | 'admin'

export type IssueStatus = 'reported' | 'in_review' | 'assigned' | 'in_progress' | 'resolved'

export type IssueUrgency = 'low' | 'medium' | 'high' | 'critical'

export type IssueCategory =
  | 'roads'
  | 'water'
  | 'sanitation'
  | 'electricity'
  | 'public_safety'
  | 'environment'
  | 'other'

export type BadgeType = 'city_hero' | 'top_reporter' | 'problem_solver'

export type NotificationType =
  | 'comment'
  | 'upvote_milestone'
  | 'status_change'
  | 'badge_unlocked'
  | 'civibot_tip'

export interface User {
  id: string
  username: string
  email: string
  role: UserRole
  region: string
  points: number
  badges: BadgeType[]
  avatar_url?: string
  created_at: string
}

export interface Issue {
  id: string
  title: string
  description: string
  media_url?: string
  media_type?: 'image' | 'video'
  after_image_url?: string
  category: IssueCategory
  location: { lat: number; lng: number }
  region: string
  status: IssueStatus
  urgency: IssueUrgency
  sla_due_date?: string
  user_id: string
  upvotes: number
  created_at: string
  updated_at: string
  user?: Pick<User, 'username' | 'avatar_url'>
}

export interface TimelineEvent {
  id: string
  issue_id: string
  status: IssueStatus
  note: string
  created_at: string
  created_by?: string
}

export interface Comment {
  id: string
  issue_id: string
  user_id: string
  content: string
  created_at: string
  user?: Pick<User, 'username' | 'avatar_url'>
}

export interface Notification {
  id: string
  user_id: string
  message: string
  type: NotificationType
  read: boolean
  issue_id?: string
  created_at: string
}

export interface Badge {
  id: string
  user_id: string
  badge_type: BadgeType
  awarded_at: string
}

export interface AIModerationResult {
  isCivicRelevant: boolean
  suggestedCategory: IssueCategory
  suggestedCaption: string
  confidence: number
  urgency: IssueUrgency
  urgencyReason: string
}

export interface IssueDraft {
  title: string
  description: string
  category: IssueCategory | ''
  urgency: IssueUrgency
  location: { lat: number; lng: number } | null
  region: string
  mediaPreview?: string
  savedAt: string
}

export interface AnalyticsData {
  totalIssues: number
  resolvedThisMonth: number
  avgResolutionDays: number
  issuesByRegion: { region: string; count: number }[]
  issuesByCategory: { category: string; count: number }[]
  resolutionRateOverTime: { month: string; rate: number }[]
}

export const CATEGORIES: { value: IssueCategory; label: string; icon: string }[] = [
  { value: 'roads', label: 'Roads & Infrastructure', icon: '🛣️' },
  { value: 'water', label: 'Water Supply', icon: '💧' },
  { value: 'sanitation', label: 'Sanitation', icon: '🗑️' },
  { value: 'electricity', label: 'Electricity', icon: '⚡' },
  { value: 'public_safety', label: 'Public Safety', icon: '🛡️' },
  { value: 'environment', label: 'Environment', icon: '🌿' },
  { value: 'other', label: 'Other', icon: '📋' },
]

export const REGIONS = [
   'Kasaragod - Vidyanagar',
  'Kasaragod - Chengala',
  'Kasaragod - Mogral',
  'Kasaragod - Kumbla',
  'Kasaragod - Badiadka',
  'Kasaragod - Uppala',
  'Kasaragod - Perla',
  'Kasaragod - Manjeshwar',
  'Kasaragod - Bandiyodu',
  'Kasaragod - Shiriya',
  'Kasaragod - Mangalpady',

  'Kanhangad - Nileshwar',
  'Kanhangad - Bekal',
  'Kanhangad - Hosdurg',
  'Kanhangad - Ajanur',
  'Kanhangad - Pallikkara',
  'Kanhangad - Uduma',

  'Cheruvathur - Pilicode',
  'Cheruvathur - Padne',
  'Cheruvathur - Trikaripur',

  'Badiadka - Mulleria',
  'Badiadka - Perdala',

  'Manjeshwar - Paivalike',
  'Manjeshwar - Vorkady',

  'Nileshwar - Cheruvathur',
  'Nileshwar - Kayyur',
]

export const STATUS_LABELS: Record<IssueStatus, string> = {
  reported: 'Reported',
  in_review: 'In Review',
  assigned: 'Assigned',
  in_progress: 'In Progress',
  resolved: 'Resolved',
}

export const URGENCY_LABELS: Record<IssueUrgency, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  critical: 'Critical',
}

export const BADGE_LABELS: Record<BadgeType, { name: string; description: string; icon: string }> = {
  city_hero: { name: 'City Hero', description: 'Reported 10+ civic issues', icon: '🏆' },
  top_reporter: { name: 'Top Reporter', description: 'Most active reporter this month', icon: '⭐' },
  problem_solver: { name: 'Problem Solver', description: '5+ issues you reported were resolved', icon: '✅' },
}

export const UPVOTE_MILESTONES = [1, 5, 10, 25, 50, 100]
