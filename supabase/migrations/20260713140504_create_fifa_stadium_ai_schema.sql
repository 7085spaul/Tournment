
/*
# FIFA 2026 Stadium AI - Full Schema

1. New Tables
  - `stadiums` - Venue info: name, city, country, capacity, location, amenities
  - `events` - Match scheduling: title, type, start/end times, attendance, status
  - `zones` - Stadium subdivisions for crowd monitoring: name, capacity, type
  - `facilities` - Vendor/service locations: food, medical, restrooms, info desks
  - `crowd_analytics` - Real-time metrics per zone/event: occupancy, congestion, wait times
  - `user_sessions` - Fan session tracking: preferences, accessibility needs
  - `ai_insights` - AI-generated operational recommendations

2. Security
  - RLS enabled on all tables
  - anon + authenticated policies (no sign-in required — public stadium data)

3. Notes
  - All tables use uuid primary keys
  - Idempotent: uses IF NOT EXISTS
  - Better Auth tables are NOT included here (managed by better-auth separately)
*/

-- Stadiums
CREATE TABLE IF NOT EXISTS stadiums (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  city text NOT NULL,
  country text NOT NULL,
  capacity integer NOT NULL,
  latitude numeric(10,8),
  longitude numeric(11,8),
  amenities text,
  parking_info text,
  public_transport text,
  accessibility_features text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE stadiums ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_stadiums" ON stadiums;
CREATE POLICY "anon_select_stadiums" ON stadiums FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_stadiums" ON stadiums;
CREATE POLICY "anon_insert_stadiums" ON stadiums FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_stadiums" ON stadiums;
CREATE POLICY "anon_update_stadiums" ON stadiums FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_stadiums" ON stadiums;
CREATE POLICY "anon_delete_stadiums" ON stadiums FOR DELETE TO anon, authenticated USING (true);

-- Events
CREATE TABLE IF NOT EXISTS events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  stadium_id uuid NOT NULL REFERENCES stadiums(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  event_type text,
  start_time timestamptz NOT NULL,
  end_time timestamptz NOT NULL,
  expected_attendance integer,
  status text DEFAULT 'scheduled',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_events" ON events;
CREATE POLICY "anon_select_events" ON events FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_events" ON events;
CREATE POLICY "anon_insert_events" ON events FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_events" ON events;
CREATE POLICY "anon_update_events" ON events FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_events" ON events;
CREATE POLICY "anon_delete_events" ON events FOR DELETE TO anon, authenticated USING (true);

-- Zones
CREATE TABLE IF NOT EXISTS zones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  stadium_id uuid NOT NULL REFERENCES stadiums(id) ON DELETE CASCADE,
  zone_name text NOT NULL,
  capacity integer NOT NULL,
  zone_type text,
  description text,
  accessibility_info text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE zones ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_zones" ON zones;
CREATE POLICY "anon_select_zones" ON zones FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_zones" ON zones;
CREATE POLICY "anon_insert_zones" ON zones FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_zones" ON zones;
CREATE POLICY "anon_update_zones" ON zones FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_zones" ON zones;
CREATE POLICY "anon_delete_zones" ON zones FOR DELETE TO anon, authenticated USING (true);

-- Facilities
CREATE TABLE IF NOT EXISTS facilities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  stadium_id uuid NOT NULL REFERENCES stadiums(id) ON DELETE CASCADE,
  facility_name text NOT NULL,
  facility_type text,
  location_description text,
  accessibility boolean DEFAULT false,
  operating_hours text,
  capacity integer,
  current_status text DEFAULT 'open',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE facilities ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_facilities" ON facilities;
CREATE POLICY "anon_select_facilities" ON facilities FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_facilities" ON facilities;
CREATE POLICY "anon_insert_facilities" ON facilities FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_facilities" ON facilities;
CREATE POLICY "anon_update_facilities" ON facilities FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_facilities" ON facilities;
CREATE POLICY "anon_delete_facilities" ON facilities FOR DELETE TO anon, authenticated USING (true);

-- Crowd Analytics
CREATE TABLE IF NOT EXISTS crowd_analytics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  zone_id uuid NOT NULL REFERENCES zones(id) ON DELETE CASCADE,
  event_id uuid NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  timestamp timestamptz NOT NULL DEFAULT now(),
  current_occupancy integer NOT NULL,
  occupancy_percentage numeric(5,2),
  crowd_density text,
  congestion_level text,
  estimated_wait_time integer,
  flow_rate numeric(10,2),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE crowd_analytics ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_crowd_analytics" ON crowd_analytics;
CREATE POLICY "anon_select_crowd_analytics" ON crowd_analytics FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_crowd_analytics" ON crowd_analytics;
CREATE POLICY "anon_insert_crowd_analytics" ON crowd_analytics FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_crowd_analytics" ON crowd_analytics;
CREATE POLICY "anon_update_crowd_analytics" ON crowd_analytics FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_crowd_analytics" ON crowd_analytics;
CREATE POLICY "anon_delete_crowd_analytics" ON crowd_analytics FOR DELETE TO anon, authenticated USING (true);

-- User Sessions
CREATE TABLE IF NOT EXISTS user_sessions_app (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL,
  event_id uuid NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  zone_id uuid REFERENCES zones(id),
  session_start timestamptz DEFAULT now(),
  session_end timestamptz,
  preferences jsonb,
  accessibility_needs text,
  language_preference text DEFAULT 'en',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE user_sessions_app ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_user_sessions_app" ON user_sessions_app;
CREATE POLICY "anon_select_user_sessions_app" ON user_sessions_app FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_user_sessions_app" ON user_sessions_app;
CREATE POLICY "anon_insert_user_sessions_app" ON user_sessions_app FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_user_sessions_app" ON user_sessions_app;
CREATE POLICY "anon_update_user_sessions_app" ON user_sessions_app FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_user_sessions_app" ON user_sessions_app;
CREATE POLICY "anon_delete_user_sessions_app" ON user_sessions_app FOR DELETE TO anon, authenticated USING (true);

-- AI Insights
CREATE TABLE IF NOT EXISTS ai_insights (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  insight_type text,
  title text NOT NULL,
  description text,
  recommendation text,
  priority text,
  status text DEFAULT 'active',
  generated_at timestamptz DEFAULT now()
);

ALTER TABLE ai_insights ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_ai_insights" ON ai_insights;
CREATE POLICY "anon_select_ai_insights" ON ai_insights FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_ai_insights" ON ai_insights;
CREATE POLICY "anon_insert_ai_insights" ON ai_insights FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_ai_insights" ON ai_insights;
CREATE POLICY "anon_update_ai_insights" ON ai_insights FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_ai_insights" ON ai_insights;
CREATE POLICY "anon_delete_ai_insights" ON ai_insights FOR DELETE TO anon, authenticated USING (true);
