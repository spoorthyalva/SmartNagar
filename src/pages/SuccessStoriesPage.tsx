import { IssueCard } from '@/components/issues/IssueCard'
import { CiviBot } from '@/components/civibot/CiviBot'
import { getDemoIssues } from '@/lib/mock-data'
import { CheckCircle } from 'lucide-react'

export default function SuccessStoriesPage() {
  const resolved = getDemoIssues().filter((i) => i.status === 'resolved')

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-sora text-3xl font-bold text-civic-900">Success Stories</h1>
          <p className="mt-2 text-civic-600">Celebrating resolved civic issues in our community</p>
        </div>
        <CiviBot message="These issues were resolved thanks to engaged citizens like you! 🎉" size="sm" mood="celebrate" />
      </div>

      <div className="mt-6 flex items-center gap-3 rounded-2xl bg-emerald-50 p-4 border border-emerald-200">
        <CheckCircle className="h-6 w-6 text-emerald-600" />
        <div>
          <p className="font-semibold text-emerald-800">{resolved.length} issues resolved</p>
          <p className="text-sm text-emerald-600">Average resolution time: 6.4 days</p>
        </div>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {resolved.map((issue, i) => (
          <IssueCard key={issue.id} issue={issue} index={i} />
        ))}
      </div>
    </div>
  )
}
