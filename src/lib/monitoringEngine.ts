// Core monitoring engine - simulates real-time monitoring

import { MonitoringService, Alert, Keyword, Mention } from './types';
import {
  getAllServices,
  saveService,
  getKeywordsByService,
  saveKeyword,
  saveMention,
  saveAlert,
  getCurrentUser,
  getServiceById
} from './storage';
import { generateMockMention, calculateSentiment } from './mockData';

// Monitoring intervals
const MONITORING_INTERVAL = 30000; // Check every 30 seconds
const MENTION_GENERATION_CHANCE = 0.3; // 30% chance of new mention per check

class MonitoringEngine {
  private intervals: Map<string, NodeJS.Timeout> = new Map();
  private isRunning = false;

  start() {
    if (this.isRunning) return;
    
    this.isRunning = true;
    console.log('🚀 Monitoring Engine started');
    
    // Check all active services
    this.checkActiveServices();
    
    // Set up periodic checking
    const mainInterval = setInterval(() => {
      this.checkActiveServices();
    }, MONITORING_INTERVAL);
    
    this.intervals.set('main', mainInterval);
  }

  stop() {
    this.intervals.forEach(interval => clearInterval(interval));
    this.intervals.clear();
    this.isRunning = false;
    console.log('⏹️ Monitoring Engine stopped');
  }

  private checkActiveServices() {
    const services = getAllServices().filter(s => s.status === 'active');
    
    services.forEach(service => {
      this.monitorService(service);
    });
  }

  private monitorService(service: MonitoringService) {
    // Check budget
    this.checkBudget(service);
    
    // Check duration
    this.checkDuration(service);
    
    // Generate new mentions (simulated)
    if (Math.random() < MENTION_GENERATION_CHANCE) {
      this.generateNewMentions(service);
    }
  }

  private checkBudget(service: MonitoringService) {
    const budgetUsagePercent = (service.spent / service.budgetAmount) * 100;
    
    // Budget warning at 80%
    if (budgetUsagePercent >= 80 && budgetUsagePercent < 100 && service.status === 'active') {
      this.createAlert({
        userId: service.userId,
        serviceId: service.id,
        type: 'budget_warning',
        title: 'Budget Warning',
        message: `Service "${service.name}" has used ${budgetUsagePercent.toFixed(0)}% of its budget`,
        severity: 'warning'
      });
    }
    
    // Budget reached
    if (service.spent >= service.budgetAmount && service.status === 'active') {
      service.status = 'budget_reached';
      saveService(service);
      
      this.createAlert({
        userId: service.userId,
        serviceId: service.id,
        type: 'service_complete',
        title: 'Budget Reached',
        message: `Service "${service.name}" has reached its budget limit and has been paused`,
        severity: 'critical'
      });
    }
  }

  private checkDuration(service: MonitoringService) {
    if (!service.endDate) return;
    
    const now = new Date();
    const endDate = new Date(service.endDate);
    
    if (now >= endDate && service.status === 'active') {
      service.status = 'completed';
      saveService(service);
      
      this.createAlert({
        userId: service.userId,
        serviceId: service.id,
        type: 'service_complete',
        title: 'Service Completed',
        message: `Service "${service.name}" has reached its end date`,
        severity: 'info'
      });
    }
  }

  private generateNewMentions(service: MonitoringService) {
    const keywords = getKeywordsByService(service.id);
    if (keywords.length === 0) return;
    
    // Randomly select a keyword
    const keyword = keywords[Math.floor(Math.random() * keywords.length)];
    
    // Generate 1-3 new mentions
    const mentionCount = Math.floor(Math.random() * 3) + 1;
    
    for (let i = 0; i < mentionCount; i++) {
      const mention = generateMockMention(service.id, keyword.id, keyword.keyword);
      saveMention(mention);
      
      // Update keyword stats
      keyword.mentions++;
      keyword.sentiment[mention.sentiment]++;
      saveKeyword(keyword);
      
      // Update service stats
      service.mentions++;
      service.sentiment[mention.sentiment]++;
      
      // Increment spend (cost per mention simulation)
      const costPerMention = service.budgetType === 'daily' 
        ? (service.budgetAmount / 100) // Assuming ~100 mentions per day budget
        : (service.budgetAmount / 1000); // Assuming ~1000 mentions total
      
      service.spent = Math.min(service.spent + costPerMention, service.budgetAmount);
      saveService(service);
      
      // Create alert for negative sentiment
      if (mention.sentiment === 'negative') {
        this.createAlert({
          userId: service.userId,
          serviceId: service.id,
          mentionId: mention.id,
          type: 'sentiment_spike',
          title: 'Negative Mention Detected',
          message: `New negative mention from ${mention.source}: "${mention.content.substring(0, 100)}..."`,
          severity: 'warning'
        });
      }
      
      // Create alert for new mention (occasionally)
      if (Math.random() < 0.1) { // 10% chance
        this.createAlert({
          userId: service.userId,
          serviceId: service.id,
          mentionId: mention.id,
          type: 'new_mention',
          title: 'New Mention',
          message: `New mention on ${mention.source}: "${mention.content.substring(0, 100)}..."`,
          severity: 'info'
        });
      }
    }
    
    console.log(`📊 Generated ${mentionCount} new mention(s) for service: ${service.name}`);
  }

  private createAlert(alertData: {
    userId: string;
    serviceId: string;
    mentionId?: string;
    type: Alert['type'];
    title: string;
    message: string;
    severity: Alert['severity'];
  }) {
    const alert: Alert = {
      id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      ...alertData,
      isRead: false,
      createdAt: new Date()
    };
    
    saveAlert(alert);
  }

  // Initialize a new service with keywords and initial mentions
  initializeService(service: MonitoringService) {
    // Create keyword records
    const keywords: Keyword[] = service.keywords.map(kw => ({
      id: `keyword_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      serviceId: service.id,
      keyword: kw,
      mentions: 0,
      sentiment: {
        positive: 0,
        neutral: 0,
        negative: 0
      },
      createdAt: new Date()
    }));
    
    keywords.forEach(kw => saveKeyword(kw));
    
    // Generate initial historical mentions (5-15 per keyword)
    keywords.forEach(keyword => {
      const initialMentionCount = Math.floor(Math.random() * 11) + 5;
      
      for (let i = 0; i < initialMentionCount; i++) {
        const mention = generateMockMention(service.id, keyword.id, keyword.keyword);
        // Make them historical
        mention.createdAt = new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000);
        saveMention(mention);
        
        // Update counts
        keyword.mentions++;
        keyword.sentiment[mention.sentiment]++;
        service.mentions++;
        service.sentiment[mention.sentiment]++;
      }
      
      saveKeyword(keyword);
    });
    
    // Update service with initial data
    saveService(service);
    
    console.log(`✅ Initialized service: ${service.name} with ${service.mentions} historical mentions`);
  }
}

// Singleton instance
export const monitoringEngine = new MonitoringEngine();

// Auto-start when imported
if (typeof window !== 'undefined') {
  monitoringEngine.start();
}
