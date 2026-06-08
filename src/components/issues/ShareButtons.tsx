import { Share2, Copy, Download } from 'lucide-react'
import type { Issue } from '@/types'
import { buildShareMessage, getIssueShareUrl } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { useState } from 'react'
import { StoryCardModal } from './StoryCardModal'

interface ShareButtonsProps {
  issue: Issue
}

export function ShareButtons({ issue }: ShareButtonsProps) {
  const [modalOpen, setModalOpen] = useState(false)

  const url = getIssueShareUrl(issue.id)

  const message = buildShareMessage({
    region: issue.region,
    category: issue.category,
    urgency: issue.urgency,
    status: issue.status,
    id: issue.id,
  })

  async function handleNativeShare() {
    try {
      // Share with image if available
      if (navigator.share && issue.media_url) {
        const response = await fetch(issue.media_url)
        const blob = await response.blob()

        const file = new File(
          [blob],
          'smartnagar-issue.jpg',
          { type: blob.type }
        )

        await navigator.share({
          title: issue.title,
          text: message,
          url,
          files: [file],
        })

        return
      }

      // Fallback normal share
      if (navigator.share) {
        await navigator.share({
          title: issue.title,
          text: message,
          url,
        })

        return
      }

      // Final fallback
      await navigator.clipboard.writeText(url)
      alert('Issue link copied!')
    } catch (err) {
      console.error(err)
    }
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(url)
      alert('Issue link copied!')
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {/* Native Share */}
        <Button
          onClick={handleNativeShare}
          size="sm"
          className="gap-2"
        >
          <Share2 className="h-4 w-4" />
          Share Issue
        </Button>

        {/* Copy Link */}
        <Button
          variant="secondary"
          size="sm"
          onClick={handleCopyLink}
          className="gap-2"
        >
          <Copy className="h-4 w-4" />
          Copy Link
        </Button>

        {/* Story Card */}
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setModalOpen(true)}
          className="gap-2 border border-purple-200 bg-gradient-to-r from-purple-50 to-pink-50 text-purple-700 hover:from-purple-100 hover:to-pink-100"
        >
          <Download className="h-4 w-4" />
          Story Card
        </Button>
      </div>

      <StoryCardModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        issue={issue}
      />
    </>
  )
}
