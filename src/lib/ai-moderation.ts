import type { AIModerationResult, IssueCategory, IssueUrgency } from '@/types'
import { mockAIModeration } from '@/lib/mock-data'

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || ''

export async function analyzeImageWithAI(file: File): Promise<AIModerationResult> {
  if (!GEMINI_API_KEY || GEMINI_API_KEY === 'your-gemini-api-key') {
    return mockAIModeration(file)
  }

  try {
    const base64 = await fileToBase64(file)
    const mimeType = file.type

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Analyze this civic issue image. Respond ONLY with valid JSON (no markdown):
{
  "isCivicRelevant": boolean,
  "suggestedCategory": "roads"|"water"|"sanitation"|"electricity"|"public_safety"|"environment"|"other",
  "suggestedCaption": "factual description under 200 chars",
  "confidence": number between 0 and 1,
  "urgency": "low"|"medium"|"high"|"critical",
  "urgencyReason": "one line reason"
}`,
                },
                { inline_data: { mime_type: mimeType, data: base64.split(',')[1] } },
              ],
            },
          ],
        }),
      }
    )

    const data = await response.json()
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || ''
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0])
      return {
        isCivicRelevant: parsed.isCivicRelevant ?? true,
        suggestedCategory: parsed.suggestedCategory as IssueCategory,
        suggestedCaption: parsed.suggestedCaption || '',
        confidence: parsed.confidence ?? 0.8,
        urgency: parsed.urgency as IssueUrgency,
        urgencyReason: parsed.urgencyReason || '',
      }
    }
  } catch {
    // fall through to mock
  }

  return mockAIModeration(file)
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}
