# FIFA 2026 Stadium AI - Quick Start Guide

## 1-Minute Setup

### Step 1: Environment Variables
Add these to your Vercel project settings (or `.env.local` for local development):

```
BETTER_AUTH_SECRET=your-random-secret-here
DATABASE_URL=postgresql://user:password@host/database
```

Generate BETTER_AUTH_SECRET:
```bash
openssl rand -base64 32
```

### Step 2: Install & Run Locally
```bash
# Clone and install
git clone <your-repo>
cd <project>
pnpm install

# Start dev server
pnpm dev
```

### Step 3: Initialize Database
1. Open `http://localhost:3000/setup` in your browser
2. Click **"Initialize Database"** button
3. Wait for success message (30-60 seconds)
4. Click **"Go to Dashboard"** or navigate to `http://localhost:3000/dashboard`

### Step 4: Explore
- **Select a Stadium**: Choose from 5 FIFA 2026 venues
- **Pick an Event**: See upcoming matches
- **View Analytics**: Watch real-time crowd data update every 3 seconds
- **Chat with AI**: Ask the assistant about navigation, facilities, or accessibility
- **Get Insights**: View AI-generated operational recommendations

## What You'll See

### Setup Page
![Setup Interface](setup-page.png)
- Dark theme optimized for stadium environments
- One-click database initialization
- Progress feedback and success messages

### Dashboard Features
1. **Stadium Selector** - Choose from 5 major FIFA 2026 venues
2. **Event Selector** - Pick a specific match
3. **Crowd Analytics** - Real-time occupancy charts for each zone
4. **AI Chatbot** - Ask questions about navigation and facilities
5. **Operational Intelligence** - AI-generated management recommendations

## Key Features to Try

### Real-Time Crowd Data
- Occupancy percentage by zone
- Congestion level indicators (Green/Yellow/Red)
- Wait time estimates
- Flow rate tracking
- Interactive bar chart visualization

### AI Chatbot
Try asking:
- "What facilities are in Zone A?"
- "How do I get to the accessible seating?"
- "Which zones have the shortest wait times?"
- "Where can I find food vendors?"
- "Is this area wheelchair accessible?"

### Operational Intelligence
- Automatic recommendations for crowd management
- Suggestions for opening additional services
- Zone redirection recommendations
- Priority-based alerts for critical situations

## Architecture Overview

```
Real-Time Crowd Data (Updates every 3 seconds)
       ↓
AI Analysis & Insights
       ↓
Fan Dashboard ← → AI Chatbot Assistant
       ↓
Stadium Operations Team
```

## Core Components

| Component | Purpose |
|-----------|---------|
| **Crowd Analytics Display** | Real-time zone occupancy visualization |
| **Stadium Chatbot** | AI-powered Q&A for fans |
| **Insights Display** | Operational recommendations |
| **Stadium Selector** | Choose venue and event |

## API Endpoints

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/stream/crowd-analytics` | GET | Real-time SSE crowd data |
| `/api/chat` | POST | AI chatbot responses |
| `/api/ai/insights` | GET | Operational recommendations |
| `/api/data/stadiums` | GET | Stadium information |
| `/api/data/events` | GET | Event scheduling |

## Database Overview

**7 Tables:**
- `stadiums` - Venue information
- `events` - Match schedules
- `zones` - Stadium subdivisions
- `facilities` - Vendor locations
- `crowd_analytics` - Real-time metrics
- `user_sessions` - Fan preferences
- `ai_insights` - Generated recommendations

**Sample Data:** 5 stadiums, 30+ zones, 10+ facilities per stadium

## Performance

- **Streaming Latency**: <3 seconds
- **API Response**: <200ms
- **AI Response**: 2-3 seconds
- **Database**: Optimized for high-frequency inserts

## Common Issues & Solutions

### Issue: "Database connection refused"
**Solution**: Verify `DATABASE_URL` is correct and database is running

### Issue: "BETTER_AUTH_SECRET missing"
**Solution**: Generate with `openssl rand -base64 32` and add to environment

### Issue: "Real-time data not updating"
**Solution**: Check browser DevTools Network tab for SSE connection; refresh page

### Issue: "Chatbot not responding"
**Solution**: Verify Vercel AI Gateway is accessible; check console for errors

### Issue: "Setup page shows error"
**Solution**: Ensure database tables are created; check permissions

## Development Tips

### Add More Stadiums
Edit `/app/actions/seed.ts` and add to `STADIUMS_DATA` array, then re-run setup

### Customize Crowd Data
Modify `/app/api/stream/crowd-analytics/route.ts` simulation logic

### Change AI Model
Update model string in `/app/api/chat/route.ts` (e.g., `anthropic/claude-3-5-sonnet`)

### Adjust Update Frequency
Change interval in `use-crowd-analytics.ts` hook (currently 3000ms)

## Deployment Checklist

- [ ] Environment variables set in Vercel
- [ ] Database initialized with data
- [ ] Setup page accessible at `/setup`
- [ ] Dashboard accessible at `/dashboard`
- [ ] Real-time updates working
- [ ] AI chatbot responding
- [ ] Build completed successfully
- [ ] No console errors

## Next Steps

1. **Understand the Code**: Read IMPLEMENTATION_SUMMARY.md
2. **Deploy to Vercel**: Connect your GitHub repo
3. **Customize**: Modify stadiums, events, and facilities
4. **Monitor**: Check Vercel Analytics dashboard
5. **Scale**: Increase database compute as needed

## Documentation

- **README.md** - Full feature overview
- **IMPLEMENTATION_SUMMARY.md** - Technical details
- **DEPLOYMENT.md** - Production deployment guide
- **This file** - Quick start instructions

## Support

- Check README.md for detailed feature documentation
- Review IMPLEMENTATION_SUMMARY.md for architecture details
- See DEPLOYMENT.md for production guidance
- Check `/app/api` folder for endpoint examples

## Pro Tips

💡 **Real-Time Streaming**: Open browser DevTools Network tab to see SSE messages flowing in

💡 **AI Context**: Provide stadium info to the chatbot for better responses

💡 **Performance**: Use database query analysis to optimize crowd analytics queries

💡 **Accessibility**: Test keyboard navigation throughout the interface

💡 **Mobile**: Resize browser to test responsive design at different breakpoints

---

**Ready to go live?** See DEPLOYMENT.md for production deployment steps.

**Questions?** Refer to the architecture and API documentation in the other markdown files.
