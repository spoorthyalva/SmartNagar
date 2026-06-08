import { motion } from 'framer-motion'
import type { AIModerationResult } from '@/types'
import { UrgencyBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CATEGORIES } from '@/types'
import { Sparkles, Loader2 } from 'lucide-react'

interface AIReasoningPanelProps {
  result: AIModerationResult | null
  loading: boolean
  onApply: (result: AIModerationResult) => void
}

export function AIReasoningPanel({ result, loading, onApply }: AIReasoningPanelProps) {
  if (loading) {
    return (
      <Card className="border-teal-200/50 bg-teal-50/30">
        <CardContent className="flex items-center gap-3 py-6">
          <Loader2 className="h-5 w-5 animate-spin text-teal-600" />
          <div>
            <p className="font-sora font-semibold text-civic-800">CiviBot is analyzing your image...</p>
            <p className="text-sm text-civic-600">Detecting category, urgency, and generating caption</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!result) return null

  if (!result.isCivicRelevant) {
    return (
      <Card className="border-red-200 bg-red-50/50">
        <CardContent className="py-4">
          <p className="font-semibold text-red-700">⚠️ This image may not be civic-related. Please upload a relevant photo.</p>
        </CardContent>
      </Card>
    )
  }

  const cat = CATEGORIES.find((c) => c.value === result.suggestedCategory)

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="border-teal-200/50 bg-gradient-to-br from-teal-50/50 to-civic-50/30">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <Sparkles className="h-4 w-4 text-teal-600" />
            CiviBot AI Analysis
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-civic-500">Detected:</span>
              <p className="font-medium">{cat?.icon} {cat?.label}</p>
            </div>
            <div>
              <span className="text-civic-500">Confidence:</span>
              <p className="font-medium">{Math.round(result.confidence * 100)}%</p>
            </div>
            <div>
              <span className="text-civic-500">Urgency:</span>
              <div className="mt-1"><UrgencyBadge urgency={result.urgency} /></div>
            </div>
            <div className="col-span-2">
              <span className="text-civic-500">Reason:</span>
              <p className="font-medium">{result.urgencyReason}</p>
            </div>
          </div>
          <p className="rounded-lg bg-white/60 p-3 text-sm italic text-civic-700">
            "{result.suggestedCaption}"
          </p>
          <Button onClick={() => onApply(result)} size="sm" className="w-full">
            Apply AI Suggestions
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  )
}
