# SMT Monitor - Backend System Documentation

## Overview

SMT Monitor is a fully functional media monitoring, social listening, and competitor analysis platform with a complete frontend-based backend simulation system.

## Architecture

### Core Components

1. **Type System** (`/src/lib/types.ts`)
   - Comprehensive TypeScript interfaces for all data models
   - User, Agency, Client, MonitoringService, Mention, Alert, Keyword types
   - Support for both single users and multi-client agencies

2. **Storage Layer** (`/src/lib/storage.ts`)
   - LocalStorage-based persistence
   - CRUD operations for all entities
   - Automatic date parsing and serialization
   - Data isolation by user/agency

3. **Monitoring Engine** (`/src/lib/monitoringEngine.ts`)
   - Real-time monitoring simulation
   - Automatic mention generation every 30 seconds
   - Budget tracking and enforcement
   - Alert generation system
   - Service lifecycle management

4. **Analytics Engine** (`/src/lib/analytics.ts`)
   - NLP-based sentiment analysis
   - Trend detection and calculation
   - Source breakdown analysis
   - Engagement metrics
   - Volume spike detection
   - Keyword insights generation
   - ROI calculations

5. **Budget Tracking** (`/src/lib/budgetTracking.ts`)
   - Facebook Ads-style budget management
   - Daily and total budget types
   - Spend projection and forecasting
   - Budget alerts (warning at 80%, critical at 90%)
   - Cost efficiency calculations
   - Budget recommendations

6. **Reporting System** (`/src/lib/reporting.ts`)
   - Service report generation
   - Client reports with multi-service aggregation
   - CSV export functionality
   - HTML report generation
   - JSON export
   - Executive summaries

7. **Mock Data Generator** (`/src/lib/mockData.ts`)
   - Realistic mention generation
   - Multi-source simulation (Twitter, LinkedIn, Reddit, News, etc.)
   - Sentiment-aware content templates
   - Engagement metrics simulation
   - Location and language data

## Features

### 1. Monitoring Services

**Create a Service:**
```typescript
const service: MonitoringService = {
  id: 'service_123',
  userId: 'user_456',
  clientId: 'client_789', // Optional, for agencies
  agencyId: 'agency_101', // Optional, for agencies
  name: 'Brand Monitoring',
  description: 'Track brand mentions',
  keywords: ['MyBrand', 'Product', '@company'],
  status: 'active',
  budgetType: 'daily', // or 'total'
  budgetAmount: 50,
  spent: 0,
  duration: 30,
  startDate: new Date(),
  endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  createdAt: new Date(),
  mentions: 0,
  sentiment: { positive: 0, neutral: 0, negative: 0 }
};
```

**Budget Types:**
- `daily`: Daily budget cap (like Facebook Ads daily budget)
- `total`: Total campaign budget (like Facebook Ads lifetime budget)

**Service Status:**
- `active`: Service is running and monitoring
- `paused`: Manually paused by user
- `completed`: End date reached
- `budget_reached`: Budget limit reached, auto-paused

### 2. Real-Time Monitoring

The monitoring engine automatically:
- Checks all active services every 30 seconds
- Generates 1-3 new mentions per check (30% chance)
- Updates keyword statistics
- Tracks budget spend (cost per mention)
- Generates alerts for negative sentiment
- Pauses services when budget is reached
- Completes services when end date is reached

**Mention Generation:**
- Sources: Twitter, LinkedIn, Reddit, News, Blog, Forum, Instagram, Facebook, YouTube
- Sentiment: 70% positive, 15% negative, 15% neutral
- Includes: Author, content, engagement metrics, location, language
- Historical mentions generated on service creation (5-15 per keyword)

### 3. Sentiment Analysis

Advanced sentiment scoring:
```typescript
analyzeSentiment(text: string): SentimentScore {
  score: -1 to 1 (negative to positive)
  label: 'positive' | 'neutral' | 'negative'
  confidence: 0 to 1
}
```

Uses keyword matching with positive/negative word dictionaries.

### 4. Budget Management

**Budget Tracking:**
- Real-time spend tracking
- Cost per mention calculation
- Budget usage percentage
- Daily spend breakdown
- Projected completion date

**Alerts:**
- 75% usage: Warning
- 90% usage: Critical warning
- 100% usage: Service auto-paused

**Projections:**
```typescript
projectSpending(service): {
  projectedDailySpend: number
  projectedTotalSpend: number
  projectedCompletionDate: Date
  onTrack: boolean
}
```

### 5. Analytics & Insights

**Available Analytics:**
- Sentiment trends over time
- Source breakdown with percentages
- Engagement metrics (total, average, top mentions)
- Keyword performance insights
- Volume spike detection
- ROI calculations

**Metrics:**
- Cost per mention
- Cost per engagement
- Positive sentiment rate
- Estimated reach
- Top performing keywords
- Source distribution

### 6. Multi-Client Management (Agencies)

**Features:**
- Unlimited clients per agency
- Client-specific services
- Aggregated reporting across clients
- Client budget tracking
- Client performance comparison

**Client Model:**
```typescript
interface Client {
  id: string
  agencyId: string
  name: string
  email: string
  industry?: string
  status: 'active' | 'inactive'
  totalServices: number
  totalSpent: number
}
```

### 7. Alerts System

**Alert Types:**
- `new_mention`: New mention detected
- `sentiment_spike`: Negative sentiment spike
- `budget_warning`: Budget threshold reached
- `service_complete`: Service ended
- `volume_spike`: Unusual volume increase

**Severity Levels:**
- `info`: Informational
- `warning`: Requires attention
- `critical`: Immediate action needed

### 8. Reporting

**Export Formats:**
- CSV: Mention data export
- JSON: Full data export
- HTML: Formatted report with charts

**Report Types:**
- Service Report: Single service analysis
- Client Report: Multi-service client report
- Executive Summary: High-level overview

## React Hooks

### useServices
```typescript
const {
  services,
  loading,
  createService,
  updateService,
  deleteService,
  refresh
} = useServices(userId, clientId, agencyId);
```

### useMentions
```typescript
const {
  mentions,
  loading,
  markAsRead,
  toggleFlag,
  refresh
} = useMentions(serviceId);
```

### useAlerts
```typescript
const {
  alerts,
  loading,
  unreadCount,
  markAsRead,
  markAllRead,
  refresh
} = useAlerts(userId);
```

### useKeywords
```typescript
const {
  keywords,
  loading,
  refresh
} = useKeywords(serviceId);
```

### useClients (Agency only)
```typescript
const {
  clients,
  loading,
  createClient,
  updateClient,
  deleteClient,
  refresh
} = useClients(agencyId);
```

### useAnalytics
```typescript
const {
  analytics,
  loading
} = useAnalytics(serviceId, days);
```

### useDashboardStats
```typescript
const stats = useDashboardStats(userId, agencyId);
// Returns: totalServices, activeServices, totalMentions, totalSpent, avgSentiment
```

## Data Flow

### Service Creation Flow

1. User creates service with keywords and budget
2. Service saved to storage
3. `monitoringEngine.initializeService()` called
4. Keywords created as individual records
5. 5-15 historical mentions generated per keyword
6. Service statistics updated
7. Monitoring begins automatically

### Monitoring Flow

1. Engine checks every 30 seconds
2. For each active service:
   - Check budget (auto-pause if reached)
   - Check duration (complete if end date reached)
   - Generate new mentions (30% chance)
   - Update keyword statistics
   - Update service statistics
   - Increment spend
   - Generate alerts if needed

### Alert Flow

1. Event occurs (new mention, budget threshold, etc.)
2. Alert created with type, severity, message
3. Alert saved to storage
4. User sees alert in dashboard
5. User can mark as read

## Storage Structure

All data persists in localStorage with these keys:

- `smt_current_user`: Current logged-in user
- `smt_users`: All user accounts
- `smt_agencies`: All agencies
- `smt_clients`: All clients
- `smt_services`: All monitoring services
- `smt_keywords`: All keywords
- `smt_mentions`: All mentions
- `smt_alerts`: All alerts

## Demo Data

Demo data automatically initializes on first load:

**Single User:**
- Email: demo@example.com
- 1 active service with 3 keywords
- Historical mentions pre-generated

**Agency User:**
- Email: agency@example.com
- Agency: Demo Agency
- 3 demo clients
- 3 active services (one per client)
- Full monitoring and analytics

## Performance Considerations

### Optimization Strategies

1. **Mention Limit**: Consider limiting stored mentions to last 10,000
2. **Refresh Intervals**: 
   - Services: 10 seconds
   - Mentions: 5 seconds
   - Alerts: 5 seconds
3. **Lazy Loading**: Load mentions in batches
4. **Index Management**: Use Maps for fast lookups

### Memory Management

- Mentions are prepended (newest first)
- Old mentions should be archived after 90 days
- Storage cleanup utility available: `clearAllData()`

## Cost Calculation

Simulated cost per mention:
- Daily budget: `budgetAmount / 100` (assumes ~100 mentions/day)
- Total budget: `budgetAmount / 1000` (assumes ~1000 total mentions)

Actual cost calculated per mention generation:
```typescript
const costPerMention = budgetType === 'daily' 
  ? (budgetAmount / 100)
  : (budgetAmount / 1000);
  
service.spent += costPerMention;
```

## Real-Time Updates

All hooks include auto-refresh intervals:
- Services refresh every 10 seconds
- Mentions refresh every 5 seconds
- Alerts refresh every 5 seconds
- Monitoring engine runs every 30 seconds

This creates a real-time feel with automatic updates.

## Extending the System

### Adding New Sources

Edit `/src/lib/types.ts`:
```typescript
export type MentionSource = 
  | 'twitter' 
  | 'linkedin' 
  | 'your_new_source';
```

Update `/src/lib/mockData.ts`:
```typescript
const sources: MentionSource[] = [
  'twitter', 
  'linkedin', 
  'your_new_source'
];
```

### Custom Analytics

Add to `/src/lib/analytics.ts`:
```typescript
export function customAnalysis(mentions: Mention[]) {
  // Your custom logic
}
```

### Additional Alert Types

Add to `/src/lib/types.ts`:
```typescript
type: 'new_mention' | 'your_alert_type'
```

## Testing

### Manual Testing

1. Create a service with small budget ($10)
2. Watch real-time mention generation
3. Verify budget tracking
4. Test alert generation
5. Export reports

### Data Reset

To reset all data:
```typescript
import { clearAllData } from '../lib/storage';
clearAllData();
```

Then reload the page.

## Production Considerations

For a production system, you would replace:

1. **LocalStorage** → Supabase/PostgreSQL database
2. **Mock mentions** → Real API integrations (Twitter, Reddit, News APIs)
3. **Sentiment analysis** → Cloud NLP service (AWS Comprehend, Google NLP)
4. **Client-side engine** → Server-side background jobs
5. **Auto-login** → Full authentication system
6. **Simulated costs** → Real billing integration

## API Integration Points

Where real APIs would be integrated:

### Social Media APIs
- Twitter API v2 (mentions, streaming)
- Reddit API (subreddit search)
- LinkedIn API (company mentions)
- Facebook Graph API
- Instagram Graph API

### News & Media APIs
- NewsAPI.org
- Google News API
- Bing News Search API

### NLP Services
- AWS Comprehend (sentiment)
- Google Cloud Natural Language
- Azure Text Analytics

### Notification Services
- SendGrid (email alerts)
- Twilio (SMS alerts)
- Slack Webhooks

## License & Usage

This is a demonstration system for SMT Monitor. For production use:
- Replace mock data with real APIs
- Implement proper authentication
- Add rate limiting
- Implement proper error handling
- Add data validation
- Use a real database
- Implement proper security measures

## Support

For questions or issues with the backend system, refer to:
- Type definitions: `/src/lib/types.ts`
- Storage operations: `/src/lib/storage.ts`
- Monitoring logic: `/src/lib/monitoringEngine.ts`
- React hooks: `/src/hooks/useMonitoring.ts`
