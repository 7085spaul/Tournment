import { useEffect, useState, useCallback } from 'react'

interface CrowdData {
  zone_id: number
  zone_name: string
  current_occupancy: number
  occupancy_percentage: number
  crowd_density: string
  congestion_level: string
  estimated_wait_time: number
  flow_rate: number
  timestamp?: Date
}

interface UseCrowdAnalyticsOptions {
  eventId: number | null
  stadiumId: number | null
  enabled?: boolean
}

export function useCrowdAnalytics({
  eventId,
  stadiumId,
  enabled = true,
}: UseCrowdAnalyticsOptions) {
  const [data, setData] = useState<CrowdData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isConnected, setIsConnected] = useState(false)

  const connect = useCallback(() => {
    if (!enabled || !eventId || !stadiumId) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)
      const eventSource = new EventSource(
        `/api/stream/crowd-analytics?eventId=${eventId}&stadiumId=${stadiumId}`
      )

      eventSource.addEventListener('message', (event) => {
        try {
          const message = JSON.parse(event.data)

          if (message.type === 'init') {
            setData(message.data)
            setIsConnected(true)
            setLoading(false)
          } else if (message.type === 'update') {
            setData(message.data)
          }
        } catch (err) {
          console.error('Error parsing SSE message:', err)
        }
      })

      eventSource.addEventListener('error', (event) => {
        console.error('EventSource error:', event)
        setIsConnected(false)
        setError('Connection lost. Attempting to reconnect...')
        eventSource.close()
      })

      return () => {
        eventSource.close()
        setIsConnected(false)
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to connect to crowd analytics'
      setError(errorMessage)
      setLoading(false)
    }
  }, [eventId, stadiumId, enabled])

  useEffect(() => {
    const cleanup = connect()
    return cleanup
  }, [connect])

  return { data, loading, error, isConnected }
}
