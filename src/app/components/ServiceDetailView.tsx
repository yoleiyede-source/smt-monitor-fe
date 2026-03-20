import { ArrowLeft, Play, Pause, Settings, Download, TrendingUp, MessageSquare, ThumbsUp, ThumbsDown, MapPin, Calendar, Zap, Newspaper, Clock } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { useMentions, useKeywords, useAnalytics } from '../../hooks/useMonitoring';
import { MonitoringService } from '../../lib/types';

interface ServiceDetailViewProps {
  service: MonitoringService;
  onBack: () => void;
}

export default function ServiceDetailView({ service, onBack }: ServiceDetailViewProps) {
  // Handle both budget and budgetAmount properties for compatibility
  const budgetAmount = (service as any).budgetAmount || (service as any).budget || 0;
  const budgetPercentage = service.spent && budgetAmount ? (service.spent / budgetAmount) * 100 : 0;
  const endDate = service.endDate ? new Date(service.endDate) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const daysRemaining = Math.ceil((endDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));

  const { mentions } = useMentions(service.id);
  const { keywords } = useKeywords(service.id);

  const getModeConfig = (mode?: string) => {
    switch (mode) {
      case 'instant':
        return { icon: <Zap className="w-3 h-3" />, label: 'Instant', textColor: 'text-[#f59e0b]' };
      case 'automated':
        return { icon: <Clock className="w-3 h-3" />, label: 'Automated', textColor: 'text-[#00f0ff]' };
      case 'press-coverage':
        return { icon: <Newspaper className="w-3 h-3" />, label: 'Press Coverage', textColor: 'text-[#a855f7]' };
      default:
        return null;
    }
  };

  const modeConfig = getModeConfig(service.monitoringMode);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0a0a0f] text-slate-800 dark:text-slate-800 dark:text-[#e0e7ff]">
      {/* Animated Background */}
      <div className="fixed inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(0,240,255,0.08),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(168,85,247,0.08),transparent_50%)]" />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="backdrop-blur-xl bg-white/90 dark:bg-[rgba(15,15,26,0.8)] border-b border-slate-200 dark:border-[rgba(0,240,255,0.2)] sticky top-0">
          <div className="max-w-7xl mx-auto px-6 py-6">
            <div className="flex items-center gap-4 mb-4">
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={onBack}
                className="text-slate-500 dark:text-[#9ca3af] hover:text-[#00f0ff] hover:bg-[rgba(0,240,255,0.1)]"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl bg-gradient-to-r from-[#e0e7ff] to-[#00f0ff] bg-clip-text text-transparent">{service.name}</h1>
                  <Badge 
                    className={service.status === 'active' 
                      ? 'bg-gradient-to-r from-[rgba(16,185,129,0.2)] to-[rgba(5,150,105,0.2)] text-[#10b981] border border-[rgba(16,185,129,0.3)]'
                      : 'bg-slate-200 dark:bg-[rgba(100,100,140,0.2)] text-slate-500 dark:text-[#9ca3af] border-slate-300 dark:border-[rgba(100,100,140,0.3)]'
                    }
                  >
                    {service.status}
                  </Badge>
                  {modeConfig && (
                    <Badge 
                      className={`bg-gradient-to-r from-[rgba(0,0,0,0.2)] to-[rgba(0,0,0,0.2)] ${modeConfig.textColor} border border-[rgba(255,255,255,0.1)]`}
                    >
                      {modeConfig.icon}
                      <span className="ml-1">{modeConfig.label}</span>
                    </Badge>
                  )}
                </div>
                {service.description && (
                  <p className="text-slate-500 dark:text-[#9ca3af]">{service.description}</p>
                )}
              </div>
              <div className="flex gap-2">
                {service.status === 'active' ? (
                  <Button 
                    variant="outline"
                    className="border-slate-300 dark:border-[rgba(0,240,255,0.3)] text-slate-800 dark:text-[#e0e7ff] hover:bg-[rgba(0,240,255,0.1)]"
                  >
                    <Pause className="w-4 h-4 mr-2" />
                    Pause
                  </Button>
                ) : (
                  <Button 
                    variant="outline"
                    className="border-slate-300 dark:border-[rgba(0,240,255,0.3)] text-slate-800 dark:text-[#e0e7ff] hover:bg-[rgba(0,240,255,0.1)]"
                  >
                    <Play className="w-4 h-4 mr-2" />
                    Resume
                  </Button>
                )}
                <Button 
                  variant="outline"
                  className="border-slate-300 dark:border-[rgba(0,240,255,0.3)] text-slate-800 dark:text-[#e0e7ff] hover:bg-[rgba(0,240,255,0.1)]"
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Settings
                </Button>
                <Button className="bg-gradient-to-r from-[#00f0ff] to-[#a855f7] text-[#0a0a0f] hover:shadow-[0_0_30px_rgba(0,240,255,0.5)]">
                  <Download className="w-4 h-4 mr-2" />
                  Export Report
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 py-6">
          {/* Key Metrics */}
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <MetricCard
              icon={<MessageSquare className="w-5 h-5" />}
              label="Total Mentions"
              value={service.mentions.toLocaleString()}
              subtext="+12% from last period"
              color="from-[#00f0ff] to-[#0891b2]"
              iconColor="text-[#00f0ff]"
            />
            <MetricCard
              icon={<ThumbsUp className="w-5 h-5" />}
              label="Positive Sentiment"
              value={`${service.sentiment.positive}%`}
              subtext="Above industry avg"
              color="from-[#10b981] to-[#059669]"
              iconColor="text-[#10b981]"
            />
            <MetricCard
              icon={<TrendingUp className="w-5 h-5" />}
              label="Engagement Rate"
              value="8.4%"
              subtext="+2.3% this week"
              color="from-[#a855f7] to-[#7c3aed]"
              iconColor="text-[#a855f7]"
            />
            <MetricCard
              icon={<Calendar className="w-5 h-5" />}
              label="Days Remaining"
              value={daysRemaining.toString()}
              subtext={`Until ${endDate.toLocaleDateString()}`}
              color="from-[#f59e0b] to-[#d97706]"
              iconColor="text-[#f59e0b]"
            />
          </div>

          {/* Budget Status */}
          <div className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] rounded-2xl p-6 mb-8 shadow-[0_0_30px_rgba(0,240,255,0.1)]">
            <h2 className="text-2xl mb-6 text-slate-800 dark:text-[#e0e7ff]">Budget Overview</h2>
            <div className="grid md:grid-cols-3 gap-6 mb-6">
              <div>
                <p className="text-sm text-slate-500 dark:text-[#9ca3af] mb-2">Total Budget</p>
                <p className="text-3xl text-slate-800 dark:text-[#e0e7ff]">${budgetAmount.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500 dark:text-[#9ca3af] mb-2">Spent</p>
                <p className="text-3xl text-[#00f0ff]">${service.spent.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500 dark:text-[#9ca3af] mb-2">Remaining</p>
                <p className="text-3xl text-[#10b981]">${(budgetAmount - service.spent).toLocaleString()}</p>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-500 dark:text-[#9ca3af]">Budget Usage</span>
                <span className="text-slate-800 dark:text-[#e0e7ff]">{budgetPercentage.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-[rgba(100,100,140,0.2)] rounded-full h-4 overflow-hidden">
                <div 
                  className={`h-4 rounded-full transition-all ${
                    budgetPercentage > 80 
                      ? 'bg-gradient-to-r from-[#ef4444] to-[#dc2626]' 
                      : budgetPercentage > 60 
                      ? 'bg-gradient-to-r from-[#f59e0b] to-[#d97706]' 
                      : 'bg-gradient-to-r from-[#00f0ff] to-[#a855f7]'
                  }`}
                  style={{ 
                    width: `${budgetPercentage}%`,
                    boxShadow: budgetPercentage > 80 
                      ? '0 0 10px rgba(239,68,68,0.5)' 
                      : budgetPercentage > 60 
                      ? '0 0 10px rgba(245,158,11,0.5)' 
                      : '0 0 10px rgba(0,240,255,0.5)'
                  }}
                />
              </div>
            </div>
          </div>

          {/* Tabs for detailed views */}
          <Tabs defaultValue="mentions">
            <TabsList className="mb-6 bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.2)]">
              <TabsTrigger value="mentions" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#00f0ff] data-[state=active]:to-[#a855f7] data-[state=active]:text-[#0a0a0f]">Recent Mentions</TabsTrigger>
              <TabsTrigger value="analytics" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#00f0ff] data-[state=active]:to-[#a855f7] data-[state=active]:text-[#0a0a0f]">Analytics</TabsTrigger>
              <TabsTrigger value="keywords" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#00f0ff] data-[state=active]:to-[#a855f7] data-[state=active]:text-[#0a0a0f]">Keywords</TabsTrigger>
              <TabsTrigger value="sources" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#00f0ff] data-[state=active]:to-[#a855f7] data-[state=active]:text-[#0a0a0f]">Sources</TabsTrigger>
            </TabsList>

            <TabsContent value="mentions">
              <div className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] rounded-2xl p-6 shadow-[0_0_30px_rgba(0,240,255,0.1)]">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl text-slate-800 dark:text-[#e0e7ff]">Recent Mentions ({mentions.length})</h2>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="border-slate-300 dark:border-[rgba(0,240,255,0.3)] text-slate-800 dark:text-[#e0e7ff] hover:bg-[rgba(0,240,255,0.1)]"
                    >
                      Filter
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="border-slate-300 dark:border-[rgba(0,240,255,0.3)] text-slate-800 dark:text-[#e0e7ff] hover:bg-[rgba(0,240,255,0.1)]"
                    >
                      Sort
                    </Button>
                  </div>
                </div>
                <div className="space-y-4">
                  {mentions.length > 0 ? (
                    mentions.slice(0, 20).map(mention => (
                      <MentionCard key={mention.id} mention={mention} />
                    ))
                  ) : (
                    <div className="text-center py-8 text-slate-500 dark:text-[#9ca3af]">
                      <MessageSquare className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p>No mentions yet. Monitoring is active...</p>
                    </div>
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="analytics">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] rounded-2xl p-6 shadow-[0_0_30px_rgba(0,240,255,0.1)]">
                  <h2 className="text-2xl mb-4 text-slate-800 dark:text-[#e0e7ff]">Sentiment Analysis</h2>
                  <div className="space-y-4">
                    <SentimentBar 
                      label="Positive" 
                      percentage={service.sentiment.positive} 
                      color="bg-gradient-to-r from-[#10b981] to-[#059669]"
                    />
                    <SentimentBar 
                      label="Neutral" 
                      percentage={service.sentiment.neutral} 
                      color="bg-gradient-to-r from-[#6b7280] to-[#4b5563]"
                    />
                    <SentimentBar 
                      label="Negative" 
                      percentage={service.sentiment.negative} 
                      color="bg-gradient-to-r from-[#ef4444] to-[#dc2626]"
                    />
                  </div>
                </div>

                <div className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] rounded-2xl p-6 shadow-[0_0_30px_rgba(0,240,255,0.1)]">
                  <h2 className="text-2xl mb-4 text-slate-800 dark:text-[#e0e7ff]">Mention Trends</h2>
                  <div className="bg-gradient-to-br from-[rgba(0,240,255,0.05)] to-[rgba(168,85,247,0.05)] rounded-lg p-12 flex items-center justify-center border border-slate-100 dark:border-[rgba(0,240,255,0.1)]">
                    <div className="text-center text-slate-500 dark:text-[#9ca3af]">
                      <TrendingUp className="w-16 h-16 mx-auto mb-2" />
                      <p>Chart visualization would appear here</p>
                    </div>
                  </div>
                </div>

                <div className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] rounded-2xl p-6 shadow-[0_0_30px_rgba(0,240,255,0.1)]">
                  <h2 className="text-2xl mb-4 text-slate-800 dark:text-[#e0e7ff]">Top Sources</h2>
                  <div className="space-y-3">
                    <SourceItem name="Twitter" percentage={35} count={875} />
                    <SourceItem name="Reddit" percentage={28} count={700} />
                    <SourceItem name="LinkedIn" percentage={20} count={500} />
                    <SourceItem name="Facebook" percentage={17} count={425} />
                  </div>
                </div>

                <div className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] rounded-2xl p-6 shadow-[0_0_30px_rgba(0,240,255,0.1)]">
                  <h2 className="text-2xl mb-4 text-slate-800 dark:text-[#e0e7ff]">Geographic Distribution</h2>
                  <div className="bg-gradient-to-br from-[rgba(0,240,255,0.05)] to-[rgba(168,85,247,0.05)] rounded-lg p-12 flex items-center justify-center border border-slate-100 dark:border-[rgba(0,240,255,0.1)]">
                    <div className="text-center text-slate-500 dark:text-[#9ca3af]">
                      <MapPin className="w-16 h-16 mx-auto mb-2" />
                      <p>Map visualization would appear here</p>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="keywords">
              <div className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] rounded-2xl p-6 shadow-[0_0_30px_rgba(0,240,255,0.1)]">
                <h2 className="text-2xl mb-6 text-slate-800 dark:text-[#e0e7ff]">Tracked Keywords</h2>
                <div className="flex flex-wrap gap-3">
                  {keywords.map((keyword) => (
                    <div key={keyword.id} className="bg-gradient-to-r from-[rgba(0,240,255,0.2)] to-[rgba(168,85,247,0.2)] text-[#00f0ff] px-4 py-2 rounded-full flex items-center gap-2 border border-slate-300 dark:border-[rgba(0,240,255,0.3)]">
                      <span>{keyword.keyword}</span>
                      <Badge className="ml-2 bg-[rgba(168,85,247,0.3)] text-[#a855f7] border-[rgba(168,85,247,0.4)]">
                        {keyword.mentions} mentions
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="sources">
              <div className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] rounded-2xl p-6 shadow-[0_0_30px_rgba(0,240,255,0.1)]">
                <h2 className="text-2xl mb-6 text-slate-800 dark:text-[#e0e7ff]">Monitoring Sources</h2>
                <div className="grid md:grid-cols-3 gap-6">
                  {['Twitter', 'Facebook', 'Instagram', 'LinkedIn', 'Reddit', 'News Sites', 'Blogs', 'Forums', 'YouTube'].map(source => (
                    <div key={source} className="p-4 border border-slate-200 dark:border-[rgba(0,240,255,0.2)] rounded-lg bg-white/60 dark:bg-[rgba(15,15,26,0.4)] hover:border-slate-400 dark:border-[rgba(0,240,255,0.4)] transition-all">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-slate-800 dark:text-[#e0e7ff]">{source}</span>
                        <Badge className="bg-gradient-to-r from-[rgba(16,185,129,0.2)] to-[rgba(5,150,105,0.2)] text-[#10b981] border border-[rgba(16,185,129,0.3)]">Active</Badge>
                      </div>
                      <p className="text-sm text-slate-500 dark:text-[#9ca3af]">
                        {Math.floor(Math.random() * 300 + 50)} mentions
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ icon, label, value, subtext, color, iconColor }: any) {
  return (
    <div className="relative group">
      <div className={`absolute inset-0 bg-gradient-to-br ${color} opacity-0 group-hover:opacity-100 transition-opacity blur-xl`} />
      <div className="relative backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] rounded-xl p-6 hover:border-slate-400 dark:border-[rgba(0,240,255,0.4)] transition-all">
        <div className="flex items-center gap-3 mb-3">
          <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${color} bg-opacity-20 flex items-center justify-center`}>
            <div className={iconColor}>{icon}</div>
          </div>
          <div>
            <p className="text-sm text-slate-500 dark:text-[#9ca3af]">{label}</p>
            <p className="text-2xl text-slate-800 dark:text-[#e0e7ff]">{value}</p>
          </div>
        </div>
        <p className="text-sm text-slate-400 dark:text-[#6b7280]">{subtext}</p>
      </div>
    </div>
  );
}

function MentionCard({ mention }: { mention: any }) {
  const sentimentConfig = 
    mention.sentiment === 'positive' 
      ? { color: 'text-[#10b981] bg-[rgba(16,185,129,0.2)] border-[rgba(16,185,129,0.3)]', icon: <ThumbsUp className="w-4 h-4" /> }
      : mention.sentiment === 'negative' 
      ? { color: 'text-[#ef4444] bg-[rgba(239,68,68,0.2)] border-[rgba(239,68,68,0.3)]', icon: <ThumbsDown className="w-4 h-4" /> }
      : { color: 'text-slate-500 dark:text-[#9ca3af] bg-slate-200 dark:bg-[rgba(100,100,140,0.2)] border-slate-300 dark:border-[rgba(100,100,140,0.3)]', icon: <MessageSquare className="w-4 h-4" /> };
  
  const totalEngagement = mention.engagement.likes + mention.engagement.shares + mention.engagement.comments;
  const timeAgo = getTimeAgo(new Date(mention.createdAt));

  return (
    <div className="border border-slate-200 dark:border-[rgba(0,240,255,0.2)] rounded-lg p-4 bg-white/60 dark:bg-[rgba(15,15,26,0.4)] hover:border-slate-400 dark:border-[rgba(0,240,255,0.4)] hover:shadow-[0_0_20px_rgba(0,240,255,0.1)] transition-all">
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00f0ff] to-[#a855f7] flex items-center justify-center text-[#0a0a0f] font-bold">
            {mention.author.charAt(0)}
          </div>
          <div>
            <p className="mb-1 text-slate-800 dark:text-[#e0e7ff]">{mention.author}</p>
            <p className="text-sm text-slate-500 dark:text-[#9ca3af]">{mention.source} • {timeAgo}</p>
          </div>
        </div>
        <Badge className={`${sentimentConfig.color} border`}>
          {sentimentConfig.icon}
          <span className="ml-1">{mention.sentiment}</span>
        </Badge>
      </div>
      <p className="text-slate-800 dark:text-[#e0e7ff] mb-3">{mention.content}</p>
      <div className="flex justify-between items-center text-sm text-slate-500 dark:text-[#9ca3af]">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4" />
          <span>{mention.location || 'Unknown'}</span>
        </div>
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4" />
          <span>{totalEngagement} engagement</span>
        </div>
      </div>
    </div>
  );
}

function getTimeAgo(date: Date): string {
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
  
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function SentimentBar({ label, percentage, color }: { label: string; percentage: number; color: string }) {
  return (
    <div>
      <div className="flex justify-between text-sm mb-2">
        <span className="text-slate-800 dark:text-[#e0e7ff]">{label}</span>
        <span className="text-slate-500 dark:text-[#9ca3af]">{percentage}%</span>
      </div>
      <div className="w-full bg-slate-200 dark:bg-[rgba(100,100,140,0.2)] rounded-full h-3 overflow-hidden">
        <div 
          className={`h-3 rounded-full ${color}`}
          style={{ 
            width: `${percentage}%`,
            boxShadow: '0 0 10px rgba(0,240,255,0.3)'
          }}
        />
      </div>
    </div>
  );
}

function SourceItem({ name, percentage, count }: { name: string; percentage: number; count: number }) {
  return (
    <div className="flex items-center justify-between p-3 bg-white/60 dark:bg-[rgba(15,15,26,0.4)] rounded-lg border border-slate-100 dark:border-[rgba(0,240,255,0.1)]">
      <div className="flex-1">
        <div className="flex justify-between mb-2">
          <span className="text-slate-800 dark:text-[#e0e7ff]">{name}</span>
          <span className="text-sm text-slate-500 dark:text-[#9ca3af]">{count} mentions</span>
        </div>
        <div className="w-full bg-slate-200 dark:bg-[rgba(100,100,140,0.2)] rounded-full h-2 overflow-hidden">
          <div 
            className="h-2 rounded-full bg-gradient-to-r from-[#00f0ff] to-[#a855f7]"
            style={{ 
              width: `${percentage}%`,
              boxShadow: '0 0 8px rgba(0,240,255,0.4)'
            }}
          />
        </div>
      </div>
    </div>
  );
}
