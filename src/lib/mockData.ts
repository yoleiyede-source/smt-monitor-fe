// Mock data generators for realistic monitoring simulation

import { Mention, MentionSource, SentimentType } from './types';

const sources: MentionSource[] = ['twitter', 'linkedin', 'reddit', 'news', 'blog', 'forum', 'instagram', 'facebook', 'youtube'];

const sampleAuthors = [
  'Sarah Johnson', 'Michael Chen', 'Emily Rodriguez', 'David Kim', 'Jessica Taylor',
  'Robert Anderson', 'Maria Garcia', 'James Wilson', 'Lisa Brown', 'Kevin Martinez',
  'Amanda Lee', 'Christopher Davis', 'Nicole Thompson', 'Daniel White', 'Michelle Harris'
];

const sampleContent = {
  positive: [
    "Just discovered {keyword} and I'm absolutely blown away! This is exactly what I needed.",
    "Can't recommend {keyword} enough. Game changer for our team!",
    "{keyword} has completely transformed how we work. Incredible product!",
    "Best investment we made this year. {keyword} delivers on every promise.",
    "Amazing experience with {keyword}. Customer service is top-notch!",
    "{keyword} is setting new standards in the industry. Impressive!",
    "Love how {keyword} makes everything so much easier. Highly recommend!",
    "Outstanding results with {keyword}. Exceeded all our expectations!",
  ],
  neutral: [
    "Checking out {keyword} for our upcoming project. Looks interesting.",
    "Has anyone tried {keyword}? Looking for reviews and experiences.",
    "Considering {keyword} as an option. Would appreciate some feedback.",
    "Just started using {keyword}. Still learning the features.",
    "{keyword} seems to be gaining traction. Keeping an eye on this.",
    "Attended a webinar about {keyword} today. Some good insights.",
    "Reading up on {keyword} and similar solutions. Doing research.",
  ],
  negative: [
    "Really disappointed with {keyword}. Not what I expected at all.",
    "Having major issues with {keyword}. Support is not responsive.",
    "{keyword} pricing is way too high for what it offers.",
    "Frustrated with {keyword}. The features don't work as advertised.",
    "Would not recommend {keyword}. Better alternatives available.",
    "Cancelling our {keyword} subscription. Too many bugs and issues.",
    "{keyword} needs serious improvements before I can recommend it.",
  ]
};

const locations = [
  'New York, USA', 'London, UK', 'San Francisco, USA', 'Toronto, Canada',
  'Sydney, Australia', 'Berlin, Germany', 'Tokyo, Japan', 'Singapore',
  'Paris, France', 'Mumbai, India', 'São Paulo, Brazil', 'Dubai, UAE'
];

const languages = ['en', 'en-US', 'en-GB', 'en-AU'];

export function generateMockMention(serviceId: string, keywordId: string, keyword: string): Mention {
  const sentiment: SentimentType = Math.random() > 0.7 ? (Math.random() > 0.5 ? 'positive' : 'negative') : (Math.random() > 0.15 ? 'positive' : 'neutral');
  const source = sources[Math.floor(Math.random() * sources.length)];
  const author = sampleAuthors[Math.floor(Math.random() * sampleAuthors.length)];
  
  const contentTemplates = sampleContent[sentiment];
  const content = contentTemplates[Math.floor(Math.random() * contentTemplates.length)].replace('{keyword}', keyword);
  
  return {
    id: `mention_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    serviceId,
    keywordId,
    keyword,
    source,
    author,
    authorAvatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${author}`,
    content,
    url: `https://${source}.com/post/${Math.random().toString(36).substr(2, 9)}`,
    sentiment,
    engagement: {
      likes: Math.floor(Math.random() * 500),
      shares: Math.floor(Math.random() * 100),
      comments: Math.floor(Math.random() * 50)
    },
    location: Math.random() > 0.3 ? locations[Math.floor(Math.random() * locations.length)] : undefined,
    language: languages[Math.floor(Math.random() * languages.length)],
    createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
    isRead: false,
    isFlagged: false
  };
}

export function generateMentionBatch(serviceId: string, keywordId: string, keyword: string, count: number): Mention[] {
  return Array.from({ length: count }, () => generateMockMention(serviceId, keywordId, keyword));
}

export function calculateSentiment(mentions: Mention[]) {
  const positive = mentions.filter(m => m.sentiment === 'positive').length;
  const neutral = mentions.filter(m => m.sentiment === 'neutral').length;
  const negative = mentions.filter(m => m.sentiment === 'negative').length;
  
  return { positive, neutral, negative };
}

export function generateAnalyticsData(days: number) {
  const data = [];
  const now = new Date();
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    
    const mentions = Math.floor(Math.random() * 100) + 20;
    const positivePercent = 0.6 + (Math.random() * 0.3);
    const negativePercent = 0.05 + (Math.random() * 0.15);
    
    data.push({
      date: date.toISOString().split('T')[0],
      mentions,
      sentiment: {
        positive: Math.floor(mentions * positivePercent),
        neutral: Math.floor(mentions * (1 - positivePercent - negativePercent)),
        negative: Math.floor(mentions * negativePercent)
      },
      sources: {
        twitter: Math.floor(mentions * 0.4),
        linkedin: Math.floor(mentions * 0.2),
        reddit: Math.floor(mentions * 0.15),
        news: Math.floor(mentions * 0.15),
        blog: Math.floor(mentions * 0.1)
      },
      engagement: {
        total: Math.floor(mentions * (50 + Math.random() * 100)),
        average: 50 + Math.floor(Math.random() * 100)
      }
    });
  }
  
  return data;
}
