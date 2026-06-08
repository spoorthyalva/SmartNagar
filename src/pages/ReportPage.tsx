import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, MapPin, X, AlertTriangle, Camera } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { UrgencyBadge } from '@/components/ui/badge'
import { CiviBot } from '@/components/civibot/CiviBot'
import { IssuesMap } from '@/components/map/IssuesMap'
import { AIReasoningPanel } from '@/components/issues/AIReasoningPanel'
import { useAuth } from '@/contexts/AuthContext'
import { useNotifications } from '@/contexts/NotificationContext'
import { analyzeImageWithAI } from '@/lib/ai-moderation'
import { saveDraft, loadDraft, clearDraft } from '@/lib/draft-storage'
import {
  findNearbyDemoIssues,
  addDemoIssue,
  addDemoPoints,
} from '@/lib/mock-data'
import {
  CATEGORIES,
  URGENCY_LABELS,
  type IssueCategory,
  type IssueUrgency,
  type AIModerationResult,
  type Issue,
} from '@/types'

export default function ReportPage() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const { showToast } = useNotifications()
  const navigate = useNavigate()

  const [draft] = useState(() => loadDraft())

  const [title, setTitle] = useState(draft?.title || '')
  const [description, setDescription] = useState(draft?.description || '')
  const [category, setCategory] = useState<IssueCategory | ''>(draft?.category || '')
  const [urgency, setUrgency] = useState<IssueUrgency>(draft?.urgency || 'medium')
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(draft?.location || null)
  const [mediaPreview, setMediaPreview] = useState<string | null>(draft?.mediaPreview || null)
  const [mediaFile, setMediaFile] = useState<File | null>(null)
  const [aiResult, setAiResult] = useState<AIModerationResult | null>(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [draftBanner, setDraftBanner] = useState(!!draft)
  const [submitting, setSubmitting] = useState(false)

  const draftInterval = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    draftInterval.current = setInterval(() => {
      saveDraft({
        title,
        description,
        category,
        urgency,
        location,
        region: user?.region || 'Mumbai Central',
        mediaPreview: mediaPreview || undefined,
      })
    }, 5000)

    return () => {
      if (draftInterval.current) clearInterval(draftInterval.current)
    }
  }, [title, description, category, urgency, location, mediaPreview, user])

  const duplicates = useMemo(() => {
    if (location && category) {
      return findNearbyDemoIssues(
        location.lat,
        location.lng,
        category as IssueCategory
      )
    }
    return []
  }, [location, category])

  const handleFileUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file) return

      setMediaFile(file)
      setMediaPreview(URL.createObjectURL(file))
      setAiLoading(true)
      setAiResult(null)

      try {
        const result = await analyzeImageWithAI(file)
        setAiResult(result)
      } finally {
        setAiLoading(false)
      }
    },
    []
  )

  function applyAI(result: AIModerationResult) {
    setDescription(result.suggestedCaption)
    setCategory(result.suggestedCategory)
    setUrgency(result.urgency)
    if (!title) setTitle(result.suggestedCaption.slice(0, 80))
    showToast('CiviBot suggestions applied! 🤖')
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (!user) {
      navigate('/login')
      return
    }

    if (!location || !category) return

    setSubmitting(true)

    const newIssue: Issue = {
      id: `issue-${Date.now()}`,
      title: title || description.slice(0, 80),
      description,
      media_url: mediaPreview || undefined,
      media_type: mediaFile?.type.startsWith('video') ? 'video' : 'image',
      category: category as IssueCategory,
      location,
      region: user.region,
      status: 'reported',
      urgency,
      user_id: user.id,
      upvotes: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      user: { username: user.username },
    }

    addDemoIssue(newIssue)
    addDemoPoints(user.id, 10)
    clearDraft()
    showToast('Issue reported! +10 points earned 🎉')
    setSubmitting(false)
    navigate(`/issues/${newIssue.id}`)
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <CiviBot message="Please sign in to report civic issues in your area." />
        <Link to="/login" className="mt-6 inline-block">
          <Button>Sign In</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-sora text-3xl font-bold text-civic-900">
        {t('report.title')}
      </h1>
      <p className="mt-2 text-civic-600">{t('report.subtitle')}</p>

      <AnimatePresence>
        {draftBanner && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-4 py-3"
          >
            <p className="text-sm text-amber-800">
              📝 {t('report.draftRestored')}
            </p>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                clearDraft()
                setDraftBanner(false)
                setTitle('')
                setDescription('')
                setCategory('')
                setLocation(null)
                setMediaPreview(null)
                setMediaFile(null)
                setAiResult(null)
              }}
            >
              {t('report.clearDraft')}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t('report.uploadMedia')}</CardTitle>
            <CardDescription>
              Open your camera directly and capture the issue photo
            </CardDescription>
          </CardHeader>

          <CardContent>
            <div className="space-y-4">
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-civic-200 bg-civic-50/50 p-8 text-center transition-colors hover:border-teal-400 hover:bg-teal-50/30">
                {mediaPreview ? (
                  <div className="relative w-full">
                    <img
                      src={mediaPreview}
                      alt="Preview"
                      className="mx-auto max-h-64 rounded-xl object-contain"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault()
                        setMediaPreview(null)
                        setMediaFile(null)
                        setAiResult(null)
                      }}
                      className="absolute right-2 top-2 rounded-full bg-white p-1 shadow"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="rounded-full bg-teal-100 p-3">
                      <Camera className="h-8 w-8 text-teal-600" />
                    </div>
                    <p className="mt-3 text-sm font-medium text-civic-700">
                      Tap to open camera
                    </p>
                    <p className="mt-1 text-xs text-civic-500">
                      Capture a live photo of the civic issue
                    </p>
                  </>
                )}

                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-civic-200 bg-white px-4 py-3 text-sm font-medium text-civic-700 transition hover:bg-civic-50">
                <Upload className="h-4 w-4" />
                Choose from gallery instead
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div className="mt-4">
              <AIReasoningPanel
                result={aiResult}
                loading={aiLoading}
                onApply={applyAI}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-4 pt-6">
            <div>
              <label className="text-sm font-medium text-civic-700">Title</label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Brief title for the issue"
                className="mt-1"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-civic-700">
                {t('report.caption')}
              </label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                placeholder="Describe the civic issue..."
                className="mt-1"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium text-civic-700">
                  {t('report.category')}
                </label>
                <Select
                  value={category}
                  onValueChange={(v) => setCategory(v as IssueCategory)}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c.value} value={c.value}>
                        {c.icon} {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium text-civic-700">
                  {t('report.urgency')}
                </label>
                <Select
                  value={urgency}
                  onValueChange={(v) => setUrgency(v as IssueUrgency)}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(URGENCY_LABELS).map(([k, v]) => (
                      <SelectItem key={k} value={k}>
                        {v}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="mt-2">
                  <UrgencyBadge urgency={urgency} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {duplicates.length > 0 && (
          <Card className="border-amber-200 bg-amber-50/50">
            <CardContent className="flex items-start gap-3 pt-6">
              <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-600" />
              <div>
                <p className="font-semibold text-amber-800">
                  ⚠️ {t('report.duplicateWarning')}
                </p>

                {duplicates.slice(0, 2).map((d) => (
                  <div
                    key={d.id}
                    className="mt-3 flex items-center gap-3 rounded-lg bg-white/60 p-3"
                  >
                    {d.media_url && (
                      <img
                        src={d.media_url}
                        alt=""
                        className="h-12 w-12 rounded-lg object-cover"
                      />
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{d.title}</p>
                      <p className="text-xs text-civic-500">
                        {d.upvotes} upvotes · {d.status}
                      </p>
                    </div>

                    <Link to={`/issues/${d.id}`}>
                      <Button variant="outline" size="sm">
                        {t('report.viewIssue')}
                      </Button>
                    </Link>
                  </div>
                ))}

                <p className="mt-2 text-xs text-amber-700">
                  You can still submit if this is a different issue.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <MapPin className="h-4 w-4" /> {t('report.location')}
            </CardTitle>
            <CardDescription>
              Click on the map to pin the exact location
            </CardDescription>
          </CardHeader>

          <CardContent>
            <IssuesMap
              issues={[]}
              center={location ? [location.lat, location.lng] : [19.076, 72.8777]}
              zoom={location ? 15 : 12}
              height="300px"
              onLocationSelect={(lat, lng) => setLocation({ lat, lng })}
              selectedLocation={location}
            />

            {location && (
              <p className="mt-2 text-xs text-civic-500">
                📍 {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
              </p>
            )}
          </CardContent>
        </Card>

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={submitting || !description || !category || !location}
        >
          {submitting ? t('common.loading') : t('report.submit')}
        </Button>
      </form>
    </div>
  )
}