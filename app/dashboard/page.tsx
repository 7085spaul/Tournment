'use client'

import { useState, useEffect } from 'react'
import { CrowdAnalyticsDisplay } from '@/components/crowd-analytics-display'
import { StadiumChatbot } from '@/components/stadium-chatbot'
import { StadiumSelector } from '@/components/stadium-selector'
import { InsightsDisplay } from '@/components/insights-display'
import { MapPin, Clock, Users, TriangleAlert as AlertTriangle, Map as MapIcon } from 'lucide-react'

interface Stadium {
  id: string
  name: string
  city: string
  country: string
  capacity: number
}

interface Event {
  id: string
  stadium_id: string
  title: string
  start_time: string
  end_time: string
  expected_attendance: number
  status: string
}

export default function DashboardPage() {
  const [selectedStadium, setSelectedStadium] = useState<Stadium | null>(null)
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)
  const [events, setEvents] = useState<Event[]>([])
  const [loadingEvents, setLoadingEvents] = useState(false)

  useEffect(() => {
    if (!selectedStadium) {
      setEvents([])
      setSelectedEvent(null)
      return
    }

    async function fetchEvents() {
      try {
        setLoadingEvents(true)
        const response = await fetch(`/api/data/events?stadiumId=${selectedStadium!.id}`)
        if (!response.ok) throw new Error('Failed to fetch events')
        const data = await response.json()
        const eventsList: Event[] = Array.isArray(data) ? data : data.events || []
        setEvents(eventsList)
        if (eventsList.length > 0) {
          setSelectedEvent(eventsList[0])
        } else {
          setSelectedEvent(null)
        }
      } catch (error) {
        console.error('Error fetching events:', error)
        setEvents([])
      } finally {
        setLoadingEvents(false)
      }
    }

    fetchEvents()
  }, [selectedStadium])

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border bg-card px-4 py-4 md:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center gap-3 mb-1">
            <MapIcon className="h-7 w-7 text-primary" />
            <h1 className="text-2xl font-bold">FIFA 2026 Stadium AI</h1>
          </div>
          <p className="text-sm text-muted-foreground">Real-time crowd intelligence and navigation assistant</p>
        </div>
      </header>

      <main className="mx-auto max-w-7xl p-4 md:p-6 space-y-6">
        {/* Stadium & Event Selection */}
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="text-sm font-semibold text-foreground mb-2 block">Select Stadium</label>
            <StadiumSelector onSelect={setSelectedStadium} selectedId={selectedStadium?.id} />
          </div>

          {selectedStadium && events.length > 0 && (
            <div>
              <label className="text-sm font-semibold text-foreground mb-2 block">Select Event</label>
              <select
                value={selectedEvent?.id || ''}
                onChange={(e) => {
                  const event = events.find((ev) => ev.id === e.target.value) ?? null
                  setSelectedEvent(event)
                }}
                className="w-full rounded-lg border border-border bg-background px-4 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="">Choose an event...</option>
                {events.map((event) => (
                  <option key={event.id} value={event.id}>
                    {event.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          {selectedStadium && loadingEvents && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="animate-spin">⏳</span> Loading events...
            </div>
          )}
        </div>

        {/* Welcome State */}
        {!selectedStadium && (
          <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-card py-20">
            <MapIcon className="h-14 w-14 text-muted-foreground mb-4" />
            <p className="text-xl font-semibold text-foreground mb-2">Welcome to FIFA 2026 Stadium AI</p>
            <p className="text-muted-foreground max-w-md text-center text-sm">
              Select a stadium above to view real-time crowd data, zone analytics, and chat with the AI assistant.
            </p>
          </div>
        )}

        {selectedStadium && (
          <>
            {/* Stadium Info Card */}
            <div className="rounded-lg border border-border bg-card p-4 md:p-6">
              <h2 className="text-lg font-bold text-foreground mb-3">{selectedStadium.name}</h2>
              <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4 text-sm">
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-muted-foreground text-xs">Location</p>
                    <p className="font-medium">{selectedStadium.city}, {selectedStadium.country}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Users className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-muted-foreground text-xs">Capacity</p>
                    <p className="font-medium">{selectedStadium.capacity.toLocaleString()} seats</p>
                  </div>
                </div>
                {selectedEvent && (
                  <>
                    <div className="flex items-start gap-2">
                      <Clock className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-muted-foreground text-xs">Event Time</p>
                        <p className="font-medium">{formatDate(selectedEvent.start_time)}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Users className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-muted-foreground text-xs">Expected Attendance</p>
                        <p className="font-medium">{Math.floor(selectedEvent.expected_attendance).toLocaleString()}</p>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Active monitoring banner */}
            <div className="rounded-lg border border-warning/30 bg-warning/10 p-3 flex gap-3 items-center">
              <AlertTriangle className="h-4 w-4 text-warning flex-shrink-0" />
              <p className="text-sm text-foreground">
                <span className="font-semibold">Real-time crowd monitoring active</span>
                <span className="text-muted-foreground ml-1">— data updates every 3 seconds</span>
              </p>
            </div>

            {selectedEvent ? (
              <div className="space-y-6">
                <div className="grid gap-6 lg:grid-cols-3">
                  <div className="lg:col-span-2">
                    <h2 className="text-base font-bold text-foreground mb-3">Real-Time Crowd Analytics</h2>
                    <CrowdAnalyticsDisplay eventId={selectedEvent.id} stadiumId={selectedStadium.id} />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-foreground mb-3">AI Assistant</h2>
                    <StadiumChatbot stadiumId={selectedStadium.id} />
                  </div>
                </div>
                <div>
                  <h2 className="text-base font-bold text-foreground mb-3">Operational Intelligence</h2>
                  <InsightsDisplay eventId={selectedEvent.id} stadiumId={selectedStadium.id} />
                </div>
              </div>
            ) : (
              <div className="flex h-48 items-center justify-center rounded-lg border border-border bg-card">
                <p className="text-muted-foreground text-sm">Select an event above to view crowd analytics</p>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}
