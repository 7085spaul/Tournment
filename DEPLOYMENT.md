# Deployment Guide - FIFA 2026 Stadium AI

## Quick Start on Vercel

### Step 1: Connect Repository
1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click "New Project"
3. Import this repository from GitHub
4. Vercel will auto-detect Next.js

### Step 2: Environment Variables
In Vercel Project Settings → Environment Variables, add:

```
BETTER_AUTH_SECRET=<your-secret-key>
DATABASE_URL=<your-neon-connection-string>
```

Generate BETTER_AUTH_SECRET:
```bash
openssl rand -base64 32
```

### Step 3: Deploy
```bash
git push origin main
```
Vercel will automatically:
- Install dependencies
- Build the Next.js app
- Deploy to Edge Network
- Enable automatic deployments on future pushes

## Database Setup

### Neon PostgreSQL Setup
1. Create a Neon project at [neon.tech](https://neon.tech)
2. Get your connection string
3. Add to Vercel environment variables as `DATABASE_URL`

### Initialize Database
After deployment:
1. Visit `https://your-domain.vercel.app/setup`
2. Click "Initialize Database"
3. Wait for seed completion
4. Navigate to `/dashboard`

## Production Considerations

### Environment Configuration
```
NODE_ENV=production
VERCEL_ENV=production
```

### Database Scaling
- **Read Replicas**: Enable for better performance
- **Connection Pooling**: Use Neon's built-in pooling
- **Backup Strategy**: Daily automated backups via Neon

### Performance
- **CDN Caching**: Static assets cached globally
- **Streaming**: Real-time crowd data optimized with SSE
- **API Response Time**: <200ms average with database indexes

### Security
- **HTTPS Only**: Automatic SSL certificates
- **CORS**: Configured for your Vercel domain
- **Rate Limiting**: Implement for `/api/chat` and `/api/ai/insights`
- **Environment Secrets**: Never committed to repository

## Monitoring

### Vercel Analytics
- Function duration
- Edge requests
- Error rates
- Deploy status

### Application Monitoring
Add to your deployment:
```typescript
// In app/layout.tsx
import { Analytics } from '@vercel/analytics/next'

// Already included in production builds
```

### Database Monitoring
Via Neon dashboard:
- Query performance
- Connection pool status
- Data size
- Backup status

## Scaling Strategies

### Handling Peak Load
1. **Database**: Increase compute resources during match events
2. **API**: Use Vercel's automatic scaling (no configuration needed)
3. **Real-Time**: SSE scales efficiently up to thousands of concurrent connections
4. **Caching**: Increase cache TTL for stable data

### Typical Load Pattern
- Pre-event: 100-500 concurrent users
- During match: 1,000-5,000 concurrent users
- Post-event: 100-200 concurrent users

**Estimated Monthly Costs** (AWS/Vercel pricing):
- Vercel: ~$50-200 (serverless + bandwidth)
- Neon: ~$50-300 (compute + storage)
- AI Gateway: ~$20-100 (based on chat/insights volume)

## Troubleshooting

### 502 Bad Gateway
- Check database connection
- Verify `DATABASE_URL` is correct
- Check Neon compute status

### Real-Time Data Not Updating
- Verify SSE endpoint is accessible
- Check browser network tab
- Ensure EventSource isn't blocked by CORS

### Chat Not Working
- Verify AI Gateway credentials
- Check OpenAI API limits
- Review API key permissions

### Database Connection Issues
```bash
# Test connection locally
psql $DATABASE_URL -c "SELECT version();"
```

## Custom Domain

1. In Vercel Project Settings → Domains
2. Add your custom domain
3. Update DNS records (Vercel provides instructions)
4. Wait for SSL certificate (usually <1 minute)

## Continuous Deployment

### GitHub Integration
- **Branch**: `main` auto-deploys to production
- **Pull Requests**: Get preview URLs for testing
- **Rollback**: Instant previous version deployment

### Manual Rollback
```bash
# In Vercel Dashboard → Deployments
# Click on previous deployment
# Click "Promote to Production"
```

## Backup & Recovery

### Database Backups
- Neon provides automatic daily backups
- Point-in-time recovery available
- Manual snapshot creation via Neon dashboard

### Code Recovery
- All changes tracked in Git
- Vercel keeps last 100 deployments
- Branch protection on main recommended

## API Limits

Configure rate limiting for production:

```typescript
// app/api/middleware.ts
import { Ratelimit } from '@vercel/kv'

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, '1 h'),
})
```

## Monitoring Queries

### Database Query Performance
```sql
-- Find slow queries
SELECT 
  query,
  mean_time,
  calls
FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 10;
```

### Connection Pool Status
```sql
-- Check active connections
SELECT count(*) FROM pg_stat_activity;
```

## Post-Deployment Checklist

- [ ] Environment variables set
- [ ] Database initialized
- [ ] Setup page seeded data successfully
- [ ] Dashboard displays crowd data
- [ ] Chatbot responds to queries
- [ ] Real-time updates working (3-second intervals)
- [ ] SSL certificate active
- [ ] Custom domain (if applicable) configured
- [ ] Analytics enabled
- [ ] Monitoring alerts configured

## Support

- **Vercel Docs**: https://vercel.com/docs
- **Neon Support**: https://neon.tech/support
- **AI SDK Issues**: https://github.com/vercel/ai/issues

## FAQ

**Q: How long does deployment take?**
A: Usually 2-3 minutes from push to live URL.

**Q: Can I scale to handle 10,000 concurrent users?**
A: Yes, but you'll need to increase database compute. Estimated cost: $500-1000/month.

**Q: How do I update the stadium data?**
A: Modify `/app/actions/seed.ts` and re-run the setup page, or update directly via database.

**Q: Is this production-ready?**
A: This is a demo/showcase. For production events, add: authentication system, admin dashboard, user management, detailed error handling, comprehensive logging.
