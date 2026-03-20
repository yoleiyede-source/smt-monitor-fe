import { useState } from 'react';
import { ArrowRight, BarChart3, Users, Zap, Clock, Shield, TrendingUp, Target, Globe, MessageSquare, Bell, Star, CheckCircle, Eye, Search, Activity, Sparkles, Cpu, Menu, Check, Info, Newspaper, Download, PieChart, PlayCircle, MonitorPlay } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ImageWithFallback } from './figma/ImageWithFallback';
import Navigation from './Navigation';
import Footer from './Footer';
import ChannelWordCloud from './ChannelWordCloud';
import DemoRequestModal from './DemoRequestModal';
const heroImage = '/images/monitor-results.jpg';
const agencyDashboardImage = '/images/agency-dashboard.jpg';

interface LandingPageProps {
  onNavigate: (view: string, postId?: string) => void;
}

export default function LandingPage({ onNavigate }: LandingPageProps) {
  const [showDemoModal, setShowDemoModal] = useState(false);

  return (
    <div className="w-full bg-slate-50 dark:bg-[#0a1628] text-slate-800 dark:text-[#e2e8f0] overflow-hidden">
      {/* Subtle Background */}
      <div className="fixed inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-b from-slate-100 via-slate-50 to-slate-50 dark:from-[#0f2235] dark:via-[#0a1628] dark:to-[#0a1628]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(12,212,170,0.08),transparent_50%)]" />
      </div>

      <div className="relative z-10">
        {/* Navigation with Glassmorphism */}
        <Navigation onNavigate={onNavigate} activePage="landing" />

        {/* Hero Section */}
        <section className="relative py-20 md:py-28 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-4xl mx-auto mb-12">
              <Badge className="mb-6 backdrop-blur-md bg-[rgba(12,212,170,0.1)] text-[#0cd4aa] border border-[rgba(12,212,170,0.3)] hover:bg-[rgba(12,212,170,0.15)]">
                <Globe className="w-3 h-3 mr-1" />
                AI-Powered Media Intelligence
              </Badge>
              <h1 className="text-5xl md:text-7xl mb-6 font-bold leading-tight">
                <span className="text-slate-900 dark:text-white">Monitor, Analyze, and</span>
                <br />
                <span className="text-gradient-cyan-blue">Dominate Your Media Presence</span>
              </h1>
              <p className="text-lg md:text-xl text-slate-500 dark:text-[#94a3b8] mb-10 max-w-3xl mx-auto leading-relaxed">
                Real-time media monitoring, automated insights, and comprehensive press coverage tracking. Pay only for what you use or choose enterprise plans for unlimited scale.
              </p>
              <div className="flex justify-center mb-8">
                <Button
                  size="lg"
                  className="bg-[#0cd4aa] text-[#0a1628] hover:bg-[#0be4ba] rounded-md font-medium"
                  onClick={() => setShowDemoModal(true)}
                >
                  View Demo
                  <PlayCircle className="ml-2 w-5 h-5" />
                </Button>
              </div>
            </div>

            {/* Dashboard Hero Image */}
            <div className="relative max-w-5xl mx-auto">
              <div className="absolute inset-0 bg-[#0cd4aa] rounded-2xl blur-3xl opacity-10"></div>
              <div className="relative backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,30,50,0.6)] border border-[rgba(12,212,170,0.2)] rounded-2xl p-3 shadow-2xl">
                <ImageWithFallback 
                  src={heroImage}
                  alt="SMT Monitor Dashboard"
                  className="w-full h-auto rounded-lg shadow-2xl"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Core Features - The Three Pillars */}
        <section id="features" className="py-24 border-y border-[rgba(12,212,170,0.1)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <Badge className="mb-4 backdrop-blur-md bg-[rgba(12,212,170,0.1)] text-[#0cd4aa] border border-[rgba(12,212,170,0.3)]">
                Core Features
              </Badge>
              <h2 className="text-4xl md:text-5xl mb-4 font-bold">
                <span className="text-slate-900 dark:text-white">Three Powerful </span>
                <span className="text-gradient">Monitoring Modes</span>
              </h2>
              <p className="text-lg text-slate-500 dark:text-[#94a3b8]">Choose the monitoring approach that fits your needs</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {/* Instant Monitor */}
              <div className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,30,50,0.6)] border border-[rgba(12,212,170,0.2)] rounded-2xl p-8 hover:border-[#0cd4aa] transition-all group">
                <div className="w-16 h-16 rounded-xl bg-[rgba(12,212,170,0.2)] border border-[rgba(12,212,170,0.3)] flex items-center justify-center mb-6 text-[#0cd4aa] group-hover:bg-[rgba(12,212,170,0.3)] transition-all">
                  <Zap className="w-8 h-8" />
                </div>
                <h3 className="text-2xl mb-4 text-slate-900 dark:text-white font-bold">Instant Monitor</h3>
                <p className="text-slate-500 dark:text-[#94a3b8] mb-6 leading-relaxed">
                  Get immediate, on-demand insights whenever you need them. Perfect for quick brand checks, crisis monitoring, or ad-hoc research.
                </p>
                <ul className="space-y-3 mb-6">
                  <li className="flex items-start gap-2 text-slate-500 dark:text-[#94a3b8]">
                    <CheckCircle className="w-5 h-5 text-[#0cd4aa] flex-shrink-0 mt-0.5" />
                    <span>Real-time search results in seconds</span>
                  </li>
                  <li className="flex items-start gap-2 text-slate-500 dark:text-[#94a3b8]">
                    <CheckCircle className="w-5 h-5 text-[#0cd4aa] flex-shrink-0 mt-0.5" />
                    <span>No setup required - instant access</span>
                  </li>
                  <li className="flex items-start gap-2 text-slate-500 dark:text-[#94a3b8]">
                    <CheckCircle className="w-5 h-5 text-[#0cd4aa] flex-shrink-0 mt-0.5" />
                    <span>Pay per search - no commitment</span>
                  </li>
                  <li className="flex items-start gap-2 text-slate-500 dark:text-[#94a3b8]">
                    <CheckCircle className="w-5 h-5 text-[#0cd4aa] flex-shrink-0 mt-0.5" />
                    <span>Export results instantly</span>
                  </li>
                </ul>
                <Badge className="bg-[rgba(12,212,170,0.1)] text-[#0cd4aa] border border-[rgba(12,212,170,0.3)]">
                  Best for: Quick Insights
                </Badge>
              </div>

              {/* Automated Monitor */}
              <div className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,30,50,0.6)] border-2 border-[#0cd4aa] rounded-2xl p-8 shadow-xl shadow-[rgba(12,212,170,0.2)] relative">
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-[#0cd4aa] text-[#0a1628] px-4">Most Popular</Badge>
                </div>
                <div className="w-16 h-16 rounded-xl bg-[rgba(12,212,170,0.3)] border border-[rgba(12,212,170,0.4)] flex items-center justify-center mb-6 text-[#0cd4aa]">
                  <Activity className="w-8 h-8" />
                </div>
                <h3 className="text-2xl mb-4 text-slate-900 dark:text-white font-bold">Automated Monitor</h3>
                <p className="text-slate-500 dark:text-[#94a3b8] mb-6 leading-relaxed">
                  Set it and forget it. Continuous 24/7 monitoring with intelligent alerts and automated reporting. Your always-on media guardian.
                </p>
                <ul className="space-y-3 mb-6">
                  <li className="flex items-start gap-2 text-slate-500 dark:text-[#94a3b8]">
                    <CheckCircle className="w-5 h-5 text-[#0cd4aa] flex-shrink-0 mt-0.5" />
                    <span>24/7 automated tracking</span>
                  </li>
                  <li className="flex items-start gap-2 text-slate-500 dark:text-[#94a3b8]">
                    <CheckCircle className="w-5 h-5 text-[#0cd4aa] flex-shrink-0 mt-0.5" />
                    <span>Smart alerts via email, Slack, SMS</span>
                  </li>
                  <li className="flex items-start gap-2 text-slate-500 dark:text-[#94a3b8]">
                    <CheckCircle className="w-5 h-5 text-[#0cd4aa] flex-shrink-0 mt-0.5" />
                    <span>AI-powered sentiment analysis</span>
                  </li>
                  <li className="flex items-start gap-2 text-slate-500 dark:text-[#94a3b8]">
                    <CheckCircle className="w-5 h-5 text-[#0cd4aa] flex-shrink-0 mt-0.5" />
                    <span>Scheduled reports & dashboards</span>
                  </li>
                </ul>
                <Badge className="bg-[rgba(12,212,170,0.1)] text-[#0cd4aa] border border-[rgba(12,212,170,0.3)]">
                  Best for: Ongoing Monitoring
                </Badge>
              </div>

              {/* Press Coverage */}
              <div className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,30,50,0.6)] border border-[rgba(12,212,170,0.2)] rounded-2xl p-8 hover:border-[#0cd4aa] transition-all group">
                <div className="w-16 h-16 rounded-xl bg-[rgba(12,212,170,0.2)] border border-[rgba(12,212,170,0.3)] flex items-center justify-center mb-6 text-[#0cd4aa] group-hover:bg-[rgba(12,212,170,0.3)] transition-all">
                  <Newspaper className="w-8 h-8" />
                </div>
                <h3 className="text-2xl mb-4 text-slate-900 dark:text-white font-bold">Press Coverage</h3>
                <p className="text-slate-500 dark:text-[#94a3b8] mb-6 leading-relaxed">
                  Track your media mentions across news outlets, publications, and press releases. Measure your PR impact with precision.
                </p>
                <ul className="space-y-3 mb-6">
                  <li className="flex items-start gap-2 text-slate-500 dark:text-[#94a3b8]">
                    <CheckCircle className="w-5 h-5 text-[#0cd4aa] flex-shrink-0 mt-0.5" />
                    <span>Global news & media tracking</span>
                  </li>
                  <li className="flex items-start gap-2 text-slate-500 dark:text-[#94a3b8]">
                    <CheckCircle className="w-5 h-5 text-[#0cd4aa] flex-shrink-0 mt-0.5" />
                    <span>Media value calculation (AVE)</span>
                  </li>
                  <li className="flex items-start gap-2 text-slate-500 dark:text-[#94a3b8]">
                    <CheckCircle className="w-5 h-5 text-[#0cd4aa] flex-shrink-0 mt-0.5" />
                    <span>Journalist & outlet insights</span>
                  </li>
                  <li className="flex items-start gap-2 text-slate-500 dark:text-[#94a3b8]">
                    <CheckCircle className="w-5 h-5 text-[#0cd4aa] flex-shrink-0 mt-0.5" />
                    <span>PR campaign performance tracking</span>
                  </li>
                </ul>
                <Badge className="bg-[rgba(12,212,170,0.1)] text-[#0cd4aa] border border-[rgba(12,212,170,0.3)]">
                  Best for: PR & Media Teams
                </Badge>
              </div>
            </div>
          </div>
        </section>

        {/* Data & Reporting Feature */}
        <section className="py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div className="relative">
                <div className="absolute inset-0 bg-[#0cd4aa] rounded-2xl blur-3xl opacity-10"></div>
                <div className="relative backdrop-blur-xl bg-white/70 dark:bg-[rgba(15,30,50,0.5)] border border-[rgba(12,212,170,0.2)] rounded-2xl p-3 shadow-2xl">
                  <ImageWithFallback 
                    src="https://images.unsplash.com/photo-1723987251277-18fc0a1effd0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidXNpbmVzcyUyMGFuYWx5dGljcyUyMGNoYXJ0cyUyMHN0YXRpc3RpY3N8ZW58MXx8fHwxNzY5ODYxODY5fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                    alt="Data Visualization"
                    className="w-full h-auto rounded-lg"
                  />
                </div>
              </div>
              <div>
                <Badge className="mb-4 backdrop-blur-md bg-[rgba(12,212,170,0.1)] text-[#0cd4aa] border border-[rgba(12,212,170,0.3)]">
                  <PieChart className="w-3 h-3 mr-1" />
                  Analytics & Reporting
                </Badge>
                <h3 className="text-3xl md:text-4xl mb-4 text-slate-900 dark:text-white font-bold">
                  Data Export, Visualization <span className="text-[#0cd4aa]">& Reporting</span>
                </h3>
                <p className="text-lg text-slate-500 dark:text-[#94a3b8] mb-6">
                  Transform raw monitoring data into compelling stories. Our advanced analytics suite turns mentions into actionable business intelligence.
                </p>
                
                <div className="grid gap-4 mb-6">
                  <div className="backdrop-blur-md bg-slate-100/80 dark:bg-[rgba(15,30,50,0.4)] border border-[rgba(12,212,170,0.2)] rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <Download className="w-5 h-5 text-[#0cd4aa] mt-1" />
                      <div>
                        <h4 className="text-slate-900 dark:text-white font-semibold mb-1">Export Anywhere</h4>
                        <p className="text-sm text-slate-500 dark:text-[#94a3b8]">CSV, Excel, PDF, JSON - export your data in any format you need</p>
                      </div>
                    </div>
                  </div>
                  <div className="backdrop-blur-md bg-slate-100/80 dark:bg-[rgba(15,30,50,0.4)] border border-[rgba(12,212,170,0.2)] rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <BarChart3 className="w-5 h-5 text-[#0cd4aa] mt-1" />
                      <div>
                        <h4 className="text-slate-900 dark:text-white font-semibold mb-1">Interactive Dashboards</h4>
                        <p className="text-sm text-slate-500 dark:text-[#94a3b8]">Real-time charts, graphs, and trend analysis at your fingertips</p>
                      </div>
                    </div>
                  </div>
                  <div className="backdrop-blur-md bg-slate-100/80 dark:bg-[rgba(15,30,50,0.4)] border border-[rgba(12,212,170,0.2)] rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <Bell className="w-5 h-5 text-[#0cd4aa] mt-1" />
                      <div>
                        <h4 className="text-slate-900 dark:text-white font-semibold mb-1">Automated Reports</h4>
                        <p className="text-sm text-slate-500 dark:text-[#94a3b8]">Schedule daily, weekly, or monthly reports delivered to your inbox</p>
                      </div>
                    </div>
                  </div>
                </div>

                <Button className="bg-[#0cd4aa] text-[#0a1628] hover:bg-[#0be4ba] rounded-md font-medium">
                  Explore Analytics
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-24 border-y border-[rgba(12,212,170,0.1)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <Badge className="mb-4 backdrop-blur-md bg-[rgba(12,212,170,0.1)] text-[#0cd4aa] border border-[rgba(12,212,170,0.3)]">
                How It Works
              </Badge>
              <h2 className="text-4xl md:text-5xl mb-4 text-slate-900 dark:text-white font-bold">
                Start Monitoring in <span className="text-[#0cd4aa]">3 Simple Steps</span>
              </h2>
              <p className="text-lg text-slate-500 dark:text-[#94a3b8]">From setup to insights in under 5 minutes</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <StepCard 
                number="01"
                icon={<Target className="w-8 h-8" />}
                title="Set Your Keywords"
                description="Add keywords, brands, or topics you want to monitor. Use advanced filters and Boolean logic for precise tracking."
              />
              <StepCard 
                number="02"
                icon={<MonitorPlay className="w-8 h-8" />}
                title="Choose Your Mode"
                description="Select Instant Monitor for quick searches, Automated Monitor for 24/7 tracking, or Press Coverage for media analysis."
              />
              <StepCard 
                number="03"
                icon={<BarChart3 className="w-8 h-8" />}
                title="Get Insights"
                description="Access real-time dashboards, receive smart alerts, and export comprehensive reports. Your media intelligence, delivered."
              />
            </div>
          </div>
        </section>

        {/* Product Showcase */}
        <section className="py-24 border-y border-[rgba(12,212,170,0.1)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div className="relative">
                <div className="absolute inset-0 bg-[#0cd4aa] rounded-2xl blur-3xl opacity-10"></div>
                <div className="relative backdrop-blur-xl bg-white/70 dark:bg-[rgba(15,30,50,0.5)] border border-[rgba(12,212,170,0.2)] rounded-2xl p-3 shadow-2xl">
                  <ChannelWordCloud />
                </div>
              </div>
              <div>
                <Badge className="mb-4 backdrop-blur-md bg-[rgba(12,212,170,0.1)] text-[#0cd4aa] border border-[rgba(12,212,170,0.3)]">
                  <MessageSquare className="w-3 h-3 mr-1" />
                  Comprehensive Coverage
                </Badge>
                <h3 className="text-3xl md:text-4xl mb-4 text-slate-900 dark:text-white font-bold">
                  Monitor <span className="text-[#0cd4aa]">Every Channel</span>
                </h3>
                <p className="text-lg text-slate-500 dark:text-[#94a3b8] mb-6">
                  Track conversations across social media, news sites, blogs, forums, podcasts, and more. One platform, complete visibility.
                </p>
                <ul className="space-y-3">
                  <li className="flex items-center gap-2 text-slate-500 dark:text-[#94a3b8]">
                    <CheckCircle className="w-5 h-5 text-[#0cd4aa]" />
                    50+ social platforms including Twitter, Facebook, LinkedIn, Instagram
                  </li>
                  <li className="flex items-center gap-2 text-slate-500 dark:text-[#94a3b8]">
                    <CheckCircle className="w-5 h-5 text-[#0cd4aa]" />
                    Global news sources & press releases
                  </li>
                  <li className="flex items-center gap-2 text-slate-500 dark:text-[#94a3b8]">
                    <CheckCircle className="w-5 h-5 text-[#0cd4aa]" />
                    Blogs, forums, and review sites
                  </li>
                  <li className="flex items-center gap-2 text-slate-500 dark:text-[#94a3b8]">
                    <CheckCircle className="w-5 h-5 text-[#0cd4aa]" />
                    150+ countries, 50+ languages
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* For Agencies Section */}
        <section id="agencies" className="py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <Badge className="mb-4 backdrop-blur-md bg-[rgba(12,212,170,0.1)] text-[#0cd4aa] border border-[rgba(12,212,170,0.3)]">
                <Users className="w-3 h-3 mr-1" />
                For Agencies
              </Badge>
              <h2 className="text-4xl md:text-5xl mb-4 text-slate-900 dark:text-white font-bold">
                Built for <span className="text-[#0cd4aa]">PR Agencies & Resellers</span>
              </h2>
              <p className="text-lg text-slate-500 dark:text-[#94a3b8]">Manage unlimited clients with white-label solutions</p>
            </div>

            <div className="grid md:grid-cols-2 gap-12 items-center mb-12">
              <div>
                <div className="grid gap-6">
                  <AgencyFeatureCard 
                    icon={<TrendingUp className="w-6 h-6 text-[#0cd4aa]" />}
                    title="Wholesale Partner Pricing"
                    description="Access exclusive wholesale rates and build sustainable recurring revenue streams. Set your own pricing strategy, control your margins, and scale your monitoring services profitably as your client base grows."
                  />
                  <AgencyFeatureCard 
                    icon={<Users className="w-6 h-6 text-[#0cd4aa]" />}
                    title="Multi-Client Dashboard"
                    description="Manage unlimited clients from one central dashboard. Track all campaigns, budgets, and performance metrics."
                  />
                  <AgencyFeatureCard 
                    icon={<Shield className="w-6 h-6 text-[#0cd4aa]" />}
                    title="White-Label Solution"
                    description="Fully customizable reports, dashboards, and branding. Deliver monitoring services under your own brand."
                  />
                </div>
              </div>
              <div className="relative">
                <div className="absolute inset-0 bg-[#0cd4aa] rounded-2xl blur-3xl opacity-10"></div>
                <div className="relative backdrop-blur-xl bg-white/70 dark:bg-[rgba(15,30,50,0.5)] border border-[rgba(12,212,170,0.2)] rounded-2xl p-3 shadow-2xl">
                  <ImageWithFallback 
                    src={agencyDashboardImage}
                    alt="Agency Dashboard"
                    className="w-full h-auto rounded-lg"
                  />
                </div>
              </div>
            </div>

            <div className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,30,50,0.6)] border border-[rgba(12,212,170,0.2)] rounded-2xl p-8 md:p-12 text-center shadow-2xl">
              <h3 className="text-2xl md:text-3xl mb-4 text-slate-900 dark:text-white font-bold">Become a Partner Today</h3>
              <p className="text-lg text-slate-500 dark:text-[#94a3b8] mb-8 max-w-2xl mx-auto">
                Join 500+ agencies delivering premium monitoring services to their clients. Start earning with SMT Monitor.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Button 
                  size="lg" 
                  className="bg-[#0cd4aa] text-[#0a1628] hover:bg-[#0be4ba] rounded-md font-medium" 
                  onClick={() => onNavigate('signup-agency')}
                >
                  Explore Agency Dashboard 
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="backdrop-blur-md bg-slate-100 dark:bg-[rgba(30,58,95,0.3)] border-[rgba(12,212,170,0.3)] text-slate-700 dark:text-[#e2e8f0] hover:bg-slate-200 dark:hover:bg-[rgba(30,58,95,0.5)] hover:border-[#0cd4aa] rounded-md"
                  onClick={() => setShowDemoModal(true)}
                >
                  Schedule Partner Call
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-24 border-y border-[rgba(12,212,170,0.1)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <Badge className="mb-4 backdrop-blur-md bg-[rgba(12,212,170,0.1)] text-[#0cd4aa] border border-[rgba(12,212,170,0.3)]">
                <Star className="w-3 h-3 mr-1" />
                Customer Stories
              </Badge>
              <h2 className="text-4xl md:text-5xl mb-4 text-slate-900 dark:text-white font-bold">Trusted by Thousands</h2>
              <p className="text-lg text-slate-500 dark:text-[#94a3b8]">See what our customers have to say</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              <TestimonialCard 
                quote="The Automated Monitor saved us from a PR crisis. We got instant alerts when negative sentiment spiked and responded within minutes."
                author="Sarah Johnson"
                role="Marketing Director"
                company="TechCorp Inc."
              />
              <TestimonialCard 
                quote="As a PR agency, the Press Coverage feature is invaluable. We can now show clients exactly what their media value is and prove ROI."
                author="Michael Chen"
                role="CEO"
                company="Digital PR Agency"
              />
              <TestimonialCard 
                quote="Pay-as-you-go pricing is perfect for our seasonal campaigns. We only pay when we need monitoring, no wasted subscription fees."
                author="Emily Rodriguez"
                role="Community Manager"
                company="SocialWave"
              />
              <TestimonialCard 
                quote="SMT Monitor transformed how we scale our agency. We now offer enterprise-grade monitoring services to clients without any technical overhead or infrastructure costs. It's allowed us to expand our service offerings and build meaningful recurring revenue streams."
                author="David Thompson"
                role="Founder"
                company="Momentum PR Partners"
              />
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-24">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-4xl md:text-5xl mb-6 text-slate-900 dark:text-white font-bold">
              Ready to <span className="text-[#0cd4aa]">Dominate Your Media Presence?</span>
            </h2>
            <div className="flex justify-center">
              <Button
                size="lg"
                className="bg-[#0cd4aa] text-[#0a1628] hover:bg-[#0be4ba] rounded-md font-medium px-8"
                onClick={() => setShowDemoModal(true)}
              >
                Schedule a Demo
                <PlayCircle className="ml-2 w-5 h-5" />
              </Button>
            </div>
          </div>
        </section>

        {/* Footer */}
        <Footer onNavigate={onNavigate} />
      </div>

      {showDemoModal && (
        <DemoRequestModal onClose={() => setShowDemoModal(false)} />
      )}
    </div>
  );
}

// Component helpers
function StepCard({ number, icon, title, description }: any) {
  return (
    <div className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,30,50,0.6)] border border-[rgba(12,212,170,0.2)] rounded-xl p-6 hover:border-[rgba(12,212,170,0.4)] transition-all">
      <div className="w-12 h-12 rounded-lg bg-[rgba(12,212,170,0.2)] border border-[rgba(12,212,170,0.3)] flex items-center justify-center mb-4 text-[#0cd4aa]">
        {icon}
      </div>
      <div className="text-sm text-[#0cd4aa] font-medium mb-2">{number}</div>
      <h3 className="text-xl mb-3 text-slate-900 dark:text-white font-semibold">{title}</h3>
      <p className="text-slate-500 dark:text-[#94a3b8] leading-relaxed">{description}</p>
    </div>
  );
}

function PricingCard({ name, price, period, description, features, highlighted, onNavigate }: any) {
  return (
    <div className={`backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,30,50,0.6)] border rounded-xl p-8 transition-all ${
      highlighted 
        ? 'border-[#0cd4aa] shadow-xl shadow-[rgba(12,212,170,0.2)] scale-105' 
        : 'border-[rgba(12,212,170,0.2)] hover:border-[rgba(12,212,170,0.4)]'
    }`}>
      {highlighted && (
        <Badge className="mb-4 bg-[#0cd4aa] text-[#0a1628]">Most Popular</Badge>
      )}
      <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">{name}</h3>
      <p className="text-slate-500 dark:text-[#94a3b8] mb-6">{description}</p>
      <div className="mb-6">
        {price === 'Custom' ? (
          <div className="text-4xl font-bold text-slate-900 dark:text-white">Custom</div>
        ) : (
          <div>
            <span className="text-4xl font-bold text-slate-900 dark:text-white">${price}</span>
            {period && <span className="text-slate-500 dark:text-[#94a3b8]">/{period}</span>}
          </div>
        )}
      </div>
      <Button 
        className={`w-full mb-6 rounded-md ${
          highlighted 
            ? 'bg-[#0cd4aa] text-[#0a1628] hover:bg-[#0be4ba]' 
            : 'backdrop-blur-md bg-slate-100 dark:bg-[rgba(30,58,95,0.3)] border border-[rgba(12,212,170,0.3)] text-slate-700 dark:text-[#e2e8f0] hover:bg-slate-200 dark:hover:bg-[rgba(30,58,95,0.5)]'
        }`}
        onClick={() => onNavigate?.(price === 'Custom' ? 'contact' : 'signup-enterprise')}
      >
        {price === 'Custom' ? 'Contact Sales' : 'Get Started'}
      </Button>
      <ul className="space-y-3">
        {features.map((feature: string, index: number) => (
          <li key={index} className="flex items-start gap-2 text-slate-500 dark:text-[#94a3b8]">
            <Check className="w-5 h-5 text-[#0cd4aa] flex-shrink-0 mt-0.5" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TestimonialCard({ quote, author, role, company }: any) {
  return (
    <div className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,30,50,0.6)] border border-[rgba(12,212,170,0.2)] rounded-xl p-6 hover:border-[rgba(12,212,170,0.3)] transition-all">
      <div className="flex gap-1 mb-4">
        {[...Array(5)].map((_, i) => (
          <Star key={i} className="w-4 h-4 fill-[#0cd4aa] text-[#0cd4aa]" />
        ))}
      </div>
      <p className="text-slate-500 dark:text-[#94a3b8] mb-6 leading-relaxed">{quote}</p>
      <div>
        <div className="font-semibold text-slate-900 dark:text-white">{author}</div>
        <div className="text-sm text-slate-500 dark:text-[#94a3b8]">{role}, {company}</div>
      </div>
    </div>
  );
}

function AgencyFeatureCard({ icon, title, description }: any) {
  return (
    <div className="backdrop-blur-xl bg-white/70 dark:bg-[rgba(15,30,50,0.5)] border border-[rgba(12,212,170,0.2)] rounded-xl p-6 hover:border-[rgba(12,212,170,0.4)] transition-all">
      <div className="w-12 h-12 rounded-lg bg-[rgba(12,212,170,0.2)] border border-[rgba(12,212,170,0.3)] flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="text-lg mb-3 text-slate-900 dark:text-white font-semibold">{title}</h3>
      <p className="text-slate-500 dark:text-[#94a3b8] leading-relaxed">{description}</p>
    </div>
  );
}