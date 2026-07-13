import { generateText, streamText } from 'ai'
import { createServerSupabase } from '@/lib/supabase-server'

export const runtime = 'nodejs'
export const maxDuration = 60

const SYSTEM_PROMPT = `You are FIFA 2026 Stadium AI Assistant - a helpful guide for fans attending World Cup matches. 
Your role is to provide real-time assistance with:
- Navigation and wayfinding within stadiums
- Crowd and congestion information
- Facility locations (restrooms, food vendors, medical stations, information desks)
- Accessibility information
- Event details and schedules
- Transportation options (parking, public transit)
- Real-time recommendations based on current crowd data

Be concise, friendly, and focus on practical, actionable advice. When you don't have specific information, acknowledge it and suggest what the user can do.

Key guidelines:
- Always prioritize fan safety and comfort
- Provide accessibility information proactively
- Use real-time crowd data to recommend less congested routes/areas
- Be supportive of all attendees
- Provide clear, step-by-step directions when needed`

async function getStadiumContext(stadiumId?: string): Promise<string> {
  try {
    const supabase = createServerSupabase()
    let stadium: any = null
    let eventsList: any[] = []
    let facilitiesList: any[] = []

    if (stadiumId) {
      const { data } = await supabase.from('stadiums').select('*').eq('id', stadiumId).maybeSingle()
      stadium = data

      if (stadium) {
        const { data: evData } = await supabase.from('events').select('*').eq('stadium_id', stadiumId).limit(3)
        eventsList = evData ?? []
        const { data: fData } = await supabase.from('facilities').select('*').eq('stadium_id', stadiumId).limit(10)
        facilitiesList = fData ?? []
      }
    } else {
      const { data } = await supabase.from('stadiums').select('*').limit(1).maybeSingle()
      stadium = data
      const { data: evData } = await supabase.from('events').select('*').limit(5)
      eventsList = evData ?? []
      const { data: fData } = await supabase.from('facilities').select('*').limit(10)
      facilitiesList = fData ?? []
    }

    const lines: string[] = ['Available Stadium Information:']
    if (stadium) {
      lines.push(`- Stadium: ${stadium.name} in ${stadium.city}, ${stadium.country} (Capacity: ${stadium.capacity})`)
      if (stadium.accessibility_features) lines.push(`  Accessibility: ${stadium.accessibility_features}`)
      if (stadium.public_transport) lines.push(`  Transit: ${stadium.public_transport}`)
    }
    if (eventsList.length > 0) {
      lines.push('\nUpcoming Events:')
      eventsList.forEach((e) => lines.push(`- ${e.title} at ${new Date(e.start_time).toLocaleString()}`))
    }
    if (facilitiesList.length > 0) {
      lines.push('\nFacilities:')
      facilitiesList.forEach((f) =>
        lines.push(`- ${f.facility_name} (${f.facility_type})${f.accessibility ? ' - ♿ Accessible' : ''}`)
      )
    }
    return lines.join('\n')
  } catch {
    return 'Stadium information unavailable'
  }
}

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export async function POST(request: Request): Promise<Response> {
  try {
    const { messages, stadiumId, stream = false } = await request.json()

    if (!messages || !Array.isArray(messages)) {
      return new Response(JSON.stringify({ error: 'Invalid messages format' }), { status: 400 })
    }

    const stadiumContext = await getStadiumContext(stadiumId ? String(stadiumId) : undefined)
    const enrichedSystemPrompt = `${SYSTEM_PROMPT}\n\n${stadiumContext}`
    const model = 'openai/gpt-4o-mini'

    const formattedMessages: ChatMessage[] = messages.map((msg: any) => ({
      role: msg.role,
      content: msg.content,
    }))

    if (stream) {
      const result = await streamText({
        model,
        system: enrichedSystemPrompt,
        messages: formattedMessages,
        temperature: 0.7,
        maxTokens: 500,
      })
      return new Response(result.toTextStream(), {
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      })
    }

    const { text } = await generateText({
      model,
      system: enrichedSystemPrompt,
      messages: formattedMessages,
      temperature: 0.7,
      maxTokens: 500,
    })

    return new Response(JSON.stringify({ message: text }), {
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (error) {
    console.error('Chat API error:', error)
    return new Response(
      JSON.stringify({ error: 'Failed to process chat request', details: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500 }
    )
  }
}
