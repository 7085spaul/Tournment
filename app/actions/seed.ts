'use server'

import { db, pool } from '@/lib/db'
import { stadiums, events, zones, facilities, crowd_analytics, ai_insights } from '@/lib/db/schema'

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

const ZONES_DATA = {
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
}

const FACILITIES_DATA = {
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
}

export async function seedDatabase() {
  try {
    // Clear existing data in the correct order (respecting foreign keys)
    console.log('Clearing existing data...')
    await pool.query('TRUNCATE TABLE crowd_analytics CASCADE')
    await pool.query('TRUNCATE TABLE ai_insights CASCADE')
    await pool.query('TRUNCATE TABLE user_sessions CASCADE')
    await pool.query('TRUNCATE TABLE facilities CASCADE')
    await pool.query('TRUNCATE TABLE events CASCADE')
    await pool.query('TRUNCATE TABLE zones CASCADE')
    await pool.query('TRUNCATE TABLE stadiums CASCADE')

    // Insert stadiums
    console.log('Seeding stadiums...')
    const insertedStadiums: any[] = []

    for (const stadiumData of STADIUMS_DATA) {
      // Use raw SQL to avoid Drizzle's id column handling
      const query = `
        INSERT INTO stadiums (name, city, country, capacity, latitude, longitude, amenities, parking_info, public_transport, accessibility_features)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING id, name, city, country, capacity, latitude, longitude, amenities, parking_info, public_transport, accessibility_features, created_at, updated_at
      `
      const result = await pool.query(query, [
        stadiumData.name,
        stadiumData.city,
        stadiumData.country,
        stadiumData.capacity,
        stadiumData.latitude,
        stadiumData.longitude,
        stadiumData.amenities,
        stadiumData.parking_info,
        stadiumData.public_transport,
        stadiumData.accessibility_features,
      ])
      if (result.rows && result.rows.length > 0) {
        insertedStadiums.push(result.rows[0])
      }
    }

    // Insert zones for each stadium
    console.log('Seeding zones...')
    const insertedZones: any[] = []
    for (const stadium of insertedStadiums) {
      const zonesForStadium = ZONES_DATA[stadium.name as keyof typeof ZONES_DATA] || []
      for (const zone of zonesForStadium) {
        const zoneQuery = `
          INSERT INTO zones (stadium_id, zone_name, capacity, zone_type, description, accessibility_info)
          VALUES ($1, $2, $3, $4, $5, $6)
          RETURNING id, stadium_id, zone_name, capacity, zone_type, description, accessibility_info, created_at
        `
        const zoneResult = await pool.query(zoneQuery, [
          stadium.id,
          zone.zone_name,
          zone.capacity,
          zone.zone_type,
          zone.description || null,
          zone.accessibility_info || null,
        ])
        if (zoneResult.rows && zoneResult.rows.length > 0) {
          insertedZones.push(zoneResult.rows[0])
        }
      }
    }

    // Insert facilities for each stadium
    console.log('Seeding facilities...')
    for (const stadium of insertedStadiums) {
      const facilitiesForStadium = FACILITIES_DATA[stadium.name as keyof typeof FACILITIES_DATA] || []
      for (const facility of facilitiesForStadium) {
        const facilityQuery = `
          INSERT INTO facilities (stadium_id, facility_name, facility_type, location_description, accessibility, operating_hours, capacity, current_status)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
          RETURNING id, stadium_id, facility_name, facility_type, location_description, accessibility, operating_hours, capacity, current_status, created_at
        `
        await pool.query(facilityQuery, [
          stadium.id,
          facility.facility_name,
          facility.facility_type,
          facility.location_description || null,
          facility.accessibility || false,
          '8:00 AM - 11:00 PM',
          facility.capacity || null,
          'open',
        ])
      }
    }

    // Create sample events
    console.log('Seeding events...')
    const now = new Date()
    const eventDate = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
    const insertedEvents: any[] = []

    for (const stadium of insertedStadiums) {
      const eventStart = new Date(eventDate)
      eventStart.setHours(19, 0, 0, 0)
      const eventEnd = new Date(eventStart.getTime() + 2.5 * 60 * 60 * 1000)

      const eventQuery = `
        INSERT INTO events (stadium_id, title, description, event_type, start_time, end_time, expected_attendance, status)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING id, stadium_id, title, description, event_type, start_time, end_time, expected_attendance, status, created_at, updated_at
      `
      const eventResult = await pool.query(eventQuery, [
        stadium.id,
        `FIFA World Cup 2026 - Match at ${stadium.name}`,
        `Championship match featuring top international teams`,
        'FIFA Match',
        eventStart,
        eventEnd,
        Math.floor(stadium.capacity * 0.9),
        'scheduled',
      ])
      if (eventResult.rows && eventResult.rows.length > 0) {
        insertedEvents.push(eventResult.rows[0])
      }
    }

    // Insert sample crowd analytics data
    console.log('Seeding crowd analytics...')
    if (insertedEvents.length > 0 && insertedZones.length > 0) {
      const event = insertedEvents[0]
      for (const zone of insertedZones.slice(0, 3)) {
        const occupancy = Math.floor(Math.random() * (zone.capacity * 0.8) + zone.capacity * 0.2)
        const crowdQuery = `
          INSERT INTO crowd_analytics (zone_id, event_id, timestamp, current_occupancy, occupancy_percentage, crowd_density, congestion_level, estimated_wait_time, flow_rate)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
          RETURNING id, zone_id, event_id, timestamp, current_occupancy, occupancy_percentage, crowd_density, congestion_level, estimated_wait_time, flow_rate, created_at
        `
        await pool.query(crowdQuery, [
          zone.id,
          event.id,
          new Date(),
          occupancy,
          (occupancy / zone.capacity) * 100,
          occupancy > zone.capacity * 0.7 ? 'High' : 'Medium',
          occupancy > zone.capacity * 0.8 ? 'Critical' : 'Normal',
          occupancy > zone.capacity * 0.7 ? 15 : 5,
          Math.random() * 50 + 20,
        ])
      }

      // Insert AI insights
      console.log('Seeding AI insights...')
      const insightQuery = `
        INSERT INTO ai_insights (event_id, insight_type, title, description, recommendation, priority, status)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING id, event_id, insight_type, title, description, recommendation, priority, status, generated_at
      `
      await pool.query(insightQuery, [
        event.id,
        'crowd_management',
        'Crowd Flow Optimization',
        'Based on current occupancy patterns, south entrance shows high congestion',
        'Consider opening additional entry gates and activating overflow paths',
        'high',
        'active',
      ])
    }

    console.log('✅ Database seeding completed successfully!')
    return { success: true, message: 'Database seeded with FIFA 2026 data' }
  } catch (error) {
    console.error('❌ Error seeding database:', error)
    throw error
  }
}
