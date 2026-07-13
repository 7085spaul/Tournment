import { db } from '@/lib/db'
import { events } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export const revalidate = 300 // Cache for 5 minutes

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const stadiumId = searchParams.get('stadiumId')

    let query = db.select().from(events)

    if (stadiumId) {
      query = query.where(eq(events.stadium_id, parseInt(stadiumId)))
    }

    const allEvents = await query

    return Response.json(allEvents, {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    })
  } catch (error) {
    console.error('Error fetching events:', error)
    return Response.json({ error: 'Failed to fetch events' }, { status: 500 })
  }
}
