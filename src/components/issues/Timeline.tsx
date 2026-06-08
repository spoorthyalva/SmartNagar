import { useState, useRef, useCallback, useEffect } from 'react'
import type { TimelineEvent, IssueStatus } from '@/types'
import { STATUS_LABELS } from '@/types'
import { formatDate } from '@/lib/utils'
import { Check } from 'lucide-react'

const TIMELINE_STEPS: IssueStatus[] = ['reported', 'in_review', 'assigned', 'in_progress', 'resolved']

interface ResolutionTimelineProps {
  events: TimelineEvent[]
  currentStatus: IssueStatus
}

export function ResolutionTimeline({ events, currentStatus }: ResolutionTimelineProps) {
  const currentIdx = TIMELINE_STEPS.indexOf(currentStatus)

  return (
    <div className="space-y-0">
      {TIMELINE_STEPS.map((step, idx) => {
        const event = events.find((e) => e.status === step)
        const isComplete = idx <= currentIdx
        const isCurrent = idx === currentIdx

        return (
          <div key={step} className="flex gap-4">
            <div className="flex flex-col items-center">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full border-2 transition-colors ${
                  isComplete
                    ? 'border-teal-500 bg-teal-500 text-white'
                    : 'border-civic-200 bg-white text-civic-400'
                } ${isCurrent ? 'ring-4 ring-teal-100' : ''}`}
              >
                {isComplete ? <Check className="h-4 w-4" /> : <span className="text-xs">{idx + 1}</span>}
              </div>
              {idx < TIMELINE_STEPS.length - 1 && (
                <div className={`w-0.5 flex-1 min-h-[40px] ${isComplete && idx < currentIdx ? 'bg-teal-500' : 'bg-civic-200'}`} />
              )}
            </div>
            <div className="pb-8">
              <p className={`font-sora font-semibold ${isComplete ? 'text-civic-900' : 'text-civic-400'}`}>
                {STATUS_LABELS[step]}
              </p>
              {event && (
                <>
                  <p className="mt-1 text-sm text-civic-600">{event.note}</p>
                  <p className="mt-1 text-xs text-civic-400">{formatDate(event.created_at)}</p>
                </>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

interface BeforeAfterSliderProps {
  beforeImage: string
  afterImage: string
}

export function BeforeAfterSlider({ beforeImage, afterImage }: BeforeAfterSliderProps) {
  const [position, setPosition] = useState(50)
  const containerRef = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  const [containerWidth, setContainerWidth] = useState<number | null>(null)

  useEffect(() => {
    if (!containerRef.current) return
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerWidth(entry.contentRect.width)
      }
    })
    resizeObserver.observe(containerRef.current)
    return () => resizeObserver.disconnect()
  }, [])

  const handleMove = useCallback((clientX: number) => {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width))
    setPosition((x / rect.width) * 100)
  }, [])

  const onMouseDown = () => { dragging.current = true }
  const onMouseUp = () => { dragging.current = false }
  const onMouseMove = (e: React.MouseEvent) => { if (dragging.current) handleMove(e.clientX) }
  const onTouchMove = (e: React.TouchEvent) => { handleMove(e.touches[0].clientX) }

  return (
    <div
      ref={containerRef}
      className="before-after-slider relative aspect-video cursor-ew-resize select-none"
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
      onTouchMove={onTouchMove}
    >
      <img src={afterImage} alt="After" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 overflow-hidden" style={{ width: `${position}%` }}>
        <img
          src={beforeImage}
          alt="Before"
          className="absolute inset-0 h-full object-cover"
          style={{ width: containerWidth ? `${containerWidth}px` : '100%' }}
        />
      </div>
      <div
        className="before-after-handle"
        style={{ left: `${position}%`, transform: 'translateX(-50%)' }}
        onMouseDown={onMouseDown}
        onTouchStart={onMouseDown}
      />
      <span className="absolute bottom-3 left-3 rounded-lg bg-black/60 px-2 py-1 text-xs font-medium text-white">
        Before
      </span>
      <span className="absolute bottom-3 right-3 rounded-lg bg-black/60 px-2 py-1 text-xs font-medium text-white">
        After
      </span>
    </div>
  )
}
