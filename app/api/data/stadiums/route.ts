import { createServerSupabase } from '@/lib/supabase-server'

export async function GET() {
  try {
    const supabase = createServerSupabase()
    const { data, error } = await supabase
      .from('stadiums')
      .select('*')
      .order('name')

    if (error) throw error

    return Response.json(data ?? [], {
      headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' },
    })
  } catch (error) {
    console.error('Error fetching stadiums:', error)
    return Response.json({ error: 'Failed to fetch stadiums' }, { status: 500 })
  }
}
