import { createServerSupabase } from '@/lib/supabase-server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

interface ZoneRow {
  id: string
  zone_name: string
  capacity: number
}

function generateMockCrowdUpdate(zone: ZoneRow, baseOccupancy: number) {
  const occupancy = Math.max(
    0,
    Math.min(zone.capacity, baseOccupancy + Math.floor((Math.random() - 0.5) * zone.capacity * 0.1))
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
    timestamp: new Date().toISOString(),
  }
}

export async function GET(request: Request): Promise<Response> {
  const { searchParams } = new URL(request.url)
  const eventId = searchParams.get('eventId')
  const stadiumId = searchParams.get('stadiumId')

  if (!eventId || !stadiumId) {
    return new Response(JSON.stringify({ error: 'Missing eventId or stadiumId' }), { status: 400 })
  }

  const supabase = createServerSupabase()
  const { data: stadiumZones, error: zonesError } = await supabase
    .from('zones')
    .select('id, zone_name, capacity')
    .eq('stadium_id', stadiumId)

  if (zonesError || !stadiumZones || stadiumZones.length === 0) {
    return new Response(JSON.stringify({ error: 'No zones found for this stadium' }), { status: 404 })
  }

  const zoneStates = new Map<string, number>(
    stadiumZones.map((z) => [z.id, Math.floor(z.capacity * 0.3)])
  )

  const readable = new ReadableStream({
    async start(controller) {
      const initialData = stadiumZones.map((zone) => {
        const update = generateMockCrowdUpdate(zone, zoneStates.get(zone.id)!)
        zoneStates.set(zone.id, update.current_occupancy)
        return { zone_id: zone.id, zone_name: zone.zone_name, ...update }
      })
      controller.enqueue(`data: ${JSON.stringify({ type: 'init', data: initialData })}\n\n`)

      const interval = setInterval(async () => {
        const updates = stadiumZones.map((zone) => {
          const base = zoneStates.get(zone.id) ?? Math.floor(zone.capacity * 0.3)
          const update = generateMockCrowdUpdate(zone, base)
          zoneStates.set(zone.id, update.current_occupancy)
          return { zone_id: zone.id, zone_name: zone.zone_name, ...update }
        })

        // Persist to DB (fire-and-forget)
        const supabaseInner = createServerSupabase()
        supabaseInner.from('crowd_analytics').insert(
          updates.map((u) => ({
            zone_id: u.zone_id,
            event_id: eventId,
            current_occupancy: u.current_occupancy,
            occupancy_percentage: u.occupancy_percentage,
            crowd_density: u.crowd_density,
            congestion_level: u.congestion_level,
            estimated_wait_time: u.estimated_wait_time,
            flow_rate: u.flow_rate,
            timestamp: u.timestamp,
          }))
        ).then(() => {})

        try {
          controller.enqueue(`data: ${JSON.stringify({ type: 'update', data: updates })}\n\n`)
        } catch {
          clearInterval(interval)
          controller.close()
        }
      }, 3000)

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
