import type {
  User,
  Issue,
  TimelineEvent,
  Comment,
  Notification,
  AnalyticsData,
  IssueCategory,
  IssueStatus,
  IssueUrgency,
  BadgeType,
} from '@/types'
import { haversineDistance, getDaysOpen } from '@/lib/utils'

const now = new Date()
const daysAgo = (d: number) => new Date(now.getTime() - d * 86400000).toISOString()

export const DEMO_USERS: User[] = [
  {
    id: 'user-citizen-1',
    username: 'Priya Sharma',
    email: 'citizen@smartnagar.demo',
    role: 'citizen',
    region: 'Andheri West',
    points: 340,
    badges: ['city_hero', 'top_reporter'],
    created_at: daysAgo(90),
  },
  {
    id: 'user-gov-1',
    username: 'Municipal Admin',
    email: 'admin@smartnagar.demo',
    role: 'government',
    region: 'Mumbai Central',
    points: 0,
    badges: [],
    created_at: daysAgo(180),
  },
  {
    id: 'user-citizen-2',
    username: 'Rahul Patel',
    email: 'rahul@demo.com',
    role: 'citizen',
    region: 'Bandra East',
    points: 520,
    badges: ['city_hero', 'problem_solver'],
    created_at: daysAgo(60),
  },
  {
    id: 'user-citizen-3',
    username: 'Ananya Desai',
    email: 'ananya@demo.com',
    role: 'citizen',
    region: 'Powai',
    points: 280,
    badges: ['top_reporter'],
    created_at: daysAgo(45),
  },
]

export const DEMO_ISSUES: Issue[] = [
  {
    id: 'issue-1',
    title: 'Large pothole on Link Road causing traffic',
    description: 'Deep pothole near the metro station entrance. Multiple vehicles damaged. Needs urgent repair before monsoon.',
    media_url: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=800',
    media_type: 'image',
    category: 'roads',
    location: { lat: 19.1364, lng: 72.8296 },
    region: 'Kasaragod',
    status: 'in_progress',
    urgency: 'high',
    user_id: 'user-citizen-1',
    upvotes: 47,
    created_at: daysAgo(12),
    updated_at: daysAgo(2),
    user: { username: 'Priya Sharma' },
  },
  {
    id: 'issue-2',
    title: 'Water pipeline burst flooding street',
    description: 'Main water pipeline burst on Carter Road. Wastewater flowing for 3 days. Residents facing water shortage.',
    media_url: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=800',
    media_type: 'image',
    category: 'water',
    location: { lat: 19.0596, lng: 72.8295 },
    region: 'Shiriya',
    status: 'assigned',
    urgency: 'critical',
    user_id: 'user-citizen-2',
    upvotes: 89,
    created_at: daysAgo(5),
    updated_at: daysAgo(1),
    user: { username: 'Rahul Patel' },
  },
  {
    id: 'issue-3',
    title: 'Broken streetlight near school zone',
    description: 'Streetlight pole damaged after storm. Dark area poses safety risk for students walking home.',
    media_url: 'https://images.unsplash.com/photo-1513828583688-c52646db42da?w=800',
    media_type: 'image',
    category: 'electricity',
    location: { lat: 19.1176, lng: 72.9060 },
    region: 'Uppala',
    status: 'reported',
    urgency: 'medium',
    user_id: 'user-citizen-3',
    upvotes: 23,
    created_at: daysAgo(3),
    updated_at: daysAgo(3),
    user: { username: 'Ananya Desai' },
  },
  {
    id: 'issue-4',
    title: 'Garbage dump accumulating near park',
    description: 'Illegal dumping site growing near Hiranandani Gardens park. Health hazard and foul smell affecting residents.',
    media_url: 'https://images.unsplash.com/photo-1530587192118-0bdbb41a0d0b?w=800',
    media_type: 'image',
    after_image_url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800',
    category: 'sanitation',
    location: { lat: 19.1197, lng: 72.9052 },
    region: 'Kumbla',
    status: 'resolved',
    urgency: 'high',
    user_id: 'user-citizen-1',
    upvotes: 56,
    created_at: daysAgo(20),
    updated_at: daysAgo(4),
    user: { username: 'Priya Sharma' },
  },
  {
    id: 'issue-5',
    title: 'Fallen tree blocking pedestrian walkway',
    description: 'Large tree branch fell during last night storm. Completely blocking the footpath on SV Road.',
    media_url: 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=800',
    media_type: 'image',
    category: 'environment',
    location: { lat: 19.0760, lng: 72.8777 },
    region: 'Perla',
    status: 'in_review',
    urgency: 'medium',
    user_id: 'user-citizen-2',
    upvotes: 15,
    created_at: daysAgo(1),
    updated_at: daysAgo(1),
    user: { username: 'Rahul Patel' },
  },
  {
    id: 'issue-6',
    title: 'Open manhole cover on busy intersection',
    description: 'Manhole cover missing at the junction. Extremely dangerous for pedestrians and two-wheelers.',
    media_url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800',
    media_type: 'image',
    category: 'public_safety',
    location: { lat: 19.0896, lng: 72.8656 },
    region: 'Mangalpady',
    status: 'reported',
    urgency: 'critical',
    user_id: 'user-citizen-3',
    upvotes: 102,
    created_at: daysAgo(16),
    updated_at: daysAgo(16),
    user: { username: 'Ananya Desai' },
  },
  {
    id: 'issue-7',
    title: 'Damaged footpath tiles near bus stop',
    description: 'Multiple footpath tiles broken creating uneven surface. Elderly residents at risk of tripping.',
    media_url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800',
    media_type: 'image',
    category: 'roads',
    location: { lat: 19.0330, lng: 73.0297 },
    region: 'Manjeshwar',
    status: 'resolved',
    urgency: 'low',
    user_id: 'user-citizen-1',
    upvotes: 8,
    created_at: daysAgo(30),
    updated_at: daysAgo(8),
    user: { username: 'Priya Sharma' },
  },
  {
    id: 'issue-8',
    title: 'Overflowing drainage during rains',
    description: 'Drainage system clogged causing waterlogging every time it rains. Traffic jams for hours.',
    media_url: 'https://images.unsplash.com/photo-1421946257110-b9ad4e331e81?w=800',
    media_type: 'image',
    category: 'water',
    location: { lat: 19.2183, lng: 72.9781 },
    region: 'Perla',
    status: 'assigned',
    urgency: 'high',
    user_id: 'user-citizen-2',
    upvotes: 34,
    created_at: daysAgo(8),
    updated_at: daysAgo(3),
    user: { username: 'Rahul Patel' },
  },
]

export const DEMO_TIMELINE: Record<string, TimelineEvent[]> = {
  'issue-1': [
    { id: 'tl-1', issue_id: 'issue-1', status: 'reported', note: 'Issue reported by citizen', created_at: daysAgo(12) },
    { id: 'tl-2', issue_id: 'issue-1', status: 'in_review', note: 'Verified by municipal team', created_at: daysAgo(10) },
    { id: 'tl-3', issue_id: 'issue-1', status: 'assigned', note: 'Assigned to Roads Dept.', created_at: daysAgo(8) },
    { id: 'tl-4', issue_id: 'issue-1', status: 'in_progress', note: 'Repair crew dispatched', created_at: daysAgo(2) },
  ],
  'issue-4': [
    { id: 'tl-5', issue_id: 'issue-4', status: 'reported', note: 'Issue reported by citizen', created_at: daysAgo(20) },
    { id: 'tl-6', issue_id: 'issue-4', status: 'in_review', note: 'Sanitation team notified', created_at: daysAgo(18) },
    { id: 'tl-7', issue_id: 'issue-4', status: 'assigned', note: 'Cleanup crew assigned', created_at: daysAgo(15) },
    { id: 'tl-8', issue_id: 'issue-4', status: 'in_progress', note: 'Cleanup in progress', created_at: daysAgo(10) },
    { id: 'tl-9', issue_id: 'issue-4', status: 'resolved', note: 'Area cleaned and monitored', created_at: daysAgo(4) },
  ],
}

export const DEMO_COMMENTS: Comment[] = [
  { id: 'c-1', issue_id: 'issue-1', user_id: 'user-citizen-2', content: 'This pothole damaged my car yesterday. Please fix ASAP!', created_at: daysAgo(11), user: { username: 'Rahul Patel' } },
  { id: 'c-2', issue_id: 'issue-1', user_id: 'user-citizen-3', content: 'Same issue reported last month too. Needs permanent fix.', created_at: daysAgo(10), user: { username: 'Ananya Desai' } },
  { id: 'c-3', issue_id: 'issue-2', user_id: 'user-citizen-1', content: 'No water supply in our building for 2 days now.', created_at: daysAgo(4), user: { username: 'Priya Sharma' } },
]

export const DEMO_NOTIFICATIONS: Notification[] = [
  { id: 'n-1', user_id: 'user-citizen-1', message: 'Your issue "Large pothole on Link Road" is now In Progress', type: 'status_change', read: false, issue_id: 'issue-1', created_at: daysAgo(2) },
  { id: 'n-2', user_id: 'user-citizen-1', message: 'Your issue reached 25 upvotes! 🎉', type: 'upvote_milestone', read: false, issue_id: 'issue-1', created_at: daysAgo(5) },
  { id: 'n-3', user_id: 'user-citizen-1', message: 'Tip: Report issues with clear photos for faster resolution', type: 'civibot_tip', read: true, created_at: daysAgo(7) },
  { id: 'n-4', user_id: 'user-citizen-1', message: 'Badge unlocked: City Hero 🏆', type: 'badge_unlocked', read: true, created_at: daysAgo(30) },
]

export const DEMO_ANALYTICS: AnalyticsData = {
  totalIssues: 1247,
  resolvedThisMonth: 89,
  avgResolutionDays: 6.4,
  issuesByRegion: [
    { region: 'Kumbla', count: 234 },
    { region: 'Shiriya', count: 189 },
    { region: 'Uppala', count: 156 },
    { region: 'Perla', count: 143 },
    { region: 'Badiadka', count: 128 },
    { region: 'kasaragod', count: 97 },
  ],
  issuesByCategory: [
    { category: 'roads', count: 312 },
    { category: 'water', count: 245 },
    { category: 'sanitation', count: 198 },
    { category: 'electricity', count: 167 },
    { category: 'public_safety', count: 134 },
    { category: 'environment', count: 112 },
    { category: 'other', count: 79 },
  ],
  resolutionRateOverTime: [
    { month: 'Jan', rate: 62 },
    { month: 'Feb', rate: 65 },
    { month: 'Mar', rate: 68 },
    { month: 'Apr', rate: 71 },
    { month: 'May', rate: 74 },
    { month: 'Jun', rate: 78 },
  ],
}

export const CIVIBOT_TIPS = [
  'Include clear photos when reporting — it helps officials assess urgency faster!',
  'Check nearby issues before reporting to avoid duplicates.',
  'Upvote issues that affect your community to prioritize them.',
  'Share resolved success stories to inspire civic participation!',
  'Tag the exact location on the map for accurate routing to departments.',
  'Follow up on your reports — engaged citizens drive faster resolutions.',
]

export const DEMO_CREDENTIALS = {
  citizen: { email: 'citizen@smartnagar.demo', password: 'demo123' },
  government: { email: 'admin@smartnagar.demo', password: 'demo123' },
}

// Persistent Store for Demo Mode mutations
let demoUsersStore = [...DEMO_USERS]
let issuesStore = [...DEMO_ISSUES]
let commentsStore = [...DEMO_COMMENTS]
let notificationsStore = [...DEMO_NOTIFICATIONS]
let currentDemoUser: User | null = null

// Load from LocalStorage if present
if (typeof window !== 'undefined') {
  try {
    const storedUsers = localStorage.getItem('smartnagar_demo_users')
    if (storedUsers) demoUsersStore = JSON.parse(storedUsers)

    const storedIssues = localStorage.getItem('smartnagar_demo_issues')
    if (storedIssues) issuesStore = JSON.parse(storedIssues)

    const storedComments = localStorage.getItem('smartnagar_demo_comments')
    if (storedComments) commentsStore = JSON.parse(storedComments)

    const storedNotifications = localStorage.getItem('smartnagar_demo_notifications')
    if (storedNotifications) notificationsStore = JSON.parse(storedNotifications)
  } catch (e) {
    console.error('Failed to load demo stores:', e)
  }
}

function saveDemoStore(key: string, data: unknown) {
  if (typeof window !== 'undefined') {
    localStorage.setItem(key, JSON.stringify(data))
  }
}

export function getDemoIssues(): Issue[] {
  return [...issuesStore]
}

export function getDemoIssue(id: string): Issue | undefined {
  return issuesStore.find((i) => i.id === id)
}

export function addDemoIssue(issue: Issue): void {
  issuesStore = [issue, ...issuesStore]
  saveDemoStore('smartnagar_demo_issues', issuesStore)
}

export function updateDemoIssue(id: string, updates: Partial<Issue>): void {
  issuesStore = issuesStore.map((i) => (i.id === id ? { ...i, ...updates, updated_at: new Date().toISOString() } : i))
  saveDemoStore('smartnagar_demo_issues', issuesStore)
}

export function getDemoComments(issueId: string): Comment[] {
  return commentsStore.filter((c) => c.issue_id === issueId)
}

export function addDemoComment(comment: Comment): void {
  commentsStore = [...commentsStore, comment]
  saveDemoStore('smartnagar_demo_comments', commentsStore)
}

export function getDemoNotifications(userId: string): Notification[] {
  return notificationsStore.filter((n) => n.user_id === userId)
}

export function markDemoNotificationRead(id: string): void {
  notificationsStore = notificationsStore.map((n) => (n.id === id ? { ...n, read: true } : n))
  saveDemoStore('smartnagar_demo_notifications', notificationsStore)
}

export function getDemoTimeline(issueId: string): TimelineEvent[] {
  return DEMO_TIMELINE[issueId] || [
    { id: 'tl-default', issue_id: issueId, status: 'reported' as IssueStatus, note: 'Issue reported', created_at: new Date().toISOString() },
  ]
}

export function getDemoLeaderboard(): User[] {
  return [...demoUsersStore]
    .filter((u) => u.role === 'citizen')
    .sort((a, b) => b.points - a.points)
}

export function setDemoUser(user: User | null): void {
  currentDemoUser = user
}

export function getDemoUser(): User | null {
  return currentDemoUser
}

export function demoLogin(email: string, password: string): User | null {
  if (password !== 'demo123') return null
  const user = demoUsersStore.find((u) => u.email === email)
  if (user) {
    currentDemoUser = user
    return user
  }
  return null
}

export function findDemoUserById(id: string): User | undefined {
  return demoUsersStore.find((u) => u.id === id)
}

export function checkDemoUserExists(email: string): boolean {
  return demoUsersStore.some((u) => u.email === email)
}

export function addDemoUser(user: User): void {
  demoUsersStore.push(user)
  saveDemoStore('smartnagar_demo_users', demoUsersStore)
}

export function findNearbyDemoIssues(lat: number, lng: number, category: IssueCategory, radiusM = 500): Issue[] {
  return issuesStore.filter(
    (i) =>
      i.category === category &&
      i.status !== 'resolved' &&
      haversineDistance(lat, lng, i.location.lat, i.location.lng) <= radiusM
  )
}

export function upvoteDemoIssue(issueId: string): number {
  const issue = issuesStore.find((i) => i.id === issueId)
  if (issue) {
    issue.upvotes++
    saveDemoStore('smartnagar_demo_issues', issuesStore)
    return issue.upvotes
  }
  return 0
}

type NotificationCallback = (notification: Notification) => void
const notificationSubscribers = new Set<NotificationCallback>()

export function subscribeToDemoNotifications(cb: NotificationCallback): () => void {
  notificationSubscribers.add(cb)
  return () => {
    notificationSubscribers.delete(cb)
  }
}

export function addDemoNotification(notification: Notification): void {
  notificationsStore = [notification, ...notificationsStore]
  saveDemoStore('smartnagar_demo_notifications', notificationsStore)
  notificationSubscribers.forEach((cb) => cb(notification))
}

export function awardDemoBadge(userId: string, badge: BadgeType): void {
  const user = demoUsersStore.find((u) => u.id === userId)
  if (user && !user.badges.includes(badge)) {
    user.badges.push(badge)
    saveDemoStore('smartnagar_demo_users', demoUsersStore)
    addDemoNotification({
      id: `n-${Date.now()}`,
      user_id: userId,
      message: `Badge unlocked: ${badge.replace('_', ' ')} 🏆`,
      type: 'badge_unlocked',
      read: false,
      created_at: new Date().toISOString(),
    })
  }
}

export function addDemoPoints(userId: string, points: number): void {
  const user = demoUsersStore.find((u) => u.id === userId)
  if (user) {
    user.points += points
    saveDemoStore('smartnagar_demo_users', demoUsersStore)
  }
}

export function getOverdueDemoIssues(): Issue[] {
  return issuesStore.filter((i) => i.status !== 'resolved' && getDaysOpen(i.created_at) > 14)
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function mockAIModeration(_file: File): Promise<import('@/types').AIModerationResult> {
  const categories: IssueCategory[] = ['roads', 'water', 'sanitation', 'electricity', 'public_safety', 'environment']
  const urgencies: IssueUrgency[] = ['low', 'medium', 'high', 'critical']
  const cat = categories[Math.floor(Math.random() * categories.length)]
  const urg = urgencies[Math.floor(Math.random() * urgencies.length)]

  return Promise.resolve({
    isCivicRelevant: true,
    suggestedCategory: cat,
    suggestedCaption: `Civic issue detected: ${cat.replace('_', ' ')} infrastructure problem requiring attention.`,
    confidence: 0.75 + Math.random() * 0.2,
    urgency: urg,
    urgencyReason: urg === 'critical' ? 'Immediate safety hazard detected' : urg === 'high' ? 'Significant infrastructure damage visible' : 'Standard civic maintenance issue',
  })
}

export function deleteDemoIssue(id: string): void {
  issuesStore = issuesStore.filter((i) => i.id !== id)
  saveDemoStore('smartnagar_demo_issues', issuesStore)
}

export function deleteDemoAccount(userId: string): void {
  demoUsersStore = demoUsersStore.filter((u) => u.id !== userId)
  saveDemoStore('smartnagar_demo_users', demoUsersStore)
  
  issuesStore = issuesStore.filter((i) => i.user_id !== userId)
  saveDemoStore('smartnagar_demo_issues', issuesStore)
  
  commentsStore = commentsStore.filter((c) => c.user_id !== userId)
  saveDemoStore('smartnagar_demo_comments', commentsStore)
  
  notificationsStore = notificationsStore.filter((n) => n.user_id !== userId)
  saveDemoStore('smartnagar_demo_notifications', notificationsStore)
}
