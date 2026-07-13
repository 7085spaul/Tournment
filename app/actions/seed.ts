'use server'

import { createClient } from '@supabase/supabase-js'

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

const STADIUMS_DATA = [
  {
    name: 'MetLife Stadium',
    city: 'East Rutherford',
    country: 'USA',
    capacity: 82500,
    latitude: 40.8135,
    longitude: -74.0745,
    amenities: 'Food courts, shops, VIP lounges',
    parking_info: '12,000 parking spots available',
    public_transport: 'NJ Transit bus service, nearby train station',
    accessibility_features: 'Wheelchair accessible seating, accessible parking, accessible restrooms',
  },
  {
    name: 'AT&T Stadium',
    city: 'Arlington',
    country: 'USA',
    capacity: 80000,
    latitude: 32.8975,
    longitude: -97.0081,
    amenities: 'Premium dining, retail shops, entertainment zones',
    parking_info: '40,000 parking spaces',
    public_transport: 'Local shuttle services available',
    accessibility_features: 'Full ADA compliance, accessible seating sections',
  },
  {
    name: 'Estadio Azteca',
    city: 'Mexico City',
    country: 'Mexico',
    capacity: 87523,
    latitude: 19.3039,
    longitude: -99.1615,
    amenities: 'Restaurants, merchandise stores',
    parking_info: 'On-site parking available',
    public_transport: 'Metro Line 2 nearby',
    accessibility_features: 'Accessible seating, ramps, elevators',
  },
  {
    name: 'SoFi Stadium',
    city: 'Inglewood',
    country: 'USA',
    capacity: 70240,
    latitude: 33.9533,
    longitude: -118.3394,
    amenities: 'High-end dining, retail, premium clubs',
    parking_info: 'On-site parking lots',
    public_transport: 'Shuttle service from transit centers',
    accessibility_features: 'State-of-the-art accessibility features',
  },
  {
    name: 'Estadio BBVA',
    city: 'Monterrey',
    country: 'Mexico',
    capacity: 53000,
    latitude: 25.6866,
    longitude: -100.2161,
    amenities: 'Food vendors, shops',
    parking_info: 'Multiple parking levels',
    public_transport: 'Local metro connection',
    accessibility_features: 'Wheelchair accessible areas',
  },
]

const ZONES_DATA: Record<string, Array<{ zone_name: string; capacity: number; zone_type: string; accessibility_info: string }>> = {
  'MetLife Stadium': [
    { zone_name: 'North Upper', capacity: 8000, zone_type: 'Seating', accessibility_info: 'Standard seating' },
    { zone_name: 'South Upper', capacity: 8000, zone_type: 'Seating', accessibility_info: 'Standard seating' },
    { zone_name: 'East Club', capacity: 5000, zone_type: 'Club Seating', accessibility_info: 'Premium accessible seats' },
    { zone_name: 'West Club', capacity: 5000, zone_type: 'Club Seating', accessibility_info: 'Premium accessible seats' },
    { zone_name: 'Field Level', capacity: 6000, zone_type: 'Premium', accessibility_info: 'VIP with accessible options' },
    { zone_name: 'Standing Room', capacity: 3500, zone_type: 'General Admission', accessibility_info: 'Accessible standing areas' },
  ],
  'AT&T Stadium': [
    { zone_name: 'Upper Deck North', capacity: 9000, zone_type: 'Seating', accessibility_info: 'Standard seating' },
    { zone_name: 'Upper Deck South', capacity: 9000, zone_type: 'Seating', accessibility_info: 'Standard seating' },
    { zone_name: 'Club Level', capacity: 8000, zone_type: 'Club', accessibility_info: 'Accessible club seats' },
    { zone_name: 'Luxury Suites', capacity: 4000, zone_type: 'Premium', accessibility_info: 'Fully accessible suites' },
    { zone_name: 'Lower Bowl', capacity: 7000, zone_type: 'Premium Seating', accessibility_info: 'Prime seats with access' },
    { zone_name: 'Standing Area', capacity: 2000, zone_type: 'General', accessibility_info: 'Accessible standing zones' },
  ],
  'Estadio Azteca': [
    { zone_name: 'Norte', capacity: 12000, zone_type: 'Seating', accessibility_info: 'Standard seating' },
    { zone_name: 'Sur', capacity: 12000, zone_type: 'Seating', accessibility_info: 'Standard seating' },
    { zone_name: 'Oriente', capacity: 10000, zone_type: 'Seating', accessibility_info: 'Standard seating' },
    { zone_name: 'Poniente', capacity: 10000, zone_type: 'Seating', accessibility_info: 'Standard seating' },
  ],
  'SoFi Stadium': [
    { zone_name: 'Club Level', capacity: 8000, zone_type: 'Club', accessibility_info: 'Fully accessible' },
    { zone_name: 'Lower Bowl', capacity: 10000, zone_type: 'Seating', accessibility_info: 'Accessible seating' },
    { zone_name: 'Upper Deck', capacity: 12000, zone_type: 'Seating', accessibility_info: 'Standard seating' },
    { zone_name: 'Field Club', capacity: 5000, zone_type: 'Premium', accessibility_info: 'VIP accessible' },
  ],
  'Estadio BBVA': [
    { zone_name: 'Norte', capacity: 8000, zone_type: 'Seating', accessibility_info: 'Standard seating' },
    { zone_name: 'Sur', capacity: 8000, zone_type: 'Seating', accessibility_info: 'Standard seating' },
    { zone_name: 'Palcos', capacity: 5000, zone_type: 'Club', accessibility_info: 'Accessible' },
  ],
}

const FACILITIES_DATA: Record<string, Array<{ facility_name: string; facility_type: string; accessibility: boolean; capacity: number }>> = {
  'MetLife Stadium': [
    { facility_name: 'North Food Court', facility_type: 'Food & Beverage', accessibility: true, capacity: 2000 },
    { facility_name: 'South Restrooms', facility_type: 'Restrooms', accessibility: true, capacity: 500 },
    { facility_name: 'Medical Center', facility_type: 'Medical', accessibility: true, capacity: 100 },
    { facility_name: 'Info Desk', facility_type: 'Information', accessibility: true, capacity: 50 },
    { facility_name: 'Merchandise Store', facility_type: 'Retail', accessibility: true, capacity: 1000 },
  ],
  'AT&T Stadium': [
    { facility_name: 'Premium Dining', facility_type: 'Food & Beverage', accessibility: true, capacity: 3000 },
    { facility_name: 'Main Restrooms', facility_type: 'Restrooms', accessibility: true, capacity: 800 },
    { facility_name: 'First Aid Station', facility_type: 'Medical', accessibility: true, capacity: 150 },
    { facility_name: 'Guest Services', facility_type: 'Information', accessibility: true, capacity: 100 },
  ],
  'Estadio Azteca': [
    { facility_name: 'Main Cantina', facility_type: 'Food & Beverage', accessibility: true, capacity: 2500 },
    { facility_name: 'Central Restrooms', facility_type: 'Restrooms', accessibility: true, capacity: 600 },
    { facility_name: 'Medical Post', facility_type: 'Medical', accessibility: true, capacity: 80 },
  ],
  'SoFi Stadium': [
    { facility_name: 'Premium Lounge', facility_type: 'Food & Beverage', accessibility: true, capacity: 4000 },
    { facility_name: 'Main Restrooms', facility_type: 'Restrooms', accessibility: true, capacity: 700 },
    { facility_name: 'Medical Center', facility_type: 'Medical', accessibility: true, capacity: 200 },
    { facility_name: 'Fan Services', facility_type: 'Information', accessibility: true, capacity: 150 },
  ],
  'Estadio BBVA': [
    { facility_name: 'Tacos & More', facility_type: 'Food & Beverage', accessibility: true, capacity: 1500 },
    { facility_name: 'Restrooms Level 1', facility_type: 'Restrooms', accessibility: true, capacity: 400 },
    { facility_name: 'First Aid', facility_type: 'Medical', accessibility: true, capacity: 60 },
  ],
}

export async function seedDatabase() {
  const supabase = getSupabase()

  try {
    // Clear existing data
    console.log('Clearing existing data...')
    await supabase.from('ai_insights').delete().neq('id', '00000000-0000-0000-0000-000000000000')
    await supabase.from('crowd_analytics').delete().neq('id', '00000000-0000-0000-0000-000000000000')
    await supabase.from('user_sessions_app').delete().neq('id', '00000000-0000-0000-0000-000000000000')
    await supabase.from('facilities').delete().neq('id', '00000000-0000-0000-0000-000000000000')
    await supabase.from('events').delete().neq('id', '00000000-0000-0000-0000-000000000000')
    await supabase.from('zones').delete().neq('id', '00000000-0000-0000-0000-000000000000')
    await supabase.from('stadiums').delete().neq('id', '00000000-0000-0000-0000-000000000000')

    // Insert stadiums
    console.log('Seeding stadiums...')
    const { data: insertedStadiums, error: stadiumError } = await supabase
      .from('stadiums')
      .insert(STADIUMS_DATA)
      .select()

    if (stadiumError) throw stadiumError
    if (!insertedStadiums?.length) throw new Error('No stadiums inserted')

    // Insert zones
    console.log('Seeding zones...')
    const allZones: any[] = []
    for (const stadium of insertedStadiums) {
      const zonesForStadium = ZONES_DATA[stadium.name] || []
      if (zonesForStadium.length > 0) {
        const { data: insertedZones, error: zoneError } = await supabase
          .from('zones')
          .insert(zonesForStadium.map((z) => ({ ...z, stadium_id: stadium.id })))
          .select()
        if (zoneError) throw zoneError
        if (insertedZones) allZones.push(...insertedZones)
      }
    }

    // Insert facilities
    console.log('Seeding facilities...')
    for (const stadium of insertedStadiums) {
      const facilitiesForStadium = FACILITIES_DATA[stadium.name] || []
      if (facilitiesForStadium.length > 0) {
        const { error: facilityError } = await supabase.from('facilities').insert(
          facilitiesForStadium.map((f) => ({
            ...f,
            stadium_id: stadium.id,
            operating_hours: '8:00 AM - 11:00 PM',
            current_status: 'open',
          }))
        )
        if (facilityError) throw facilityError
      }
    }

    // Insert events
    console.log('Seeding events...')
    const eventDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    eventDate.setHours(19, 0, 0, 0)

    const eventsToInsert = insertedStadiums.map((stadium) => ({
      stadium_id: stadium.id,
      title: `FIFA World Cup 2026 - Match at ${stadium.name}`,
      description: 'Championship match featuring top international teams',
      event_type: 'FIFA Match',
      start_time: eventDate.toISOString(),
      end_time: new Date(eventDate.getTime() + 2.5 * 60 * 60 * 1000).toISOString(),
      expected_attendance: Math.floor(stadium.capacity * 0.9),
      status: 'scheduled',
    }))

    const { data: insertedEvents, error: eventError } = await supabase
      .from('events')
      .insert(eventsToInsert)
      .select()

    if (eventError) throw eventError

    // Insert sample crowd analytics
    console.log('Seeding crowd analytics...')
    if (insertedEvents?.length && allZones.length > 0) {
      const firstEvent = insertedEvents[0]
      const firstThreeZones = allZones.slice(0, 3)

      const analyticsToInsert = firstThreeZones.map((zone) => {
        const occupancy = Math.floor(Math.random() * zone.capacity * 0.6 + zone.capacity * 0.2)
        return {
          zone_id: zone.id,
          event_id: firstEvent.id,
          current_occupancy: occupancy,
          occupancy_percentage: (occupancy / zone.capacity) * 100,
          crowd_density: occupancy > zone.capacity * 0.7 ? 'High' : 'Medium',
          congestion_level: occupancy > zone.capacity * 0.8 ? 'Critical' : 'Normal',
          estimated_wait_time: occupancy > zone.capacity * 0.7 ? 15 : 5,
          flow_rate: Math.random() * 50 + 20,
          timestamp: new Date().toISOString(),
        }
      })

      const { error: analyticsError } = await supabase.from('crowd_analytics').insert(analyticsToInsert)
      if (analyticsError) console.error('Analytics seed error (non-fatal):', analyticsError)

      // Insert sample AI insight
      const { error: insightError } = await supabase.from('ai_insights').insert({
        event_id: firstEvent.id,
        insight_type: 'crowd_management',
        title: 'Crowd Flow Optimization',
        description: 'Based on current occupancy patterns, south entrance shows high congestion',
        recommendation: 'Consider opening additional entry gates and activating overflow paths',
        priority: 'high',
        status: 'active',
      })
      if (insightError) console.error('Insight seed error (non-fatal):', insightError)
    }

    console.log('Database seeding completed!')
    return { success: true, message: 'Database seeded with FIFA 2026 data' }
  } catch (error) {
    console.error('Error seeding database:', error)
    throw error
  }
}
