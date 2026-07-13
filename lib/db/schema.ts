import { pgTable, text, timestamp, boolean, integer, decimal, jsonb } from 'drizzle-orm/pg-core'

// --- Better Auth required tables -------------------------------------------
// Column names are camelCase to match Better Auth's defaults. Do not rename.

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified').notNull().default(false),
  image: text('image'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expiresAt').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  ipAddress: text('ipAddress'),
  userAgent: text('userAgent'),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
})

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('accountId').notNull(),
  providerId: text('providerId').notNull(),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('accessToken'),
  refreshToken: text('refreshToken'),
  idToken: text('idToken'),
  accessTokenExpiresAt: timestamp('accessTokenExpiresAt'),
  refreshTokenExpiresAt: timestamp('refreshTokenExpiresAt'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expiresAt').notNull(),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

// --- App tables ------------------------------------------------------------
// Add your app tables below. Always include a plain `userId` column so queries
// can be scoped per user — the security model depends on this column existing,
// not on a foreign key. Do NOT add a foreign key constraint
// (`.references(() => user.id, ...)`) unless the user explicitly asks for
// foreign keys or referential integrity; FK constraints make iterating on the
// schema harder.
//
// Example:
//
// import { serial } from "drizzle-orm/pg-core"
//
// export const todos = pgTable("todos", {
//   id: serial("id").primaryKey(),
//   userId: text("userId").notNull(),
//   title: text("title").notNull(),
//   completed: boolean("completed").notNull().default(false),
//   createdAt: timestamp("createdAt").notNull().defaultNow(),
// })
//
// If the user asks for foreign keys, add the reference back in:
//   userId: text("userId")
//     .notNull()
//     .references(() => user.id, { onDelete: "cascade" }),

// FIFA 2026 Stadium AI Application Tables

export const stadiums = pgTable('stadiums', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  name: text('name').notNull().unique(),
  city: text('city').notNull(),
  country: text('country').notNull(),
  capacity: integer('capacity').notNull(),
  latitude: decimal('latitude', { precision: 10, scale: 8 }),
  longitude: decimal('longitude', { precision: 11, scale: 8 }),
  amenities: text('amenities'),
  parking_info: text('parking_info'),
  public_transport: text('public_transport'),
  accessibility_features: text('accessibility_features'),
  created_at: timestamp('created_at').defaultNow(),
  updated_at: timestamp('updated_at').defaultNow(),
})

export const events = pgTable('events', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  stadium_id: integer('stadium_id').notNull(),
  title: text('title').notNull(),
  description: text('description'),
  event_type: text('event_type'),
  start_time: timestamp('start_time').notNull(),
  end_time: timestamp('end_time').notNull(),
  expected_attendance: integer('expected_attendance'),
  status: text('status').default('scheduled'),
  created_at: timestamp('created_at').defaultNow(),
  updated_at: timestamp('updated_at').defaultNow(),
})

export const zones = pgTable('zones', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  stadium_id: integer('stadium_id').notNull(),
  zone_name: text('zone_name').notNull(),
  capacity: integer('capacity').notNull(),
  zone_type: text('zone_type'),
  description: text('description'),
  accessibility_info: text('accessibility_info'),
  created_at: timestamp('created_at').defaultNow(),
})

export const facilities = pgTable('facilities', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  stadium_id: integer('stadium_id').notNull(),
  facility_name: text('facility_name').notNull(),
  facility_type: text('facility_type'),
  location_description: text('location_description'),
  accessibility: boolean('accessibility').default(false),
  operating_hours: text('operating_hours'),
  capacity: integer('capacity'),
  current_status: text('current_status').default('open'),
  created_at: timestamp('created_at').defaultNow(),
})

export const crowd_analytics = pgTable('crowd_analytics', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  zone_id: integer('zone_id').notNull(),
  event_id: integer('event_id').notNull(),
  timestamp: timestamp('timestamp').notNull(),
  current_occupancy: integer('current_occupancy').notNull(),
  occupancy_percentage: decimal('occupancy_percentage', { precision: 5, scale: 2 }),
  crowd_density: text('crowd_density'),
  congestion_level: text('congestion_level'),
  estimated_wait_time: integer('estimated_wait_time'),
  flow_rate: decimal('flow_rate', { precision: 10, scale: 2 }),
  created_at: timestamp('created_at').defaultNow(),
})

export const user_sessions = pgTable('user_sessions', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  user_id: text('user_id').notNull(),
  event_id: integer('event_id').notNull(),
  zone_id: integer('zone_id'),
  session_start: timestamp('session_start').defaultNow(),
  session_end: timestamp('session_end'),
  preferences: jsonb('preferences'),
  accessibility_needs: text('accessibility_needs'),
  language_preference: text('language_preference').default('en'),
  created_at: timestamp('created_at').defaultNow(),
})

export const ai_insights = pgTable('ai_insights', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  event_id: integer('event_id').notNull(),
  insight_type: text('insight_type'),
  title: text('title').notNull(),
  description: text('description'),
  recommendation: text('recommendation'),
  priority: text('priority'),
  status: text('status').default('active'),
  generated_at: timestamp('generated_at').defaultNow(),
})
