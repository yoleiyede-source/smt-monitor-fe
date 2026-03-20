// Reporting and export functionality

import { MonitoringService, Mention, Client } from './types';
import { getMentionsByService, getServicesByClient } from './storage';
import { analyzeBySource, calculateEngagement, generateKeywordInsights } from './analytics';
import { calculateBudgetUsage, getBudgetTrackingData, calculateCostEfficiency } from './budgetTracking';

export interface ServiceReport {
  service: MonitoringService;
  summary: {
    totalMentions: number;
    sentimentBreakdown: {
      positive: number;
      neutral: number;
      negative: number;
    };
    budgetUsage: number;
    topSources: string[];
    totalEngagement: number;
    costEfficiency: string;
  };
  mentions: Mention[];
  insights: string[];
}

export interface ClientReport {
  client: Client;
  period: { start: Date; end: Date };
  services: ServiceReport[];
  totals: {
    mentions: number;
    spent: number;
    engagement: number;
  };
}

// Generate service report
export function generateServiceReport(service: MonitoringService): ServiceReport {
  const mentions = getMentionsByService(service.id);
  const sourceBreakdown = analyzeBySource(mentions);
  const engagement = calculateEngagement(mentions);
  const efficiency = calculateCostEfficiency(service);
  const budgetUsage = calculateBudgetUsage(service);
  
  // Generate insights
  const insights: string[] = [];
  
  const positivePct = service.mentions > 0 
    ? (service.sentiment.positive / service.mentions) * 100 
    : 0;
  
  if (positivePct > 70) {
    insights.push(`Strong positive sentiment (${positivePct.toFixed(0)}%) indicates good brand health.`);
  } else if (positivePct < 40) {
    insights.push(`Low positive sentiment (${positivePct.toFixed(0)}%) requires attention.`);
  }
  
  if (budgetUsage > 80) {
    insights.push(`Budget is ${budgetUsage.toFixed(0)}% used. Consider increasing budget or optimizing spend.`);
  }
  
  if (sourceBreakdown.length > 0) {
    insights.push(`${sourceBreakdown[0].source} is your top source with ${sourceBreakdown[0].count} mentions.`);
  }
  
  if (efficiency.efficiency === 'excellent') {
    insights.push(`Excellent cost efficiency at $${efficiency.costPerMention} per mention.`);
  } else if (efficiency.efficiency === 'poor') {
    insights.push(`Cost per mention is high. Review targeting and keywords.`);
  }
  
  if (engagement.average > 100) {
    insights.push(`High engagement rate (avg ${engagement.average}) shows strong audience interest.`);
  }
  
  return {
    service,
    summary: {
      totalMentions: service.mentions,
      sentimentBreakdown: service.sentiment,
      budgetUsage,
      topSources: sourceBreakdown.slice(0, 3).map(s => s.source),
      totalEngagement: engagement.total,
      costEfficiency: efficiency.efficiency
    },
    mentions,
    insights
  };
}

// Generate client report
export function generateClientReport(client: Client, startDate: Date, endDate: Date): ClientReport {
  const services = getServicesByClient(client.id);
  const serviceReports = services.map(generateServiceReport);
  
  const totals = {
    mentions: services.reduce((sum, s) => sum + s.mentions, 0),
    spent: services.reduce((sum, s) => sum + s.spent, 0),
    engagement: serviceReports.reduce((sum, r) => sum + r.summary.totalEngagement, 0)
  };
  
  return {
    client,
    period: { start: startDate, end: endDate },
    services: serviceReports,
    totals
  };
}

// Export to CSV
export function exportToCSV(mentions: Mention[], filename: string = 'mentions.csv') {
  const headers = [
    'Date',
    'Keyword',
    'Source',
    'Author',
    'Content',
    'Sentiment',
    'Likes',
    'Shares',
    'Comments',
    'Location',
    'URL'
  ];
  
  const rows = mentions.map(m => [
    new Date(m.createdAt).toISOString(),
    m.keyword,
    m.source,
    m.author,
    `"${m.content.replace(/"/g, '""')}"`,
    m.sentiment,
    m.engagement.likes.toString(),
    m.engagement.shares.toString(),
    m.engagement.comments.toString(),
    m.location || '',
    m.url
  ]);
  
  const csv = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');
  
  downloadFile(csv, filename, 'text/csv');
}

// Export report to PDF (HTML format)
export function exportReportToHTML(report: ServiceReport): string {
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Monitoring Report - ${report.service.name}</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
      color: #333;
    }
    h1 { color: #2563eb; border-bottom: 3px solid #2563eb; padding-bottom: 10px; }
    h2 { color: #1e40af; margin-top: 30px; }
    .summary {
      background: #f3f4f6;
      padding: 20px;
      border-radius: 8px;
      margin: 20px 0;
    }
    .metric {
      display: inline-block;
      margin: 10px 20px 10px 0;
    }
    .metric-label {
      font-size: 12px;
      color: #6b7280;
      text-transform: uppercase;
    }
    .metric-value {
      font-size: 24px;
      font-weight: bold;
      color: #1f2937;
    }
    .insight {
      background: #dbeafe;
      padding: 15px;
      margin: 10px 0;
      border-left: 4px solid #2563eb;
      border-radius: 4px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 20px 0;
    }
    th, td {
      padding: 12px;
      text-align: left;
      border-bottom: 1px solid #e5e7eb;
    }
    th {
      background: #f9fafb;
      font-weight: 600;
    }
    .positive { color: #059669; }
    .negative { color: #dc2626; }
    .neutral { color: #6b7280; }
  </style>
</head>
<body>
  <h1>Monitoring Report: ${report.service.name}</h1>
  
  <div class="summary">
    <div class="metric">
      <div class="metric-label">Total Mentions</div>
      <div class="metric-value">${report.summary.totalMentions}</div>
    </div>
    <div class="metric">
      <div class="metric-label">Positive</div>
      <div class="metric-value positive">${report.summary.sentimentBreakdown.positive}</div>
    </div>
    <div class="metric">
      <div class="metric-label">Neutral</div>
      <div class="metric-value neutral">${report.summary.sentimentBreakdown.neutral}</div>
    </div>
    <div class="metric">
      <div class="metric-label">Negative</div>
      <div class="metric-value negative">${report.summary.sentimentBreakdown.negative}</div>
    </div>
    <div class="metric">
      <div class="metric-label">Budget Used</div>
      <div class="metric-value">${report.summary.budgetUsage.toFixed(0)}%</div>
    </div>
    <div class="metric">
      <div class="metric-label">Total Engagement</div>
      <div class="metric-value">${report.summary.totalEngagement}</div>
    </div>
  </div>
  
  <h2>Key Insights</h2>
  ${report.insights.map(insight => `<div class="insight">${insight}</div>`).join('')}
  
  <h2>Top Sources</h2>
  <p>${report.summary.topSources.join(', ')}</p>
  
  <h2>Recent Mentions</h2>
  <table>
    <thead>
      <tr>
        <th>Date</th>
        <th>Source</th>
        <th>Author</th>
        <th>Content</th>
        <th>Sentiment</th>
      </tr>
    </thead>
    <tbody>
      ${report.mentions.slice(0, 20).map(m => `
        <tr>
          <td>${new Date(m.createdAt).toLocaleDateString()}</td>
          <td>${m.source}</td>
          <td>${m.author}</td>
          <td>${m.content.substring(0, 100)}...</td>
          <td class="${m.sentiment}">${m.sentiment}</td>
        </tr>
      `).join('')}
    </tbody>
  </table>
  
  <p style="margin-top: 40px; color: #6b7280; font-size: 12px;">
    Generated on ${new Date().toLocaleString()} | SMT Monitor
  </p>
</body>
</html>
  `;
  
  return html;
}

// Download file helper
function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Export report as downloadable HTML
export function downloadHTMLReport(report: ServiceReport) {
  const html = exportReportToHTML(report);
  const filename = `${report.service.name.replace(/\s+/g, '_')}_report_${new Date().toISOString().split('T')[0]}.html`;
  downloadFile(html, filename, 'text/html');
}

// Export mentions as JSON
export function exportToJSON(mentions: Mention[], filename: string = 'mentions.json') {
  const json = JSON.stringify(mentions, null, 2);
  downloadFile(json, filename, 'application/json');
}

// Generate executive summary
export function generateExecutiveSummary(services: MonitoringService[]): string {
  const totalMentions = services.reduce((sum, s) => sum + s.mentions, 0);
  const totalSpent = services.reduce((sum, s) => sum + s.spent, 0);
  const avgSentiment = services.reduce((sum, s) => {
    const pct = s.mentions > 0 ? (s.sentiment.positive / s.mentions) : 0;
    return sum + pct;
  }, 0) / services.length;
  
  return `
Executive Summary

Total Services: ${services.length}
Active Services: ${services.filter(s => s.status === 'active').length}
Total Mentions Tracked: ${totalMentions.toLocaleString()}
Total Budget Spent: $${totalSpent.toFixed(2)}
Average Positive Sentiment: ${(avgSentiment * 100).toFixed(1)}%

Performance Highlights:
- ${services.length} monitoring services deployed
- Average of ${Math.round(totalMentions / services.length)} mentions per service
- ${services.filter(s => s.status === 'active').length} services currently active
- Cost efficiency: $${(totalSpent / totalMentions).toFixed(3)} per mention

Top Performing Service: ${services.sort((a, b) => b.mentions - a.mentions)[0]?.name || 'N/A'}
  `.trim();
}
