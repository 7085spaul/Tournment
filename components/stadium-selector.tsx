'use client'

import { useEffect, useState } from 'react'
import { ChevronDown, Loader2 } from 'lucide-react'

interface Stadium {
  id: number
  name: string
  city: string
  country: string
  capacity: number
}

interface StadiumSelectorProps {
  onSelect: (stadium: Stadium | null) => void
  selectedId?: number
}

export function StadiumSelector({ onSelect, selectedId }: StadiumSelectorProps) {
  const [stadiums, setStadiums] = useState<Stadium[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    async function fetchStadiums() {
      try {
        setLoading(true)
        setError(null)

        const response = await fetch('/api/data/stadiums')
        if (!response.ok) throw new Error('Failed to fetch stadiums')

        const data = await response.json()
        setStadiums(Array.isArray(data) ? data : data.stadiums || [])
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load stadiums')
        console.error('Error fetching stadiums:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchStadiums()
  }, [])

  const selected = stadiums.find((s) => s.id === selectedId)

  if (loading) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2">
        <Loader2 className="h-4 w-4 animate-spin text-primary" />
        <span className="text-sm text-muted-foreground">Loading stadiums...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-xs text-destructive">Error: {error}</div>
    )
  }

  return (
    <div className="relative w-full">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between rounded-lg border border-border bg-background px-4 py-2 text-sm text-foreground hover:bg-background-secondary"
      >
        <span>{selected ? `${selected.name} - ${selected.city}` : 'Select a stadium...'}</span>
        <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 z-50 mt-2 rounded-lg border border-border bg-background shadow-lg">
          {stadiums.length === 0 ? (
            <div className="px-4 py-2 text-sm text-muted-foreground">No stadiums available</div>
          ) : (
            <div className="max-h-64 overflow-y-auto">
              {stadiums.map((stadium) => (
                <button
                  key={stadium.id}
                  onClick={() => {
                    onSelect(stadium)
                    setIsOpen(false)
                  }}
                  className={`w-full px-4 py-2 text-left text-sm hover:bg-background-secondary ${
                    selectedId === stadium.id ? 'bg-primary/10 text-primary font-medium' : 'text-foreground'
                  }`}
                >
                  <p className="font-medium">{stadium.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {stadium.city}, {stadium.country} • Capacity: {stadium.capacity.toLocaleString()}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
