import { generateText } from 'ai'
import { db } from '@/lib/db'
import { crowd_analytics, zones, ai_insights, events } from '@/lib/db/schema'
import { eq, desc } from 'drizzle-orm'

export const runtime = 'nodejs'
export const maxDuration = 60

export async function GET(request: Request): Promise<Response> {
  try {
    const { searchParams } = new URL(request.url)
    const eventId = searchParams.get('eventId')
    const stadiumId = searchParams.get('stadiumId')

    if (!eventId || !stadiumId) {
      return new Response(
        JSON.stringify({ error: 'Missing eventId or stadiumId parameter' }),
        { status: 400 }
      )
    }

    // Get recent crowd data
    const recentCrowdData = await db
      .select()
      .from(crowd_analytics)
      .where(eq(crowd_analytics.event_id, parseInt(eventId)))
      .orderBy(desc(crowd_analytics.timestamp))
      .limit(20)

    // Get zone information
    const stadiumZones = await db.select().from(zones).where(eq(zones.stadium_id, parseInt(stadiumId)))

    // Get event information
    const eventInfo = await db.select().from(events).where(eq(events.id, parseInt(eventId)))

    if (!eventInfo.length) {
      return new Response(JSON.stringify({ error: 'Event not found' }), { status: 404 })
    }

    const event = eventInfo[0]

    // Prepare data summary for AI
    const dataSummary = recentCrowdData
      .reduce(
        (acc, row) => {
          if (!acc[row.zone_id]) {
            acc[row.zone_id] = []
          }
          acc[row.zone_id].push({
            occupancy: row.current_occupancy,
            percentage: row.occupancy_percentage,
            congestion: row.congestion_level,
            waitTime: row.estimated_wait_time,
          })
          return acc
        },
        {} as Record<number, any[]>
      )

    const summaryText = stadiumZones
      .map((zone) => {
        const data = dataSummary[zone.id] || []
        if (data.length === 0) return ''
        const latest = data[0]
        return `Zone: ${zone.zone_name} (Capacity: ${zone.capacity}), Current Occupancy: ${latest.percentage.toFixed(1)}%, Congestion: ${latest.congestion}, Wait Time: ${latest.waitTime}min`
      })
      .filter(Boolean)
      .join('\n')

    // Generate AI insights using Vercel AI SDK
    const { text: insights } = await generateText({
      model: 'openai/gpt-4o-mini',
      system: `You are an expert stadium operations AI. Analyze crowd data and provide 2-3 concise, actionable recommendations for stadium staff and fans. Focus on:
- Identifying crowded zones that need intervention
- Suggesting alternate routes or zones with capacity
- Recommending time-based actions (e.g., "Open additional concession stands in Zone X")
Be direct and practical. Format as bullet points.`,
      prompt: `Event: ${event.title}
Expected Attendance: ${event.expected_attendance}
Current Crowd Status:\n${summaryText}

Provide 2-3 key recommendations for improving visitor experience and managing crowds.`,
      temperature: 0.7,
      maxTokens: 300,
    })

    // Save insights to database
    try {
      const saved = await db.insert(ai_insights).values({
        event_id: parseInt(eventId),
        insight_type: 'real_time_recommendation',
        title: 'Real-Time Crowd Management Insights',
        description: insights,
        recommendation: insights,
        priority: recentCrowdData.some((d) => d.congestion_level === 'Critical') ? 'high' : 'medium',
        status: 'active',
      })
    } catch (saveError) {
      console.error('Error saving insights:', saveError)
      // Continue even if saving fails
    }

    return new Response(
      JSON.stringify({
        insights,
        zones: stadiumZones.map((z) => ({
          id: z.id,
          name: z.zone_name,
          capacity: z.capacity,
          currentData: dataSummary[z.id]?.[0] || null,
        })),
        generatedAt: new Date().toISOString(),
      }),
      {
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache',
        },
      }
    )
  } catch (error) {
    console.error('Insights API error:', error)
    return new Response(
      JSON.stringify({
        error: 'Failed to generate insights',
        details: error instanceof Error ? error.message : 'Unknown error',
      }),
      { status: 500 }
    )
  }
}
