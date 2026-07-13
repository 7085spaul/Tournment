import { db } from '@/lib/db'
import { stadiums } from '@/lib/db/schema'

export const revalidate = 3600 // Cache for 1 hour

export async function GET() {
  try {
    const allStadiums = await db.select().from(stadiums)

    return Response.json(allStadiums, {
      headers: {
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      },
    })
  } catch (error) {
    console.error('Error fetching stadiums:', error)
    return Response.json({ error: 'Failed to fetch stadiums' }, { status: 500 })
  }
}
