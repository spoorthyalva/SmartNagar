import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { ArrowUp, Send, MapPin, Clock, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { UrgencyBadge, StatusBadge, CategoryBadge } from '@/components/ui/badge'
import { MiniIssueMap } from '@/components/map/IssuesMap'
import { ResolutionTimeline, BeforeAfterSlider } from '@/components/issues/Timeline'
import { ShareButtons } from '@/components/issues/ShareButtons'
import { CiviBot } from '@/components/civibot/CiviBot'
import { useAuth } from '@/contexts/AuthContext'
import { useNotifications } from '@/contexts/NotificationContext'
import {
  getDemoIssue, getDemoComments, getDemoTimeline, addDemoComment,
  upvoteDemoIssue, addDemoNotification, deleteDemoIssue,
} from '@/lib/mock-data'
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase'
import { formatRelativeTime } from '@/lib/utils'
import type { Comment } from '@/types'

export default function IssueDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { t } = useTranslation()
  const { user } = useAuth()
  const { showToast } = useNotifications()
  const navigate = useNavigate()
  const [issue, setIssue] = useState(getDemoIssue(id || ''))
  const [comments, setComments] = useState<Comment[]>([])
  const [newComment, setNewComment] = useState('')
  const [upvoted, setUpvoted] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    let active = true
    if (id) {
      Promise.resolve().then(() => {
        if (!active) return
        setIssue(getDemoIssue(id))
        setComments(getDemoComments(id))
      })
    }
    return () => {
      active = false
    }
  }, [id])

  if (!issue) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <CiviBot message="Issue not found. It may have been removed or the link is incorrect." />
        <Link to="/nearby" className="mt-6 inline-block"><Button variant="secondary">Browse Issues</Button></Link>
      </div>
    )
  }

  function handleUpvote() {
    if (!issue || upvoted) return
    const count = upvoteDemoIssue(issue.id)
    setIssue({ ...issue, upvotes: count })
    setUpvoted(true)
    showToast('Upvoted! Thanks for supporting this issue 👍', 'upvote_milestone')
  }

  async function handleDelete() {
    if (!issue) return
    if (!window.confirm('Are you sure you want to delete this issue?')) return

    setDeleting(true)
    try {
      if (isSupabaseConfigured) {
        const supabase = getSupabase()!
        const { error } = await supabase
          .from('issues')
          .delete()
          .eq('id', issue.id)
        if (error) {
          showToast('Failed to delete issue: ' + error.message)
          setDeleting(false)
          return
        }
      } else {
        deleteDemoIssue(issue.id)
      }
      showToast('Issue deleted successfully!')
      navigate('/nearby')
    } catch {
      showToast('An error occurred while deleting.')
    } finally {
      setDeleting(false)
    }
  }

  function handleComment(e: React.FormEvent) {
    e.preventDefault()
    if (!issue || !user || !newComment.trim()) return
    const comment: Comment = {
      id: `c-${Date.now()}`,
      issue_id: issue.id,
      user_id: user.id,
      content: newComment,
      created_at: new Date().toISOString(),
      user: { username: user.username },
    }
    addDemoComment(comment)
    setComments([...comments, comment])
    setNewComment('')

    if (issue.user_id !== user.id) {
      addDemoNotification({
        id: `n-${Date.now()}`,
        user_id: issue.user_id,
        message: `${user.username} commented on your issue "${issue.title}"`,
        type: 'comment',
        read: false,
        issue_id: issue.id,
        created_at: new Date().toISOString(),
      })
    }
  }

  const timeline = getDemoTimeline(issue.id)

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {/* Header */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <CategoryBadge category={issue.category} />
          <UrgencyBadge urgency={issue.urgency} />
          <StatusBadge status={issue.status} />
        </div>
        <h1 className="font-sora text-3xl font-bold text-civic-900">{issue.title}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-civic-500">
          <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {issue.region}</span>
          <span className="flex items-center gap-1"><Clock className="h-4 w-4" /> {formatRelativeTime(issue.created_at)}</span>
          {issue.user && <span>by {issue.user.username}</span>}
        </div>

        {/* Media */}
        {issue.media_url && (
          <div className="mt-6 overflow-hidden rounded-2xl">
            {issue.status === 'resolved' && issue.after_image_url ? (
              <div>
                <h3 className="font-sora font-semibold mb-3">{t('issue.beforeAfter')}</h3>
                <BeforeAfterSlider beforeImage={issue.media_url} afterImage={issue.after_image_url} />
              </div>
            ) : (
              <img src={issue.media_url} alt={issue.title} className="w-full max-h-[500px] object-cover rounded-2xl" />
            )}
          </div>
        )}

        <p className="mt-6 text-civic-700 leading-relaxed">{issue.description}</p>

        {/* Actions */}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button variant={upvoted ? 'secondary' : 'default'} onClick={handleUpvote} className="gap-2">
            <ArrowUp className="h-4 w-4" /> {issue.upvotes} {t('issue.upvote')}
          </Button>
          <ShareButtons issue={issue} />
          {user && (user.id === issue.user_id || user.role === 'admin' || user.role === 'government') && (
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleting}
              className="gap-2 sm:ml-auto"
            >
              <Trash2 className="h-4 w-4" /> {deleting ? 'Deleting...' : 'Delete Issue'}
            </Button>
          )}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {/* Timeline */}
          <Card>
            <CardHeader><CardTitle>{t('issue.timeline')}</CardTitle></CardHeader>
            <CardContent>
              <ResolutionTimeline events={timeline} currentStatus={issue.status} />
            </CardContent>
          </Card>

          {/* Map */}
          <Card>
            <CardHeader><CardTitle>Location</CardTitle></CardHeader>
            <CardContent>
              <MiniIssueMap location={issue.location} status={issue.status} region={issue.region} />
            </CardContent>
          </Card>
        </div>

        {/* Comments */}
        <Card className="mt-6">
          <CardHeader><CardTitle>{t('issue.comments')} ({comments.length})</CardTitle></CardHeader>
          <CardContent>
            {user && (
              <form onSubmit={handleComment} className="flex gap-2 mb-6">
                <Input
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder={t('issue.addComment')}
                  className="flex-1"
                />
                <Button type="submit" size="icon"><Send className="h-4 w-4" /></Button>
              </form>
            )}
            <div className="space-y-4">
              {comments.length === 0 ? (
                <p className="text-sm text-civic-500 text-center py-4">No comments yet. Be the first!</p>
              ) : (
                comments.map((c) => (
                  <div key={c.id} className="flex gap-3 rounded-xl bg-civic-50/50 p-4">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-100 text-sm font-bold text-teal-700">
                      {c.user?.username?.[0] || '?'}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-civic-800">{c.user?.username}</p>
                      <p className="text-sm text-civic-600 mt-1">{c.content}</p>
                      <p className="text-xs text-civic-400 mt-1">{formatRelativeTime(c.created_at)}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
