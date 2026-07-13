'use client'

import { useState, useEffect } from 'react'
import { CrowdAnalyticsDisplay } from '@/components/crowd-analytics-display'
import { StadiumChatbot } from '@/components/stadium-chatbot'
import { StadiumSelector } from '@/components/stadium-selector'
import { InsightsDisplay } from '@/components/insights-display'
import { MapPin, Clock, Users, AlertTriangle, MapIcon } from 'lucide-react'

interface Stadium {
  id: number
  name: string
  city: string
  country: string
  capacity: number
}

interface Event {
  id: number
  stadium_id: number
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

  // Fetch events when stadium is selected
  useEffect(() => {
    if (!selectedStadium) {
      setEvents([])
      return
    }

    async function fetchEvents() {
      try {
        setLoadingEvents(true)
        const response = await fetch(`/api/data/events?stadiumId=${selectedStadium.id}`)
        if (!response.ok) throw new Error('Failed to fetch events')
        const data = await response.json()
        const eventsList = Array.isArray(data) ? data : data.events || []
        setEvents(eventsList)
        // Auto-select first event if available
        if (eventsList.length > 0 && !selectedEvent) {
          setSelectedEvent(eventsList[0])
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
      <header className="border-b border-border bg-background-secondary p-4 md:p-6">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center gap-3 mb-2">
            <MapIcon className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold text-balance">FIFA 2026 Stadium AI</h1>
          </div>
          <p className="text-muted-foreground">Real-time crowd intelligence and navigation assistant</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl p-4 md:p-6">
        <div className="space-y-6">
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
                    const event = events.find((ev) => ev.id === parseInt(e.target.value))
                    setSelectedEvent(event || null)
                  }}
                  className="w-full rounded-lg border border-border bg-background px-4 py-2 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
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
          </div>

          {selectedStadium && (
            <>
              {/* Stadium Info Card */}
              <div className="rounded-lg border border-border bg-background-secondary p-4 md:p-6">
                <h2 className="text-xl font-bold text-foreground mb-4">{selectedStadium.name}</h2>
                <div className="grid gap-4 md:grid-cols-4 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-muted-foreground">Location</p>
                      <p className="font-medium">{selectedStadium.city}, {selectedStadium.country}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Users className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-muted-foreground">Capacity</p>
                      <p className="font-medium">{selectedStadium.capacity.toLocaleString()} seats</p>
                    </div>
                  </div>
                  {selectedEvent && (
                    <>
                      <div className="flex items-start gap-3">
                        <Clock className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-muted-foreground">Event Time</p>
                          <p className="font-medium">{formatDate(selectedEvent.start_time)}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <Users className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-muted-foreground">Expected Attendance</p>
                          <p className="font-medium">{Math.floor(selectedEvent.expected_attendance).toLocaleString()}</p>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Alerts */}
              <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-4 flex gap-3">
                <AlertTriangle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-foreground">Real-time crowd monitoring active</p>
                  <p className="text-sm text-muted-foreground">
                    Crowd data updates every 3 seconds. Check analytics below for zone-by-zone details.
                  </p>
                </div>
              </div>

              {selectedEvent ? (
                <div className="grid gap-6">
                  {/* Main Analytics Grid */}
                  <div className="grid gap-6 lg:grid-cols-3">
                    {/* Crowd Analytics */}
                    <div className="lg:col-span-2">
                      <h2 className="text-xl font-bold text-foreground mb-4">Real-Time Crowd Analytics</h2>
                      <CrowdAnalyticsDisplay eventId={selectedEvent.id} stadiumId={selectedStadium.id} />
                    </div>

                    {/* Chatbot */}
                    <div>
                      <h2 className="text-xl font-bold text-foreground mb-4">AI Assistant</h2>
                      <StadiumChatbot stadiumId={selectedStadium.id} />
                    </div>
                  </div>

                  {/* AI Insights Section */}
                  <div>
                    <h2 className="text-xl font-bold text-foreground mb-4">Operational Intelligence</h2>
                    <InsightsDisplay eventId={selectedEvent.id} stadiumId={selectedStadium.id} />
                  </div>
                </div>
              ) : (
                <div className="flex h-64 items-center justify-center rounded-lg border border-border bg-background-secondary">
                  <p className="text-muted-foreground">Select an event to view crowd analytics and chat with AI assistant</p>
                </div>
              )}
            </>
          )}

          {!selectedStadium && (
            <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-background-secondary py-16">
              <MapIcon className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-lg font-medium text-foreground mb-2">Welcome to FIFA 2026 Stadium AI</p>
              <p className="text-muted-foreground max-w-md text-center">
                Select a stadium above to get started. You'll see real-time crowd data, zone analytics, and can chat with our AI assistant for navigation and facility information.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
