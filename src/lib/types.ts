// Core Types for SMT Monitor

export type UserType = 'individual' | 'enterprise' | 'agency';

export type ServiceStatus = 'active' | 'paused' | 'completed' | 'budget_reached';

export type BudgetType = 'daily' | 'total';

export type MonitoringMode = 'instant' | 'automated' | 'press-coverage';

export type SentimentType = 'positive' | 'neutral' | 'negative';

export type MentionSource = 'twitter' | 'linkedin' | 'reddit' | 'news' | 'blog' | 'forum' | 'instagram' | 'facebook' | 'youtube';

export interface User {
  id: string;
  email: string;
  name: string;
  userType: UserType;
  agencyId?: string;
  phone?: string;
  organization?: string;
  createdAt: Date;
}

export interface Agency {
  id: string;
  name: string;
  logo?: string;
  createdAt: Date;
  ownerId: string;
}

export interface Client {
  id: string;
  agencyId: string;
  name: string;
  email: string;
  industry?: string;
  logo?: string;
  status: 'active' | 'inactive';
  createdAt: Date;
  totalServices: number;
  totalSpent: number;
}

export interface MonitoringService {
  id: string;
  userId: string;
  clientId?: string; // For agency clients
  agencyId?: string;
  name: string;
  description?: string;
  keywords: string[];
  status: ServiceStatus;
  budgetType: BudgetType;
  monitoringMode?: MonitoringMode; // instant, automated, or press-coverage
  budgetAmount: number;
  spent: number;
  duration?: number; // in days
  startDate: Date;
  endDate?: Date;
  createdAt: Date;
  mentions: number;
  sentiment: {
    positive: number;
    neutral: number;
    negative: number;
  };
}

export interface Keyword {
  id: string;
  serviceId: string;
  keyword: string;
  mentions: number;
  sentiment: {
    positive: number;
    neutral: number;
    negative: number;
  };
  createdAt: Date;
}

export interface Mention {
  id: string;
  serviceId: string;
  keywordId: string;
  keyword: string;
  source: MentionSource;
  author: string;
  authorAvatar?: string;
  content: string;
  url: string;
  sentiment: SentimentType;
  engagement: {
    likes: number;
    shares: number;
    comments: number;
  };
  location?: string;
  language: string;
  createdAt: Date;
  isRead: boolean;
  isFlagged: boolean;
}

export interface Alert {
  id: string;
  userId: string;
  serviceId: string;
  mentionId?: string;
  type: 'new_mention' | 'sentiment_spike' | 'budget_warning' | 'service_complete' | 'volume_spike';
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'critical';
  isRead: boolean;
  createdAt: Date;
}

export interface Analytics {
  serviceId: string;
  period: 'day' | 'week' | 'month';
  data: {
    date: string;
    mentions: number;
    sentiment: {
      positive: number;
      neutral: number;
      negative: number;
    };
    sources: {
      [key in MentionSource]?: number;
    };
    engagement: {
      total: number;
      average: number;
    };
  }[];
}

export interface BudgetTracking {
  serviceId: string;
  dailySpend: { date: string; amount: number }[];
  totalSpent: number;
  remaining: number;
  projectedCompletion?: Date;
}