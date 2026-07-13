import { generateText } from 'ai'
import { createServerSupabase } from '@/lib/supabase-server'

export const runtime = 'nodejs'
export const maxDuration = 60

export async function GET(request: Request): Promise<Response> {
  try {
    const { searchParams } = new URL(request.url)
    const eventId = searchParams.get('eventId')
    const stadiumId = searchParams.get('stadiumId')

    if (!eventId || !stadiumId) {
      return new Response(JSON.stringify({ error: 'Missing eventId or stadiumId' }), { status: 400 })
    }

    const supabase = createServerSupabase()

    const { data: recentCrowdData } = await supabase
      .from('crowd_analytics')
      .select('*')
      .eq('event_id', eventId)
      .order('timestamp', { ascending: false })
      .limit(20)

    const { data: stadiumZones } = await supabase
      .from('zones')
      .select('*')
      .eq('stadium_id', stadiumId)

    const { data: eventInfo } = await supabase
      .from('events')
      .select('*')
      .eq('id', eventId)
      .maybeSingle()

    if (!eventInfo) {
      return new Response(JSON.stringify({ error: 'Event not found' }), { status: 404 })
    }

    const zones = stadiumZones ?? []
    const analytics = recentCrowdData ?? []

    const dataSummary = analytics.reduce((acc: Record<string, any[]>, row) => {
      if (!acc[row.zone_id]) acc[row.zone_id] = []
      acc[row.zone_id].push({
        occupancy: row.current_occupancy,
        percentage: row.occupancy_percentage,
        congestion: row.congestion_level,
        waitTime: row.estimated_wait_time,
      })
      return acc
    }, {})

    const summaryText = zones
      .map((zone) => {
        const data = dataSummary[zone.id] || []
        if (data.length === 0) return ''
        const latest = data[0]
        return `Zone: ${zone.zone_name} (Capacity: ${zone.capacity}), Current Occupancy: ${parseFloat(latest.percentage).toFixed(1)}%, Congestion: ${latest.congestion}, Wait Time: ${latest.waitTime}min`
      })
      .filter(Boolean)
      .join('\n')

    const { text: insights } = await generateText({
      model: 'openai/gpt-4o-mini',
      system: `You are an expert stadium operations AI. Analyze crowd data and provide 2-3 concise, actionable recommendations for stadium staff and fans. Focus on:
- Identifying crowded zones that need intervention
- Suggesting alternate routes or zones with capacity
- Recommending time-based actions
Be direct and practical. Format as bullet points.`,
      prompt: `Event: ${eventInfo.title}
Expected Attendance: ${eventInfo.expected_attendance}
Current Crowd Status:\n${summaryText || 'No crowd data yet - stadium is filling up'}

Provide 2-3 key recommendations for improving visitor experience and managing crowds.`,
      temperature: 0.7,
      maxTokens: 300,
    })

    await supabase.from('ai_insights').insert({
      event_id: eventId,
      insight_type: 'real_time_recommendation',
      title: 'Real-Time Crowd Management Insights',
      description: insights,
      recommendation: insights,
      priority: analytics.some((d) => d.congestion_level === 'Critical') ? 'high' : 'medium',
      status: 'active',
    })

    return new Response(
      JSON.stringify({
        insights,
        zones: zones.map((z) => ({
          id: z.id,
          name: z.zone_name,
          capacity: z.capacity,
          currentData: dataSummary[z.id]?.[0] || null,
        })),
        generatedAt: new Date().toISOString(),
      }),
      { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-cache' } }
    )
  } catch (error) {
    console.error('Insights API error:', error)
    return new Response(
      JSON.stringify({ error: 'Failed to generate insights', details: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500 }
    )
  }
}
