import { db } from '@/lib/db'
import { crowd_analytics, zones, events } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Simulate crowd data changes over time
function generateMockCrowdUpdate(
  zone: typeof zones.$inferSelect,
  baseOccupancy: number
): Partial<typeof crowd_analytics.$inferSelect> {
  // Simulate gradual crowd movement
  const occupancy = Math.max(
    0,
    Math.min(
      zone.capacity,
      baseOccupancy + Math.floor((Math.random() - 0.5) * zone.capacity * 0.1)
    )
  )

  const occupancyPercentage = (occupancy / zone.capacity) * 100
  const density = occupancyPercentage > 70 ? 'High' : occupancyPercentage > 40 ? 'Medium' : 'Low'
  const congestionLevel = occupancyPercentage > 80 ? 'Critical' : occupancyPercentage > 60 ? 'Moderate' : 'Low'
  const waitTime = occupancyPercentage > 75 ? 20 : occupancyPercentage > 50 ? 10 : 2

  return {
    current_occupancy: occupancy,
    occupancy_percentage: occupancyPercentage,
    crowd_density: density,
    congestion_level: congestionLevel,
    estimated_wait_time: waitTime,
    flow_rate: Math.random() * 60 + 10,
    timestamp: new Date(),
  }
}

export async function GET(request: Request): Promise<Response> {
  const { searchParams } = new URL(request.url)
  const eventId = searchParams.get('eventId')
  const stadiumId = searchParams.get('stadiumId')

  if (!eventId || !stadiumId) {
    return new Response(
      JSON.stringify({ error: 'Missing eventId or stadiumId parameter' }),
      { status: 400 }
    )
  }

  // Get zones for the stadium
  const stadiumZones = await db.select().from(zones).where(eq(zones.stadium_id, parseInt(stadiumId)))

  if (stadiumZones.length === 0) {
    return new Response(
      JSON.stringify({ error: 'No zones found for this stadium' }),
      { status: 404 }
    )
  }

  // Create a ReadableStream for Server-Sent Events
  const readable = new ReadableStream({
    async start(controller) {
      // Get current crowd analytics for initialization
      const currentAnalytics = await db
        .select()
        .from(crowd_analytics)
        .where(eq(crowd_analytics.event_id, parseInt(eventId)))

      // Send initial data
      const initialData = stadiumZones.map((zone) => {
        const existing = currentAnalytics.find((a) => a.zone_id === zone.id)
        return {
          zone_id: zone.id,
          zone_name: zone.zone_name,
          ...(existing || generateMockCrowdUpdate(zone, Math.floor(zone.capacity * 0.3))),
        }
      })

      controller.enqueue(`data: ${JSON.stringify({ type: 'init', data: initialData })}\n\n`)

      // Maintain map of zone occupancy for simulation
      const zoneStates = new Map(initialData.map((d) => [d.zone_id, d.current_occupancy]))

      // Stream updates every 3 seconds
      const interval = setInterval(async () => {
        const updates = stadiumZones.map((zone) => {
          const baseOccupancy = zoneStates.get(zone.id) || Math.floor(zone.capacity * 0.3)
          const update = generateMockCrowdUpdate(zone, baseOccupancy)
          zoneStates.set(zone.id, update.current_occupancy!)
          return {
            zone_id: zone.id,
            zone_name: zone.zone_name,
            ...update,
          }
        })

        // Save to database
        for (const update of updates) {
          await db.insert(crowd_analytics).values({
            zone_id: update.zone_id,
            event_id: parseInt(eventId),
            current_occupancy: update.current_occupancy!,
            occupancy_percentage: update.occupancy_percentage,
            crowd_density: update.crowd_density,
            congestion_level: update.congestion_level,
            estimated_wait_time: update.estimated_wait_time,
            flow_rate: update.flow_rate,
            timestamp: update.timestamp,
          })
        }

        try {
          controller.enqueue(`data: ${JSON.stringify({ type: 'update', data: updates })}\n\n`)
        } catch (error) {
          clearInterval(interval)
          controller.close()
        }
      }, 3000)

      // Cleanup on client disconnect
      request.signal.addEventListener('abort', () => {
        clearInterval(interval)
        controller.close()
      })
    },
  })

  return new Response(readable, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  })
}
