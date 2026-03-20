// Advanced analytics and sentiment analysis

import { Mention, MonitoringService, SentimentType, MentionSource } from './types';
import { getMentionsByService } from './storage';

export interface SentimentScore {
  score: number; // -1 to 1
  label: SentimentType;
  confidence: number;
}

export interface TrendData {
  date: string;
  value: number;
  change: number;
}

export interface SourceBreakdown {
  source: MentionSource;
  count: number;
  percentage: number;
  sentiment: {
    positive: number;
    neutral: number;
    negative: number;
  };
}

// Sentiment analysis with NLP-like scoring
export function analyzeSentiment(text: string): SentimentScore {
  const positiveWords = [
    'love', 'great', 'excellent', 'amazing', 'awesome', 'fantastic', 'wonderful',
    'perfect', 'best', 'outstanding', 'brilliant', 'incredible', 'superb',
    'recommend', 'impressive', 'exceeded', 'delighted', 'happy', 'pleased'
  ];
  
  const negativeWords = [
    'hate', 'terrible', 'awful', 'horrible', 'worst', 'bad', 'disappointed',
    'frustrating', 'useless', 'waste', 'poor', 'failed', 'broken', 'issues',
    'problems', 'bugs', 'annoying', 'slow', 'expensive', 'overpriced'
  ];
  
  const textLower = text.toLowerCase();
  let score = 0;
  let matchCount = 0;
  
  // Check for positive words
  positiveWords.forEach(word => {
    if (textLower.includes(word)) {
      score += 1;
      matchCount++;
    }
  });
  
  // Check for negative words
  negativeWords.forEach(word => {
    if (textLower.includes(word)) {
      score -= 1;
      matchCount++;
    }
  });
  
  // Normalize score
  const normalizedScore = matchCount > 0 ? score / matchCount : 0;
  
  let label: SentimentType;
  if (normalizedScore > 0.3) label = 'positive';
  else if (normalizedScore < -0.3) label = 'negative';
  else label = 'neutral';
  
  const confidence = Math.min(Math.abs(normalizedScore) + 0.5, 1);
  
  return {
    score: normalizedScore,
    label,
    confidence
  };
}

// Calculate sentiment trends over time
export function calculateSentimentTrend(mentions: Mention[], days: number = 7): TrendData[] {
  const now = new Date();
  const trendData: TrendData[] = [];
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    // Filter mentions for this day
    const dayMentions = mentions.filter(m => {
      const mentionDate = new Date(m.createdAt).toISOString().split('T')[0];
      return mentionDate === dateStr;
    });
    
    // Calculate average sentiment score
    const avgScore = dayMentions.length > 0
      ? dayMentions.reduce((sum, m) => {
          const score = m.sentiment === 'positive' ? 1 : m.sentiment === 'negative' ? -1 : 0;
          return sum + score;
        }, 0) / dayMentions.length
      : 0;
    
    trendData.push({
      date: dateStr,
      value: avgScore,
      change: 0 // Will calculate below
    });
  }
  
  // Calculate day-over-day change
  for (let i = 1; i < trendData.length; i++) {
    trendData[i].change = trendData[i].value - trendData[i - 1].value;
  }
  
  return trendData;
}

// Analyze mentions by source
export function analyzeBySource(mentions: Mention[]): SourceBreakdown[] {
  const sourceMap = new Map<MentionSource, SourceBreakdown>();
  
  mentions.forEach(mention => {
    if (!sourceMap.has(mention.source)) {
      sourceMap.set(mention.source, {
        source: mention.source,
        count: 0,
        percentage: 0,
        sentiment: {
          positive: 0,
          neutral: 0,
          negative: 0
        }
      });
    }
    
    const breakdown = sourceMap.get(mention.source)!;
    breakdown.count++;
    breakdown.sentiment[mention.sentiment]++;
  });
  
  // Calculate percentages
  const total = mentions.length;
  const breakdowns = Array.from(sourceMap.values());
  breakdowns.forEach(b => {
    b.percentage = (b.count / total) * 100;
  });
  
  // Sort by count descending
  return breakdowns.sort((a, b) => b.count - a.count);
}

// Calculate engagement metrics
export function calculateEngagement(mentions: Mention[]) {
  const totalEngagement = mentions.reduce((sum, m) => {
    return sum + m.engagement.likes + m.engagement.shares + m.engagement.comments;
  }, 0);
  
  const avgEngagement = mentions.length > 0 ? totalEngagement / mentions.length : 0;
  
  const topMentions = [...mentions]
    .sort((a, b) => {
      const aTotal = a.engagement.likes + a.engagement.shares + a.engagement.comments;
      const bTotal = b.engagement.likes + b.engagement.shares + b.engagement.comments;
      return bTotal - aTotal;
    })
    .slice(0, 10);
  
  return {
    total: totalEngagement,
    average: Math.round(avgEngagement),
    topMentions
  };
}

// Detect volume spikes
export function detectVolumeSpike(mentions: Mention[], threshold: number = 2): boolean {
  // Group by day
  const mentionsByDay = new Map<string, number>();
  
  mentions.forEach(mention => {
    const day = new Date(mention.createdAt).toISOString().split('T')[0];
    mentionsByDay.set(day, (mentionsByDay.get(day) || 0) + 1);
  });
  
  const counts = Array.from(mentionsByDay.values());
  if (counts.length < 2) return false;
  
  const avg = counts.reduce((sum, c) => sum + c, 0) / counts.length;
  const latest = counts[counts.length - 1];
  
  return latest > avg * threshold;
}

// Generate keyword insights
export function generateKeywordInsights(mentions: Mention[]) {
  const keywordMap = new Map<string, {
    count: number;
    sentiment: { positive: number; neutral: number; negative: number };
    avgEngagement: number;
  }>();
  
  mentions.forEach(mention => {
    if (!keywordMap.has(mention.keyword)) {
      keywordMap.set(mention.keyword, {
        count: 0,
        sentiment: { positive: 0, neutral: 0, negative: 0 },
        avgEngagement: 0
      });
    }
    
    const insight = keywordMap.get(mention.keyword)!;
    insight.count++;
    insight.sentiment[mention.sentiment]++;
    
    const totalEngagement = mention.engagement.likes + mention.engagement.shares + mention.engagement.comments;
    insight.avgEngagement = ((insight.avgEngagement * (insight.count - 1)) + totalEngagement) / insight.count;
  });
  
  return Array.from(keywordMap.entries()).map(([keyword, data]) => ({
    keyword,
    ...data,
    sentimentScore: (data.sentiment.positive - data.sentiment.negative) / data.count
  })).sort((a, b) => b.count - a.count);
}

// Calculate ROI metrics
export function calculateROI(service: MonitoringService, mentions: Mention[]) {
  const costPerMention = service.spent / (service.mentions || 1);
  
  const engagement = calculateEngagement(mentions);
  const costPerEngagement = service.spent / (engagement.total || 1);
  
  const positiveRate = service.mentions > 0 
    ? (service.sentiment.positive / service.mentions) * 100 
    : 0;
  
  return {
    costPerMention: costPerMention.toFixed(2),
    costPerEngagement: costPerEngagement.toFixed(4),
    totalEngagement: engagement.total,
    positiveRate: positiveRate.toFixed(1),
    reach: mentions.length * 150, // Estimated reach multiplier
  };
}

// Generate comparison report
export function generateComparisonReport(services: MonitoringService[]) {
  return services.map(service => {
    const mentions = getMentionsByService(service.id);
    const roi = calculateROI(service, mentions);
    const sourceBreakdown = analyzeBySource(mentions);
    
    return {
      serviceId: service.id,
      serviceName: service.name,
      mentions: service.mentions,
      sentiment: service.sentiment,
      spent: service.spent,
      roi,
      topSource: sourceBreakdown[0]?.source || 'none'
    };
  }).sort((a, b) => b.mentions - a.mentions);
}
