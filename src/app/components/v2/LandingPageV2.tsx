import { BarChart3, Shield, Zap, Globe, Users, TrendingUp, Bell, Target, ChevronRight, Play } from 'lucide-react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';

interface LandingPageV2Props {
  onNavigate: (view: 'landing' | 'single-user' | 'agency') => void;
}

export default function LandingPageV2({ onNavigate }: LandingPageV2Props) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900">
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      {/* Navigation */}
      <nav className="relative z-10 border-b border-white/10 bg-slate-950/50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-indigo-600 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl text-white">SMT Monitor</span>
            </div>
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-gray-300 hover:text-white transition-colors">Features</a>
              <a href="#pricing" className="text-gray-300 hover:text-white transition-colors">Solutions</a>
              <a href="#about" className="text-gray-300 hover:text-white transition-colors">About</a>
              <Button 
                variant="outline" 
                className="border-white/20 text-white hover:bg-white/10"
                onClick={() => onNavigate('single-user')}
              >
                Sign In
              </Button>
              <Button 
                className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white border-0"
                onClick={() => onNavigate('single-user')}
              >
                Get Started
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 pt-20 pb-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-blue-500/20 to-indigo-500/20 border border-blue-400/30 mb-6">
              <Zap className="w-4 h-4 text-blue-400" />
              <span className="text-sm text-blue-300">AI-Powered Social Listening</span>
            </div>
            
            <h1 className="text-6xl md:text-7xl mb-6 bg-gradient-to-r from-white via-blue-100 to-indigo-200 bg-clip-text text-transparent leading-tight">
              Monitor Every Mention.<br />Master Your Brand.
            </h1>
            
            <p className="text-xl text-gray-300 mb-12 max-w-2xl mx-auto leading-relaxed">
              Real-time social listening and competitor analysis powered by AI. 
              Track what matters, respond faster, and stay ahead of the conversation.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <Button 
                size="lg"
                className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white border-0 text-lg px-8 py-6"
                onClick={() => onNavigate('single-user')}
              >
                <Play className="w-5 h-5 mr-2" />
                Start Monitoring Free
              </Button>
              <Button 
                size="lg"
                variant="outline"
                className="border-white/20 text-white hover:bg-white/10 text-lg px-8 py-6"
                onClick={() => onNavigate('agency')}
              >
                View Agency Solutions
                <ChevronRight className="w-5 h-5 ml-2" />
              </Button>
            </div>

            {/* Trust indicators */}
            <div className="flex flex-wrap justify-center gap-8 text-sm text-gray-400">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                <span>Live monitoring across 9 platforms</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                <span>Enterprise-grade security</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                <span>Trusted by 10,000+ brands</span>
              </div>
            </div>
          </div>

          {/* Hero visual */}
          <div className="mt-20 relative">
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent z-10" />
            <div className="rounded-2xl overflow-hidden border border-white/10 bg-gradient-to-br from-slate-900/50 to-slate-950/50 backdrop-blur-xl p-8 shadow-2xl">
              <div className="grid md:grid-cols-3 gap-6">
                <MetricCard 
                  value="2.4M+"
                  label="Mentions Tracked"
                  trend="+24% this month"
                  icon={<TrendingUp className="w-6 h-6" />}
                  gradient="from-blue-500 to-cyan-500"
                />
                <MetricCard 
                  value="98.5%"
                  label="Accuracy Rate"
                  trend="AI-powered analysis"
                  icon={<Target className="w-6 h-6" />}
                  gradient="from-indigo-500 to-purple-500"
                />
                <MetricCard 
                  value="< 30s"
                  label="Avg Response Time"
                  trend="Real-time alerts"
                  icon={<Bell className="w-6 h-6" />}
                  gradient="from-violet-500 to-pink-500"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="relative z-10 py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-5xl mb-4 text-white">Everything You Need</h2>
            <p className="text-xl text-gray-400">Powerful features for modern brand monitoring</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureCard 
              icon={<Globe className="w-8 h-8" />}
              title="Multi-Platform Monitoring"
              description="Track mentions across Twitter, LinkedIn, Reddit, news sites, blogs, and more in real-time."
              gradient="from-blue-500 to-cyan-500"
            />
            <FeatureCard 
              icon={<Target className="w-8 h-8" />}
              title="AI Sentiment Analysis"
              description="Advanced NLP algorithms detect sentiment and intent with 98%+ accuracy."
              gradient="from-indigo-500 to-purple-500"
            />
            <FeatureCard 
              icon={<TrendingUp className="w-8 h-8" />}
              title="Smart Analytics"
              description="Deep insights into trends, engagement metrics, and competitor performance."
              gradient="from-violet-500 to-pink-500"
            />
            <FeatureCard 
              icon={<Bell className="w-8 h-8" />}
              title="Instant Alerts"
              description="Get notified immediately when critical mentions or sentiment spikes occur."
              gradient="from-orange-500 to-red-500"
            />
            <FeatureCard 
              icon={<Users className="w-8 h-8" />}
              title="Team Collaboration"
              description="Work together with your team, assign tasks, and manage responses efficiently."
              gradient="from-green-500 to-emerald-500"
            />
            <FeatureCard 
              icon={<Shield className="w-8 h-8" />}
              title="Budget Control"
              description="Facebook Ads-style budget management with daily caps and smart spending optimization."
              gradient="from-blue-500 to-indigo-500"
            />
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="relative z-10 py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-5xl mb-6 text-white">Built for Every Business</h2>
              <p className="text-xl text-gray-400 mb-8">
                Whether you're a solo entrepreneur or a global agency, SMT Monitor scales with your needs.
              </p>
              
              <div className="space-y-6">
                <UseCaseItem 
                  title="Single Users & SMBs"
                  description="Monitor your brand, track competitors, and protect your reputation"
                  onClick={() => onNavigate('single-user')}
                />
                <UseCaseItem 
                  title="PR Agencies & Resellers"
                  description="Manage multiple clients, white-label reports, and scale your revenue"
                  onClick={() => onNavigate('agency')}
                />
              </div>
            </div>

            <div className="space-y-6">
              <Card className="p-8 bg-gradient-to-br from-slate-900/80 to-slate-950/80 border-white/10 backdrop-blur-xl">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0">
                    <BarChart3 className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl mb-2 text-white">Real-Time Dashboard</h3>
                    <p className="text-gray-400">
                      See all your mentions, sentiment analysis, and trends in one beautiful dashboard
                    </p>
                  </div>
                </div>
                <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full w-3/4 bg-gradient-to-r from-blue-500 to-indigo-600 animate-pulse" />
                </div>
              </Card>

              <Card className="p-8 bg-gradient-to-br from-slate-900/80 to-slate-950/80 border-white/10 backdrop-blur-xl">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                    <Target className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl mb-2 text-white">Smart Keyword Tracking</h3>
                    <p className="text-gray-400">
                      Track unlimited keywords and get detailed analytics for each one
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <span className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-sm border border-blue-400/30">#BrandName</span>
                  <span className="px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-sm border border-indigo-400/30">@Company</span>
                  <span className="px-3 py-1 rounded-full bg-violet-500/20 text-violet-300 text-sm border border-violet-400/30">Product</span>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="relative rounded-3xl overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600" />
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-20" />
            
            <div className="relative p-12 text-center">
              <h2 className="text-4xl md:text-5xl mb-4 text-white">
                Start Monitoring in Minutes
              </h2>
              <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
                Join thousands of brands who trust SMT Monitor for real-time social listening and competitor analysis
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button 
                  size="lg"
                  className="bg-white text-indigo-600 hover:bg-gray-100 text-lg px-8 py-6"
                  onClick={() => onNavigate('single-user')}
                >
                  Start Free Trial
                  <ChevronRight className="w-5 h-5 ml-2" />
                </Button>
                <Button 
                  size="lg"
                  variant="outline"
                  className="border-white/30 text-white hover:bg-white/10 text-lg px-8 py-6"
                  onClick={() => onNavigate('agency')}
                >
                  Talk to Sales
                </Button>
              </div>

              <p className="text-sm text-blue-200 mt-6">
                14-day free trial • Cancel anytime
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-slate-950/50 backdrop-blur-xl py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-indigo-600 rounded-lg flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl text-white">SMT Monitor</span>
              </div>
              <p className="text-gray-400 text-sm">
                AI-powered social listening and brand monitoring for modern businesses.
              </p>
            </div>
            
            <div>
              <h4 className="mb-4 text-white">Product</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-white transition-colors">API</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Integrations</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="mb-4 text-white">Company</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">About</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="mb-4 text-white">Legal</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Privacy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Security</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Compliance</a></li>
              </ul>
            </div>
          </div>
          
          <div className="pt-8 border-t border-white/10 text-center text-sm text-gray-400">
            <p>© 2024 SMT Monitor. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function MetricCard({ value, label, trend, icon, gradient }: {
  value: string;
  label: string;
  trend: string;
  icon: React.ReactNode;
  gradient: string;
}) {
  return (
    <div className="p-6 rounded-xl bg-gradient-to-br from-slate-900/50 to-slate-950/50 border border-white/10 backdrop-blur-sm">
      <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${gradient} flex items-center justify-center mb-4 text-white`}>
        {icon}
      </div>
      <div className="text-3xl mb-1 text-white">{value}</div>
      <div className="text-sm text-gray-400 mb-2">{label}</div>
      <div className="text-xs text-gray-500">{trend}</div>
    </div>
  );
}

function FeatureCard({ icon, title, description, gradient }: {
  icon: React.ReactNode;
  title: string;
  description: string;
  gradient: string;
}) {
  return (
    <Card className="p-8 bg-gradient-to-br from-slate-900/50 to-slate-950/50 border-white/10 backdrop-blur-xl hover:border-white/20 transition-all group">
      <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center mb-6 text-white group-hover:scale-110 transition-transform`}>
        {icon}
      </div>
      <h3 className="text-xl mb-3 text-white">{title}</h3>
      <p className="text-gray-400 leading-relaxed">{description}</p>
    </Card>
  );
}

function UseCaseItem({ title, description, onClick }: {
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <div 
      onClick={onClick}
      className="p-6 rounded-xl bg-gradient-to-br from-slate-900/50 to-slate-950/50 border border-white/10 backdrop-blur-xl hover:border-blue-400/30 transition-all cursor-pointer group"
    >
      <h3 className="text-xl mb-2 text-white group-hover:text-blue-400 transition-colors">{title}</h3>
      <p className="text-gray-400 mb-3">{description}</p>
      <div className="flex items-center gap-2 text-blue-400 text-sm">
        <span>Learn more</span>
        <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
      </div>
    </div>
  );
}