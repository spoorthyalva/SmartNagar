import { motion } from 'framer-motion'
import { Trophy, Medal, Award } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { CiviBot } from '@/components/civibot/CiviBot'
import { getDemoLeaderboard } from '@/lib/mock-data'
import { BADGE_LABELS } from '@/types'

const rankIcons = [Trophy, Medal, Award]

export default function LeaderboardPage() {
  const leaders = getDemoLeaderboard()

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="text-center">
        <h1 className="font-sora text-3xl font-bold text-civic-900">Leaderboard</h1>
        <p className="mt-2 text-civic-600">Top civic reporters making a difference</p>
      </div>

      <CiviBot message="Earn points by reporting issues, getting upvotes, and having your issues resolved!" size="sm" className="mt-6 justify-center" mood="tip" />

      <div className="mt-8 space-y-3">
        {leaders.map((user, i) => {
          const RankIcon = rankIcons[i] || Award
          return (
            <motion.div
              key={user.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className={i < 3 ? 'border-teal-200/50 bg-teal-50/20' : ''}>
                <CardContent className="flex items-center gap-4 py-4">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-full font-sora font-bold ${
                    i === 0 ? 'bg-amber-100 text-amber-700' :
                    i === 1 ? 'bg-slate-100 text-slate-600' :
                    i === 2 ? 'bg-orange-100 text-orange-700' :
                    'bg-civic-100 text-civic-600'
                  }`}>
                    {i < 3 ? <RankIcon className="h-5 w-5" /> : `#${i + 1}`}
                  </div>
                  <div className="flex-1">
                    <p className="font-sora font-semibold text-civic-900">{user.username}</p>
                    <p className="text-xs text-civic-500">{user.region}</p>
                    {user.badges.length > 0 && (
                      <div className="mt-1 flex flex-wrap gap-1">
                        {user.badges.map((b) => (
                          <span key={b} className="rounded-full bg-white px-2 py-0.5 text-xs" title={BADGE_LABELS[b].description}>
                            {BADGE_LABELS[b].icon} {BADGE_LABELS[b].name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="font-sora text-xl font-bold text-teal-600">{user.points}</p>
                    <p className="text-xs text-civic-500">points</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
