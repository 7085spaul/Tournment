import { generateText, streamText } from 'ai'
import { db } from '@/lib/db'
import { stadiums, events, zones, facilities, ai_insights } from '@/lib/db/schema'
import { eq, like } from 'drizzle-orm'

export const runtime = 'nodejs'
export const maxDuration = 60

// System prompt with stadium context
const SYSTEM_PROMPT = `You are FIFA 2026 Stadium AI Assistant - a helpful guide for fans attending World Cup matches. 
Your role is to provide real-time assistance with:
- Navigation and wayfinding within stadiums
- Crowd and congestion information
- Facility locations (restrooms, food vendors, medical stations, information desks)
- Accessibility information
- Event details and schedules
- Transportation options (parking, public transit)
- Real-time recommendations based on current crowd data
- Multilingual support

Be concise, friendly, and focus on practical, actionable advice. When you don't have specific information, acknowledge it and suggest what the user can do.

Key guidelines:
- Always prioritize fan safety and comfort
- Provide accessibility information proactively
- Use real-time crowd data to recommend less congested routes/areas
- Be supportive of all attendees
- Provide clear, step-by-step directions when needed`

async function getStadiumContext(stadiumId?: number): Promise<string> {
  try {
    let stadium = null
    let eventsList: any[] = []
    let facilitiesList: any[] = []

    if (stadiumId) {
      // Get specific stadium
      const result = await db.select().from(stadiums).where(eq(stadiums.id, stadiumId))
      stadium = result[0]

      if (stadium) {
        const eventsResult = await db.select().from(events).where(eq(events.stadium_id, stadiumId))
        eventsList = eventsResult.slice(0, 3)

        const facilitiesResult = await db
          .select()
          .from(facilities)
          .where(eq(facilities.stadium_id, stadiumId))
        facilitiesList = facilitiesResult.slice(0, 10)
      }
    } else {
      // Get all stadiums
      const allStadiums = await db.select().from(stadiums)
      stadium = allStadiums[0]
      eventsList = await db.select().from(events)
      facilitiesList = await db.select().from(facilities)
    }

    const context = [
      'Available Stadium Information:',
      stadium ? `- Stadium: ${stadium.name} in ${stadium.city}, ${stadium.country} (Capacity: ${stadium.capacity})` : '',
      stadium && stadium.accessibility_features ? `  Accessibility: ${stadium.accessibility_features}` : '',
      stadium && stadium.public_transport ? `  Transit: ${stadium.public_transport}` : '',
      eventsList.length > 0 ? `\nUpcoming Events:` : '',
      ...eventsList.map((e) => `- ${e.title} at ${new Date(e.start_time).toLocaleString()}`),
      facilitiesList.length > 0 ? '\nFacilities:' : '',
      ...facilitiesList.map((f) => `- ${f.facility_name} (${f.facility_type})${f.accessibility ? ' - ♿ Accessible' : ''}`),
    ]
      .filter(Boolean)
      .join('\n')

    return context
  } catch (error) {
    console.error('Error fetching stadium context:', error)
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
      return new Response(JSON.stringify({ error: 'Invalid messages format' }), {
        status: 400,
      })
    }

    // Get stadium context for the AI
    const stadiumContext = await getStadiumContext(stadiumId ? parseInt(stadiumId) : undefined)
    const enrichedSystemPrompt = `${SYSTEM_PROMPT}\n\n${stadiumContext}`

    // Get model from AI Gateway
    const model = 'openai/gpt-4o-mini'

    // Format messages for the AI SDK
    const formattedMessages: ChatMessage[] = messages.map((msg: any) => ({
      role: msg.role,
      content: msg.content,
    }))

    if (stream) {
      // Streaming response
      const result = await streamText({
        model,
        system: enrichedSystemPrompt,
        messages: formattedMessages,
        temperature: 0.7,
        maxTokens: 500,
      })

      // Convert to text stream format
      return new Response(result.toTextStream(), {
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
        },
      })
    } else {
      // Non-streaming response
      const { text } = await generateText({
        model,
        system: enrichedSystemPrompt,
        messages: formattedMessages,
        temperature: 0.7,
        maxTokens: 500,
      })

      return new Response(JSON.stringify({ message: text }), {
        headers: {
          'Content-Type': 'application/json',
        },
      })
    }
  } catch (error) {
    console.error('Chat API error:', error)
    return new Response(
      JSON.stringify({
        error: 'Failed to process chat request',
        details: error instanceof Error ? error.message : 'Unknown error',
      }),
      { status: 500 }
    )
  }
}
