// Budget tracking system - Facebook Ads style

import { MonitoringService, BudgetTracking } from './types';

export interface BudgetAlert {
  type: 'warning' | 'critical' | 'info';
  message: string;
  percentage: number;
}

export interface SpendProjection {
  projectedDailySpend: number;
  projectedTotalSpend: number;
  projectedCompletionDate: Date;
  onTrack: boolean;
}

// Calculate budget usage percentage
export function calculateBudgetUsage(service: MonitoringService): number {
  return (service.spent / service.budgetAmount) * 100;
}

// Check if budget is on track
export function isBudgetOnTrack(service: MonitoringService): boolean {
  if (!service.endDate) return true;
  
  const now = new Date();
  const start = new Date(service.startDate);
  const end = new Date(service.endDate);
  
  const totalDuration = end.getTime() - start.getTime();
  const elapsed = now.getTime() - start.getTime();
  const percentageElapsed = (elapsed / totalDuration) * 100;
  
  const budgetUsage = calculateBudgetUsage(service);
  
  // On track if budget usage is within 10% of time elapsed
  return Math.abs(budgetUsage - percentageElapsed) <= 10;
}

// Get budget alerts
export function getBudgetAlerts(service: MonitoringService): BudgetAlert[] {
  const alerts: BudgetAlert[] = [];
  const usage = calculateBudgetUsage(service);
  
  if (usage >= 100) {
    alerts.push({
      type: 'critical',
      message: 'Budget limit reached. Service has been paused.',
      percentage: usage
    });
  } else if (usage >= 90) {
    alerts.push({
      type: 'critical',
      message: `Budget is ${usage.toFixed(0)}% used. Service will pause soon.`,
      percentage: usage
    });
  } else if (usage >= 75) {
    alerts.push({
      type: 'warning',
      message: `Budget is ${usage.toFixed(0)}% used. Consider increasing budget.`,
      percentage: usage
    });
  }
  
  // Check if spending too fast
  if (!isBudgetOnTrack(service) && usage > 50) {
    const projection = projectSpending(service);
    if (!projection.onTrack) {
      alerts.push({
        type: 'warning',
        message: 'Spending faster than planned. Budget may run out early.',
        percentage: usage
      });
    }
  }
  
  return alerts;
}

// Project future spending
export function projectSpending(service: MonitoringService): SpendProjection {
  const now = new Date();
  const start = new Date(service.startDate);
  const daysElapsed = Math.max((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24), 1);
  
  const dailySpend = service.spent / daysElapsed;
  
  let projectedTotalSpend: number;
  let projectedCompletionDate: Date;
  
  if (service.endDate) {
    const end = new Date(service.endDate);
    const totalDays = (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
    projectedTotalSpend = dailySpend * totalDays;
    
    // Calculate when budget will run out at current rate
    const remainingBudget = service.budgetAmount - service.spent;
    const daysUntilBudgetOut = remainingBudget / dailySpend;
    projectedCompletionDate = new Date(now.getTime() + daysUntilBudgetOut * 24 * 60 * 60 * 1000);
  } else {
    projectedTotalSpend = service.budgetAmount;
    const daysUntilBudgetOut = (service.budgetAmount - service.spent) / dailySpend;
    projectedCompletionDate = new Date(now.getTime() + daysUntilBudgetOut * 24 * 60 * 60 * 1000);
  }
  
  const onTrack = service.endDate 
    ? projectedCompletionDate >= new Date(service.endDate)
    : true;
  
  return {
    projectedDailySpend: dailySpend,
    projectedTotalSpend,
    projectedCompletionDate,
    onTrack
  };
}

// Calculate daily budget for daily budget type
export function calculateDailyBudget(service: MonitoringService): {
  daily: number;
  used: number;
  remaining: number;
} {
  if (service.budgetType !== 'daily') {
    return { daily: 0, used: 0, remaining: 0 };
  }
  
  const now = new Date();
  const today = now.toISOString().split('T')[0];
  
  // In a real system, this would track actual daily spend
  // For simulation, we estimate based on average
  const start = new Date(service.startDate);
  const daysElapsed = Math.max((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24), 1);
  const avgDailySpend = service.spent / daysElapsed;
  
  return {
    daily: service.budgetAmount,
    used: avgDailySpend,
    remaining: Math.max(service.budgetAmount - avgDailySpend, 0)
  };
}

// Get budget tracking data for charts
export function getBudgetTrackingData(service: MonitoringService): BudgetTracking {
  const now = new Date();
  const start = new Date(service.startDate);
  const daysElapsed = Math.ceil((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  
  const dailySpend: { date: string; amount: number }[] = [];
  
  // Generate historical daily spend (simulated)
  for (let i = 0; i <= daysElapsed; i++) {
    const date = new Date(start);
    date.setDate(date.getDate() + i);
    
    const daySpend = (service.spent / daysElapsed) * (0.8 + Math.random() * 0.4); // Add variation
    
    dailySpend.push({
      date: date.toISOString().split('T')[0],
      amount: parseFloat(daySpend.toFixed(2))
    });
  }
  
  const projection = projectSpending(service);
  
  return {
    serviceId: service.id,
    dailySpend,
    totalSpent: service.spent,
    remaining: service.budgetAmount - service.spent,
    projectedCompletion: projection.projectedCompletionDate
  };
}

// Recommend budget adjustments
export function recommendBudgetAdjustment(service: MonitoringService): {
  recommended: number;
  reason: string;
} | null {
  const projection = projectSpending(service);
  
  if (!projection.onTrack && service.endDate) {
    const end = new Date(service.endDate);
    const daysRemaining = (end.getTime() - Date.now()) / (1000 * 60 * 60 * 24);
    const recommendedTotal = projection.projectedDailySpend * (daysRemaining + 1);
    const additionalNeeded = Math.ceil(recommendedTotal - service.budgetAmount);
    
    if (additionalNeeded > 0) {
      return {
        recommended: service.budgetAmount + additionalNeeded,
        reason: `Based on current spending rate, you'll need an additional $${additionalNeeded} to reach your end date.`
      };
    }
  }
  
  return null;
}

// Format currency
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
}

// Calculate cost efficiency
export function calculateCostEfficiency(service: MonitoringService): {
  costPerMention: number;
  costPerPositiveMention: number;
  efficiency: 'excellent' | 'good' | 'average' | 'poor';
} {
  const costPerMention = service.mentions > 0 ? service.spent / service.mentions : 0;
  const costPerPositiveMention = service.sentiment.positive > 0 
    ? service.spent / service.sentiment.positive 
    : 0;
  
  let efficiency: 'excellent' | 'good' | 'average' | 'poor';
  
  if (costPerMention < 0.5) efficiency = 'excellent';
  else if (costPerMention < 1.0) efficiency = 'good';
  else if (costPerMention < 2.0) efficiency = 'average';
  else efficiency = 'poor';
  
  return {
    costPerMention: parseFloat(costPerMention.toFixed(3)),
    costPerPositiveMention: parseFloat(costPerPositiveMention.toFixed(3)),
    efficiency
  };
}
