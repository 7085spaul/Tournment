import { createServerSupabase } from '@/lib/supabase-server'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const stadiumId = searchParams.get('stadiumId')

    const supabase = createServerSupabase()
    let query = supabase.from('events').select('*').order('start_time')

    if (stadiumId) {
      query = query.eq('stadium_id', stadiumId)
    }

    const { data, error } = await query

    if (error) throw error

    return Response.json(data ?? [], {
      headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' },
    })
  } catch (error) {
    console.error('Error fetching events:', error)
    return Response.json({ error: 'Failed to fetch events' }, { status: 500 })
  }
}
