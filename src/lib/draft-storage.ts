const DRAFT_KEY = 'smartnagar_issue_draft'

import type { IssueDraft } from '@/types'

export function saveDraft(draft: Omit<IssueDraft, 'savedAt'>): void {
  const data: IssueDraft = { ...draft, savedAt: new Date().toISOString() }
  localStorage.setItem(DRAFT_KEY, JSON.stringify(data))
}

export function loadDraft(): IssueDraft | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    if (!raw) return null
    return JSON.parse(raw) as IssueDraft
  } catch {
    return null
  }
}

export function clearDraft(): void {
  localStorage.removeItem(DRAFT_KEY)
}

export function hasDraft(): boolean {
  return localStorage.getItem(DRAFT_KEY) !== null
}
