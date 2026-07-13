'use client'

import { useCrowdAnalytics } from '@/hooks/use-crowd-analytics'
import { CircleAlert as AlertCircle, TrendingDown, TrendingUp, Users } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

interface CrowdAnalyticsDisplayProps {
  eventId: string
  stadiumId: string
}

export function CrowdAnalyticsDisplay({ eventId, stadiumId }: CrowdAnalyticsDisplayProps) {
  const { data, loading, error, isConnected } = useCrowdAnalytics({
    eventId,
    stadiumId,
    enabled: true,
  })

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg border border-border bg-background">
        <div className="text-center">
          <div className="mb-2 h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="text-sm text-muted-foreground">Loading real-time crowd data...</p>
        </div>
      </div>
    )
  }

  if (error && !isConnected) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg border border-border bg-background">
        <div className="flex flex-col items-center gap-2 text-center">
          <AlertCircle className="h-8 w-8 text-destructive" />
          <p className="text-sm text-muted-foreground">{error}</p>
        </div>
      </div>
    )
  }

  if (data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg border border-border bg-background">
        <p className="text-sm text-muted-foreground">No crowd data available</p>
      </div>
    )
  }

  const criticalZones = data.filter((z) => z.congestion_level === 'Critical')
  const highOccupancyZones = data.filter((z) => z.occupancy_percentage > 75)
  const avgOccupancy = ((data.reduce((sum, z) => sum + (parseFloat(String(z.occupancy_percentage)) || 0), 0) / data.length) || 0).toFixed(1)

  return (
    <div className="space-y-4">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-border bg-background-secondary p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Average Occupancy</p>
              <p className="text-2xl font-bold text-foreground">{avgOccupancy}%</p>
            </div>
            <Users className="h-8 w-8 text-primary" />
          </div>
        </div>

        <div className="rounded-lg border border-border bg-background-secondary p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Critical Zones</p>
              <p className={`text-2xl font-bold ${criticalZones.length > 0 ? 'text-destructive' : 'text-success'}`}>
                {criticalZones.length}
              </p>
            </div>
            <TrendingUp className="h-8 w-8 text-destructive" />
          </div>
        </div>

        <div className="rounded-lg border border-border bg-background-secondary p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Recommended Wait Time</p>
              <p className="text-2xl font-bold text-foreground">
                {Math.max(...data.map((z) => z.estimated_wait_time || 0))} min
              </p>
            </div>
            <TrendingDown className="h-8 w-8 text-warning" />
          </div>
        </div>
      </div>

      {/* Occupancy Chart */}
      <div className="rounded-lg border border-border bg-background-secondary p-4">
        <h3 className="mb-4 text-lg font-semibold text-foreground">Zone Occupancy</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="zone_name" angle={-45} textAnchor="end" height={80} />
            <YAxis />
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--background)',
                border: '1px solid var(--border)',
                borderRadius: '6px',
              }}
            />
            <Legend />
            <Bar dataKey="current_occupancy" fill="var(--primary)" name="Current Occupancy" />
            <Bar dataKey="occupancy_percentage" fill="var(--secondary)" name="Occupancy %" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Zone Details */}
      <div className="rounded-lg border border-border bg-background-secondary p-4">
        <h3 className="mb-4 text-lg font-semibold text-foreground">Zone Details</h3>
        <div className="space-y-2">
          {data.map((zone) => (
            <div key={zone.zone_id} className="flex items-center justify-between rounded-lg border border-border bg-background p-3">
              <div>
                <p className="font-medium text-foreground">{zone.zone_name}</p>
                <p className="text-sm text-muted-foreground">
                  {zone.current_occupancy} people ({zone.occupancy_percentage ? parseFloat(String(zone.occupancy_percentage)).toFixed(1) : '0'}%)
                </p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span
                  className={`inline-block px-2 py-1 text-xs font-semibold rounded ${
                    zone.congestion_level === 'Critical'
                      ? 'bg-destructive/20 text-destructive'
                      : zone.congestion_level === 'Moderate'
                        ? 'bg-warning/20 text-warning'
                        : 'bg-success/20 text-success'
                  }`}
                >
                  {zone.congestion_level}
                </span>
                <span className="text-xs text-muted-foreground">Wait: {zone.estimated_wait_time} min</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Connection Status */}
      {isConnected && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="h-2 w-2 rounded-full bg-success animate-pulse"></span>
          Real-time updates enabled
        </div>
      )}
    </div>
  )
}
