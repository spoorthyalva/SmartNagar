import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowUp, MessageCircle, MapPin } from 'lucide-react'
import type { Issue } from '@/types'
import { UrgencyBadge, StatusBadge, CategoryBadge, SlaBadge } from '@/components/ui/badge'
import { formatRelativeTime, getDaysOpen } from '@/lib/utils'

interface IssueCardProps {
  issue: Issue
  index?: number
  showSla?: boolean
}

export function IssueCard({ issue, index = 0, showSla = false }: IssueCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Link to={`/issues/${issue.id}`} className="block">
        <article className="glass-card group overflow-hidden transition-all duration-300 hover:shadow-2xl hover:shadow-teal-500/10">
          {issue.media_url && (
            <div className="relative h-44 overflow-hidden sm:h-48">
              <img
                src={issue.media_url}
                alt={issue.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
              <div className="absolute bottom-3 left-3 flex flex-wrap gap-1.5">
                <UrgencyBadge urgency={issue.urgency} />
                <StatusBadge status={issue.status} />
              </div>
            </div>
          )}
          <div className="p-5">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <CategoryBadge category={issue.category} />
              {showSla && <SlaBadge daysOpen={getDaysOpen(issue.created_at)} />}
            </div>
            <h3 className="font-sora text-lg font-semibold text-civic-900 line-clamp-2 group-hover:text-teal-700 transition-colors">
              {issue.title}
            </h3>
            <p className="mt-2 text-sm text-civic-600 line-clamp-2">{issue.description}</p>
            <div className="mt-4 flex items-center justify-between text-xs text-civic-500">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" /> {issue.region}
                </span>
                <span>{formatRelativeTime(issue.created_at)}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <ArrowUp className="h-3 w-3" /> {issue.upvotes}
                </span>
                {issue.user && (
                  <span className="flex items-center gap-1">
                    <MessageCircle className="h-3 w-3" /> {issue.user.username}
                  </span>
                )}
              </div>
            </div>
          </div>
        </article>
      </Link>
    </motion.div>
  )
}
