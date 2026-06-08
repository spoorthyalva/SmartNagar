import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Smartphone, Sparkles, X } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'

import type { Issue } from '@/types'

interface StoryCardModalProps {
  isOpen: boolean
  onClose: () => void
  issue?: Issue | null
}

type ThemeKey = 'midnight' | 'forest' | 'sunset' | 'light'

interface ThemeConfig {
  name: string
  bg: string
  text: string
  accent: string
  cardBg: string
  border: string
  badgeBg: string
  glow: string
  qrBg: string
  qrFg: string
}

const THEMES: Record<ThemeKey, ThemeConfig> = {
  midnight: {
    name: 'Midnight Neon',
    bg: 'bg-gradient-to-b from-slate-950 via-slate-900 to-zinc-950',
    text: 'text-slate-100',
    accent: 'text-teal-400',
    cardBg: 'bg-slate-900/80 border-teal-500/30',
    border: 'border-teal-500/20',
    badgeBg: 'bg-teal-500/10 text-teal-300 border-teal-500/30',
    glow: 'shadow-[0_0_20px_rgba(20,184,166,0.15)]',
    qrBg: '#020617',
    qrFg: '#e2e8f0',
  },
  forest: {
    name: 'Forest Cozy',
    bg: 'bg-gradient-to-b from-stone-900 via-emerald-950 to-stone-950',
    text: 'text-stone-100',
    accent: 'text-amber-400',
    cardBg: 'bg-emerald-950/70 border-emerald-500/30',
    border: 'border-emerald-500/20',
    badgeBg: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
    glow: 'shadow-[0_0_20px_rgba(245,158,11,0.15)]',
    qrBg: '#052e16',
    qrFg: '#fef3c7',
  },
  sunset: {
    name: 'Sunset Rise',
    bg: 'bg-gradient-to-b from-purple-950 via-rose-900 to-amber-950',
    text: 'text-white',
    accent: 'text-yellow-300',
    cardBg: 'bg-purple-950/40 border-rose-500/30',
    border: 'border-rose-500/20',
    badgeBg: 'bg-yellow-500/15 text-yellow-300 border-yellow-500/30',
    glow: 'shadow-[0_0_20px_rgba(244,63,94,0.15)]',
    qrBg: '#3b0764',
    qrFg: '#fff7ed',
  },
  light: {
    name: 'Minimalist Clean',
    bg: 'bg-gradient-to-b from-teal-50 via-white to-slate-100',
    text: 'text-slate-900',
    accent: 'text-teal-600',
    cardBg: 'bg-white/90 border-slate-200',
    border: 'border-slate-200/80',
    badgeBg: 'bg-teal-50 text-teal-700 border-teal-200',
    glow: 'shadow-xl shadow-slate-200/60',
    qrBg: '#ffffff',
    qrFg: '#0f172a',
  },
}

const THEME_DOT: Record<ThemeKey, string> = {
  midnight: 'bg-teal-400',
  forest: 'bg-amber-400',
  sunset: 'bg-rose-400',
  light: 'bg-slate-300',
}

function capitalize(value: string) {
  if (!value) return ''
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export function StoryCardModal({
  isOpen,
  onClose,
  issue,
}: StoryCardModalProps) {
  const [selectedTheme, setSelectedTheme] = useState<ThemeKey>('midnight')
  const [imageFailed, setImageFailed] = useState(false)

  const theme = THEMES[selectedTheme]

  const safeIssue = {
    id: issue?.id ?? 'unknown',
    title: issue?.title ?? 'Untitled civic issue',
    description:
      issue?.description ??
      'No description available for this civic issue at the moment.',
    category: issue?.category ?? 'general',
    region: issue?.region ?? 'Unknown region',
    urgency: issue?.urgency ?? 'medium',
    upvotes: issue?.upvotes ?? 0,
    status: issue?.status ?? 'open',
    media_url: issue?.media_url ?? '',
  }

  const isResolved = safeIssue.status === 'resolved'

  const issueUrl = useMemo(() => {
    if (typeof window === 'undefined') {
      return `/issues/${safeIssue.id}`
    }
    return `${window.location.origin}/issues/${safeIssue.id}`
  }, [safeIssue.id])

  const showRealImage = !!safeIssue.media_url && !imageFailed

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4">
          <motion.div
            className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          <motion.div
            className="relative z-10 w-full max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-slate-950/95 shadow-2xl"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 text-white">
              <div>
                <h2 className="text-lg font-semibold">Story card preview</h2>
                <p className="text-sm text-slate-400">
                  Preview the issue card and share it manually
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="rounded-full p-2 text-slate-300 transition hover:bg-white/10 hover:text-white"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-6 p-5 lg:grid-cols-[320px_minmax(0,1fr)]">
              <div className="space-y-4">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="mb-3 flex items-center gap-2 text-sm font-medium text-white">
                    <Sparkles className="h-4 w-4 text-teal-400" />
                    Choose theme
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {(Object.keys(THEMES) as ThemeKey[]).map((key) => {
                      const currentTheme = THEMES[key]
                      const active = selectedTheme === key

                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setSelectedTheme(key)}
                          className={`rounded-xl border p-3 text-left transition ${
                            active
                              ? 'border-teal-400 bg-teal-500/10'
                              : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10'
                          }`}
                        >
                          <div className="mb-2 flex items-center gap-2">
                            <span
                              className={`h-3 w-3 rounded-full ${THEME_DOT[key]}`}
                            />
                            <span className="text-sm font-medium text-white">
                              {currentTheme.name}
                            </span>
                          </div>

                          <div className="text-xs text-slate-400">
                            {key === 'midnight' && 'Dark and modern'}
                            {key === 'forest' && 'Warm and civic'}
                            {key === 'sunset' && 'Bold and vibrant'}
                            {key === 'light' && 'Bright and clean'}
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="mb-3 flex items-center gap-2 text-sm font-medium text-white">
                    <Smartphone className="h-4 w-4 text-teal-400" />
                    Sharing tip
                  </div>

                  <div className="rounded-2xl border border-amber-400/20 bg-amber-500/10 p-4 text-sm text-amber-100">
                    <p className="font-medium">Screenshot and share</p>
                    <p className="mt-1 text-amber-200/80">
                      Take a screenshot of this story card and share it on social media.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-center overflow-auto rounded-3xl bg-black/30 p-4">
                <div
                  className={`relative mx-auto flex aspect-[9/16] w-full max-w-[360px] flex-col overflow-hidden rounded-[32px] border ${theme.border} ${theme.bg} ${theme.text} ${theme.glow}`}
                >
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(255,255,255,0.08),transparent_26%)]" />

                  <div className="relative z-10 flex h-full flex-col p-5">
                    <div className="mb-4 flex items-start justify-between gap-3">
                      <div className="max-w-[70%]">
                        <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] backdrop-blur">
                          SmartNagar
                        </div>

                        <div
                          className={`inline-flex rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] ${theme.badgeBg}`}
                        >
                          {capitalize(safeIssue.category)}
                        </div>
                      </div>

                      <div
                        className={`rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] ${
                          isResolved
                            ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300'
                            : safeIssue.urgency === 'high'
                            ? 'border-rose-400/30 bg-rose-500/15 text-rose-200'
                            : 'border-amber-400/30 bg-amber-500/15 text-amber-200'
                        }`}
                      >
                        {isResolved
                          ? 'Resolved'
                          : `${capitalize(safeIssue.urgency)} priority`}
                      </div>
                    </div>

                    <div
                      className={`mb-4 overflow-hidden rounded-[24px] border ${theme.cardBg}`}
                    >
                      <div className="relative h-44 w-full overflow-hidden">
                        {showRealImage ? (
                          <img
                            src={safeIssue.media_url}
                            alt={safeIssue.title}
                            className="h-full w-full object-cover"
                            crossOrigin="anonymous"
                            referrerPolicy="no-referrer"
                            onError={() => setImageFailed(true)}
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center bg-black/20 px-4 text-center">
                            <div className="mb-3 text-4xl">
                              {isResolved ? '✅' : '📍'}
                            </div>
                            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-white/90">
                              {isResolved
                                ? 'Resolved civic issue'
                                : 'Civic issue report'}
                            </div>
                            <div className="mt-2 text-[11px] text-white/70">
                              Story preview card
                            </div>
                          </div>
                        )}

                        {isResolved && (
                          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-emerald-950/55 backdrop-blur-[1px]">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 text-white">
                              <Check className="h-5 w-5" />
                            </div>
                            <span className="text-xs font-bold uppercase tracking-[0.2em] text-white">
                              Fixed
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mb-4">
                      <h3 className="line-clamp-3 text-2xl font-bold leading-tight">
                        {safeIssue.title}
                      </h3>
                      <p className="mt-3 line-clamp-4 text-sm leading-6 text-white/80">
                        {safeIssue.description}
                      </p>
                    </div>

                    <div className="mb-4 grid grid-cols-2 gap-3">
                      <div className={`rounded-2xl border p-3 ${theme.cardBg}`}>
                        <div className="text-[10px] uppercase tracking-[0.18em] text-white/60">
                          Region
                        </div>
                        <div className="mt-1 text-sm font-semibold">
                          {safeIssue.region}
                        </div>
                      </div>

                      <div className={`rounded-2xl border p-3 ${theme.cardBg}`}>
                        <div className="text-[10px] uppercase tracking-[0.18em] text-white/60">
                          Support
                        </div>
                        <div className="mt-1 text-sm font-semibold">
                          {safeIssue.upvotes} upvotes
                        </div>
                      </div>
                    </div>

                    <div className="mt-auto rounded-[28px] border border-white/10 bg-black/20 p-4 backdrop-blur-sm">
                      <div className="flex items-center gap-4">
                        <div className="rounded-2xl bg-white p-2">
                          <QRCodeSVG
                            value={issueUrl}
                            size={88}
                            bgColor={theme.qrBg}
                            fgColor={theme.qrFg}
                            includeMargin
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className={`text-xs font-semibold ${theme.accent}`}>
                            Scan to view issue
                          </div>
                          <div className="mt-1 text-sm font-medium text-white/90">
                            Open SmartNagar
                          </div>
                          <div className="mt-2 break-all text-[10px] text-white/60">
                            {issueUrl}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}