# FIFA 2026 Stadium AI - Real-Time Crowd Management Solution

A GenAI-enabled platform that enhances stadium operations and the overall tournament experience for fans at FIFA World Cup 2026. The solution leverages real-time analytics, AI-powered chatbot assistance, and predictive intelligence to optimize crowd flow, navigation, and accessibility.

## Features

### Real-Time Crowd Analytics
- **Live Zone Occupancy Tracking**: Monitor crowd levels by stadium zone with 3-second updates
- **Congestion Level Detection**: Identify critical, moderate, and normal congestion zones
- **Wait Time Estimates**: Predict queuing times based on current occupancy and flow rates
- **Flow Rate Monitoring**: Track pedestrian movement through different areas of the stadium

### AI Chatbot Assistant
- **Navigation Guidance**: Help fans find specific sections, facilities, and accessible routes
- **Real-Time Information**: Answer questions about events, facilities, operating hours, and accessibility
- **Facility Finder**: Locate restrooms, food vendors, medical stations, information desks, and merchandise
- **Accessibility Support**: Provide tailored information for visitors with accessibility needs
- **Multilingual Ready**: Framework supports multiple languages for international audiences

### Operational Intelligence
- **AI-Powered Insights**: Generate real-time recommendations for crowd management
- **Predictive Recommendations**: Suggest zone redirections, additional service activation, and proactive interventions
- **Historical Analysis**: Learn from crowd patterns to improve future event management
- **Dashboard Analytics**: Visualize occupancy trends with interactive charts and metrics

### Mobile-Responsive Design
- **Optimized for On-Site Use**: Dark theme suitable for outdoor stadium environments
- **Real-Time Updates**: Live streaming of crowd data without page reloads
- **Intuitive Interface**: Simple stadium and event selection with one-click access to analytics

## Architecture

### Technology Stack

**Frontend**
- Next.js 16 (App Router)
- React 19 with TailwindCSS
- Recharts for data visualization
- Lucide React for icons
- Server-Sent Events (SSE) for real-time streaming

**Backend**
- Node.js with Next.js API Routes
- Vercel AI SDK for GenAI integration
- Server Actions for data operations

**Database**
- Neon PostgreSQL
- Drizzle ORM for type-safe queries
- Better Auth for authentication

**AI & LLMs**
- Vercel AI Gateway with OpenAI/GPT-4o-mini
- Real-time text generation for chatbot and insights
- Contextual prompt engineering for stadium operations

### Data Flow

```
Stadium Selection
    ↓
Event Selection
    ↓
Real-Time Crowd Data Stream (SSE)
    ↓
AI Insights Generation
    ↓
Dashboard Display + AI Chat
```

## Project Structure

```
app/
├── layout.tsx                 # Root layout with dark theme
├── page.tsx                   # Redirects to setup
├── setup/page.tsx             # Database initialization page
├── dashboard/page.tsx         # Main fan dashboard
├── api/
│   ├── stream/crowd-analytics/route.ts  # SSE real-time streaming
│   ├── chat/route.ts          # AI chatbot endpoint
│   ├── ai/insights/route.ts   # AI insights generation
│   └── data/
│       ├── stadiums/route.ts  # Stadium data API
│       └── events/route.ts    # Event data API
└── actions/seed.ts            # Database seeding

components/
├── crowd-analytics-display.tsx    # Real-time crowd visualization
├── stadium-chatbot.tsx            # AI chat interface
├── stadium-selector.tsx           # Stadium/event selection
├── insights-display.tsx           # AI recommendations display
└── auth-form.tsx                  # Authentication form

hooks/
├── use-crowd-analytics.ts     # SSE streaming hook
└── use-stadium-chat.ts        # Chat hook

lib/
├── auth.ts                    # Better Auth configuration
├── auth-client.ts             # Client-side auth
└── db/
    ├── index.ts               # Drizzle client
    └── schema.ts              # Database schema
```

## Database Schema

### Core Tables

**stadiums**
- Stadium information: name, capacity, location, accessibility features

**events**
- Match scheduling with expected attendance and status

**zones**
- Stadium subdivisions for crowd management (seating areas, standing areas, etc.)

**facilities**
- Vendor locations: food courts, restrooms, medical stations, info desks

**crowd_analytics**
- Real-time metrics: occupancy, congestion level, wait times, flow rates (updated every 3 seconds)

**user_sessions**
- Fan session tracking: preferences, accessibility needs, language

**ai_insights**
- Generated recommendations for operational staff

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL (Neon)
- Environment variables configured (BETTER_AUTH_SECRET, DATABASE_URL)

### Installation

1. **Install Dependencies**
   ```bash
   pnpm install
   ```

2. **Set Up Environment Variables**
   ```bash
   # In project settings, add:
   BETTER_AUTH_SECRET=<random-32-char-string>  # Generate with: openssl rand -base64 32
   DATABASE_URL=<neon-connection-string>
   ```

3. **Initialize Database**
   ```bash
   pnpm dev
   # Visit http://localhost:3000/setup
   # Click "Initialize Database"
   ```

4. **Access Dashboard**
   - Navigate to http://localhost:3000/dashboard
   - Select a stadium and event
   - View real-time crowd analytics and chat with AI assistant

## Real-Time Streaming

The solution uses Server-Sent Events (SSE) for continuous real-time crowd data streaming:

- **Endpoint**: `/api/stream/crowd-analytics?eventId={eventId}&stadiumId={stadiumId}`
- **Update Frequency**: Every 3 seconds
- **Data Format**: JSON with zone-specific metrics
- **Connection Type**: HTTP long-polling with automatic reconnection

## AI Integration

### Chatbot Endpoint
- **Route**: POST `/api/chat`
- **Features**: Context-aware responses with stadium information
- **Streaming**: Supports both streaming and non-streaming responses
- **Model**: OpenAI GPT-4o-mini via Vercel AI Gateway

### Insights Endpoint
- **Route**: GET `/api/ai/insights?eventId={eventId}&stadiumId={stadiumId}`
- **Function**: Generates operational recommendations based on crowd data
- **Refresh Rate**: Every 5 minutes
- **Storage**: Saves insights to database for historical analysis

## Performance Optimizations

- **Real-time Streaming**: SSE reduces latency to <3 seconds for crowd updates
- **Efficient Caching**: API responses cached with appropriate TTLs
- **Database Indexes**: Optimized queries for crowd analytics lookups
- **Client-Side Hooks**: React hooks manage state and reconnection logic
- **Dark Theme**: Reduces eye strain for outdoor stadium environment

## Accessibility Features

- **WCAG 2.1 Compliant**: Semantic HTML and ARIA labels
- **Keyboard Navigation**: Full keyboard support for all interfaces
- **Color Contrast**: High contrast dark theme optimized for readability
- **Screen Reader Support**: Alt text and descriptive labels throughout
- **Accessible Data**: Zone accessibility information prominently displayed

## Security

- **Authentication**: Better Auth with email/password and session management
- **Database Scoping**: Per-user data isolation via user_id columns
- **API Protection**: Server-side validation and error handling
- **Environment Secrets**: Sensitive data in environment variables only
- **HTTPS**: Enforced in production

## Future Enhancements

- **Predictive Models**: ML-based crowd flow forecasting
- **Mobile App**: Native iOS/Android with offline support
- **Wheelchair Accessibility**: Real-time accessible route recommendations
- **Sustainability Metrics**: Carbon footprint and waste tracking
- **Staff Dashboard**: Detailed operational controls for stadium management
- **Multi-Language Support**: Full internationalization (i18n)
- **Push Notifications**: Real-time alerts for high-priority events
- **Crowd Sentiment**: Social media monitoring for event atmosphere
- **Parking Integration**: Live parking availability and guidance
- **Transportation Optimization**: Real-time public transit recommendations

## Testing & Deployment

### Local Development
```bash
pnpm dev
```

### Production Build
```bash
pnpm build
pnpm start
```

### Deployment to Vercel
```bash
# Connect repository to Vercel
# Automatic deployments on git push
```

## Contributing

This solution demonstrates best practices for:
- Real-time data streaming with Server-Sent Events
- GenAI integration for conversational and analytical tasks
- Responsive design for diverse device environments
- Type-safe database operations with Drizzle ORM
- Modern React patterns with Server Components

## License

Created as a GenAI showcase for FIFA World Cup 2026 stadium operations.

## Support

For questions or issues, refer to:
- [Vercel AI SDK Documentation](https://sdk.vercel.ai)
- [Next.js Documentation](https://nextjs.org)
- [Neon PostgreSQL](https://neon.tech)
- [Better Auth Documentation](https://www.better-auth.com)
