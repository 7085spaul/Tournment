'use client'

import { useEffect, useState } from 'react'
import { Lightbulb, Loader as Loader2, CircleAlert as AlertCircle } from 'lucide-react'

interface Insight {
  insights: string
  zones: Array<{
    id: string
    name: string
    capacity: number
    currentData: any
  }>
  generatedAt: string
}

interface InsightsDisplayProps {
  eventId: string
  stadiumId: string
}

export function InsightsDisplay({ eventId, stadiumId }: InsightsDisplayProps) {
  const [insight, setInsight] = useState<Insight | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchInsights() {
      try {
        setLoading(true)
        setError(null)

        const response = await fetch(
          `/api/ai/insights?eventId=${eventId}&stadiumId=${stadiumId}`
        )

        if (!response.ok) {
          throw new Error('Failed to fetch insights')
        }

        const data = await response.json()
        setInsight(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load insights')
        console.error('Insights error:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchInsights()

    // Refresh insights every 5 minutes
    const interval = setInterval(fetchInsights, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [eventId, stadiumId])

  if (loading) {
    return (
      <div className="rounded-lg border border-border bg-background-secondary p-4">
        <div className="flex items-center gap-2 mb-4">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
          <h3 className="font-semibold text-foreground">Loading AI Insights...</h3>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-lg border border-border bg-background-secondary p-4">
        <div className="flex gap-3">
          <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-foreground mb-1">Could not load insights</p>
            <p className="text-sm text-muted-foreground">{error}</p>
          </div>
        </div>
      </div>
    )
  }

  if (!insight) {
    return null
  }

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-border bg-background-secondary p-4">
        <div className="flex items-start gap-3">
          <Lightbulb className="h-5 w-5 text-secondary flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="font-semibold text-foreground mb-2">AI-Powered Recommendations</h3>
            <div className="space-y-2 text-sm text-muted-foreground whitespace-pre-wrap prose prose-invert max-w-none">
              {insight.insights}
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              Generated: {new Date(insight.generatedAt).toLocaleTimeString()}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
