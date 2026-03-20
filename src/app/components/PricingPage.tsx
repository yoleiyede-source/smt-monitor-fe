import { useState } from 'react';
import { BarChart3, DollarSign, Zap, ArrowRight, Info, Check, HelpCircle, ChevronDown } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import Navigation from './Navigation';
import Footer from './Footer';
import ScheduleDemoModal, { DemoFormData } from './ScheduleDemoModal';

interface PricingPageProps {
  onNavigate: (page: string) => void;
}

export default function PricingPage({ onNavigate }: PricingPageProps) {
  const [payAsYouGo, setPayAsYouGo] = useState({
    budget: 500,
    duration: 30,
    keywords: 10,
    refreshInterval: 4
  });
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const [showDemoModal, setShowDemoModal] = useState(false);

  const calculatePayAsYouGo = () => {
    const costPerRefresh = 0.8;
    const refreshesPerDay = 24 / payAsYouGo.refreshInterval;
    const totalRefreshes = refreshesPerDay * payAsYouGo.duration * payAsYouGo.keywords;
    return totalRefreshes * costPerRefresh;
  };

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  const handleScheduleDemo = (data: DemoFormData) => {
    console.log('Demo scheduled:', data);
    setShowDemoModal(false);
    // Here you would typically send the data to your backend
    alert(`Thank you, ${data.firstName}! We'll contact you shortly to confirm your demo on ${data.preferredDate} at ${data.preferredTime}.`);
  };

  return (
    <div className="w-full bg-slate-50 dark:bg-[#0a1628] text-slate-800 dark:text-[#e2e8f0] overflow-hidden">
      {/* Subtle Background */}
      <div className="fixed inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-b from-slate-100 via-slate-50 to-slate-50 dark:from-[#0f2235] dark:via-[#0a1628] dark:to-[#0a1628]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(12,212,170,0.08),transparent_50%)]" />
      </div>

      <div className="relative z-10">
        {/* Navigation */}
        <Navigation onNavigate={onNavigate} activePage="pricing" />

        {/* Main Content */}
        <div className="py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <Badge className="mb-4 backdrop-blur-md bg-[rgba(12,212,170,0.1)] text-[#0cd4aa] border border-[rgba(12,212,170,0.3)]">
                <DollarSign className="w-3 h-3 mr-1" />
                Pricing
              </Badge>
              <h1 className="text-4xl md:text-5xl mb-4 text-slate-900 dark:text-white font-bold">
                Flexible Pricing for <span className="text-[#0cd4aa]">Every Business</span>
              </h1>
              <p className="text-lg text-slate-500 dark:text-[#94a3b8] mb-8">Pay only for what you use, or choose enterprise plans for unlimited access</p>
            </div>

            {/* Pay As You Go Section */}
            <div className="max-w-4xl mx-auto mb-16">
              <div className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,30,50,0.6)] border border-[rgba(12,212,170,0.2)] rounded-2xl p-8 md:p-10">
                <div className="text-center mb-8">
                  <div className="inline-flex items-center gap-2 mb-4">
                    <Zap className="w-6 h-6 text-[#0cd4aa]" />
                    <h2 className="text-2xl md:text-3xl text-slate-900 dark:text-white font-bold">
                      Pay As You Go
                    </h2>
                  </div>
                  <p className="text-slate-500 dark:text-[#94a3b8]">Facebook Ads-style flexible pricing - control your budget and duration</p>
                </div>

                <div className="grid md:grid-cols-4 gap-6 mb-8">
                  <div>
                    <label className="block text-sm font-medium text-slate-500 dark:text-[#94a3b8] mb-2">Total Budget ($)</label>
                    <input
                      type="number"
                      value={payAsYouGo.budget}
                      onChange={(e) => setPayAsYouGo({...payAsYouGo, budget: Number(e.target.value)})}
                      className="w-full backdrop-blur-md bg-white/80 dark:bg-[rgba(15,30,50,0.6)] border border-[rgba(12,212,170,0.3)] rounded-lg px-4 py-3 text-slate-900 dark:text-white focus:outline-none focus:border-[#0cd4aa] focus:ring-2 focus:ring-[rgba(12,212,170,0.2)]"
                      min="10"
                      step="10"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-500 dark:text-[#94a3b8] mb-2">Duration (days)</label>
                    <input
                      type="number"
                      value={payAsYouGo.duration}
                      onChange={(e) => setPayAsYouGo({...payAsYouGo, duration: Number(e.target.value)})}
                      className="w-full backdrop-blur-md bg-white/80 dark:bg-[rgba(15,30,50,0.6)] border border-[rgba(12,212,170,0.3)] rounded-lg px-4 py-3 text-slate-900 dark:text-white focus:outline-none focus:border-[#0cd4aa] focus:ring-2 focus:ring-[rgba(12,212,170,0.2)]"
                      min="1"
                      max="365"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-500 dark:text-[#94a3b8] mb-2">Keywords</label>
                    <input
                      type="number"
                      value={payAsYouGo.keywords}
                      onChange={(e) => setPayAsYouGo({...payAsYouGo, keywords: Number(e.target.value)})}
                      className="w-full backdrop-blur-md bg-white/80 dark:bg-[rgba(15,30,50,0.6)] border border-[rgba(12,212,170,0.3)] rounded-lg px-4 py-3 text-slate-900 dark:text-white focus:outline-none focus:border-[#0cd4aa] focus:ring-2 focus:ring-[rgba(12,212,170,0.2)]"
                      min="1"
                      max="100"
                    />
                  </div>
                  <div>
                    <label className="flex items-center gap-1 text-sm font-medium text-slate-500 dark:text-[#94a3b8] mb-2">
                      Check Interval (hours)
                      <div className="group relative">
                        <Info className="w-3.5 h-3.5 text-[#0cd4aa] cursor-help" />
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 backdrop-blur-xl bg-white/95 dark:bg-[rgba(15,30,50,0.95)] border border-[rgba(12,212,170,0.3)] rounded-lg text-xs text-slate-700 dark:text-[#e2e8f0] opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                          <div className="font-semibold text-[#0cd4aa] mb-1">Check Interval</div>
                          How often we scan for new mentions and send you notifications. For example, every 4 hours means you'll receive 6 updates per day. Lower intervals = more frequent updates.
                          <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-[rgba(12,212,170,0.3)]"></div>
                        </div>
                      </div>
                    </label>
                    <input
                      type="number"
                      value={payAsYouGo.refreshInterval}
                      onChange={(e) => setPayAsYouGo({...payAsYouGo, refreshInterval: Number(e.target.value)})}
                      onFocus={(e) => e.target.select()}
                      className="w-full backdrop-blur-md bg-white/80 dark:bg-[rgba(15,30,50,0.6)] border border-[rgba(12,212,170,0.3)] rounded-lg px-4 py-3 text-slate-900 dark:text-white focus:outline-none focus:border-[#0cd4aa] focus:ring-2 focus:ring-[rgba(12,212,170,0.2)]"
                      min="1"
                      max="24"
                    />
                  </div>
                </div>

                <div className="backdrop-blur-md bg-[rgba(12,212,170,0.05)] border border-[rgba(12,212,170,0.2)] rounded-xl p-6 mb-6">
                  <div className="grid md:grid-cols-3 gap-6 mb-4">
                    <div>
                      <div className="text-slate-500 dark:text-[#94a3b8] text-sm mb-1">Estimated Total</div>
                      <div className="text-3xl font-bold text-slate-900 dark:text-white">${calculatePayAsYouGo().toFixed(2)}</div>
                    </div>
                    <div>
                      <div className="text-slate-500 dark:text-[#94a3b8] text-sm mb-1">Checks per Day</div>
                      <div className="text-3xl font-bold text-[#0cd4aa]">{(24 / payAsYouGo.refreshInterval).toFixed(0)}x</div>
                    </div>
                    <div>
                      <div className="flex items-center gap-1 text-slate-500 dark:text-[#94a3b8] text-sm mb-1">
                        <span>Cost per Check</span>
                        <div className="group relative">
                          <Info className="w-3 h-3 text-[#0cd4aa] cursor-help" />
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 p-3 backdrop-blur-xl bg-white/95 dark:bg-[rgba(15,30,50,0.95)] border border-[rgba(12,212,170,0.3)] rounded-lg text-xs text-slate-700 dark:text-[#e2e8f0] opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 whitespace-normal">
                            Each time we scan for mentions and send notifications, that's one check. Price is $0.8 per check per keyword.
                            <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-[rgba(12,212,170,0.3)]"></div>
                          </div>
                        </div>
                      </div>
                      <div className="text-3xl font-bold text-slate-500 dark:text-[#94a3b8]">$0.8/check</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 text-sm text-slate-500 dark:text-[#94a3b8] pt-4 border-t border-[rgba(12,212,170,0.2)]">
                    <Info className="w-4 h-4 mt-0.5 text-[#0cd4aa] flex-shrink-0" />
                    <p>Your campaign automatically pauses when budget is reached or duration ends. No surprises, total control.</p>
                  </div>
                </div>

                <div className="text-center">
                  <Button 
                    className="bg-[#0cd4aa] text-[#0a1628] hover:bg-[#0be4ba] rounded-md px-8" 
                    size="lg"
                    onClick={() => onNavigate('single-user')}
                  >
                    Start Pay-As-You-Go Campaign
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Enterprise Subscription Plans */}
            <div className="mb-8">
              <div className="text-center mb-8">
                <h2 className="text-2xl md:text-3xl mb-4 text-slate-900 dark:text-white font-bold">
                  <span className="text-[#0cd4aa]">Enterprise Subscriptions</span>
                </h2>
                <p className="text-slate-500 dark:text-[#94a3b8] mb-6">Unlimited monitoring with predictable monthly or annual billing</p>
                
                {/* Billing Toggle */}
                <div className="flex items-center justify-center gap-3">
                  <span className={`text-sm ${billingCycle === 'monthly' ? 'text-slate-900 dark:text-white font-medium' : 'text-slate-500 dark:text-[#94a3b8]'}`}>Monthly</span>
                  <button
                    onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'annual' : 'monthly')}
                    className="relative w-14 h-7 backdrop-blur-md bg-[rgba(12,212,170,0.2)] border border-[rgba(12,212,170,0.3)] rounded-full transition-colors"
                  >
                    <div className={`absolute top-1 ${billingCycle === 'monthly' ? 'left-1' : 'left-7'} w-5 h-5 bg-[#0cd4aa] rounded-full transition-all`}></div>
                  </button>
                  <span className={`text-sm ${billingCycle === 'annual' ? 'text-slate-900 dark:text-white font-medium' : 'text-slate-500 dark:text-[#94a3b8]'}`}>
                    Annual
                    <Badge className="ml-2 bg-[#0cd4aa] text-[#0a1628] text-xs">Save 20%</Badge>
                  </span>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-8 mb-16">
              <PricingCard 
                name="Professional"
                price={billingCycle === 'monthly' ? '199' : '159'}
                period={billingCycle === 'monthly' ? 'month' : 'month'}
                description="For growing businesses and agencies"
                features={[
                  'All 3 monitoring modes',
                  'Unlimited keywords',
                  '100,000 mentions/month',
                  'Advanced sentiment analysis',
                  'Multi-channel alerts',
                  '90-day data history',
                  '10 team members',
                  'API access',
                  'Custom reports & exports'
                ]}
                highlighted={false}
                onNavigate={onNavigate}
              />
              <PricingCard 
                name="Business"
                price={billingCycle === 'monthly' ? '499' : '399'}
                period={billingCycle === 'monthly' ? 'month' : 'month'}
                description="For larger teams with advanced needs"
                features={[
                  'Everything in Professional',
                  'Unlimited mentions',
                  'White-label reporting',
                  '1-year data history',
                  '25 team members',
                  'Priority support',
                  'Dedicated account manager',
                  'Custom integrations',
                  'Advanced analytics & AI insights'
                ]}
                highlighted={true}
                onNavigate={onNavigate}
              />
              <PricingCard 
                name="Enterprise"
                price="Custom"
                period=""
                description="For organizations requiring full control"
                features={[
                  'Everything in Business',
                  'Unlimited team members',
                  'Unlimited data retention',
                  'On-premise deployment option',
                  'Custom AI training',
                  'SLA guarantee (99.9%)',
                  '24/7 premium support',
                  'Custom feature development',
                  'Dedicated infrastructure'
                ]}
                highlighted={false}
                onNavigate={onNavigate}
              />
            </div>

            {/* FAQ Section */}
            <div className="max-w-7xl mx-auto mb-16">
              <div className="text-center mb-8">
                <Badge className="mb-4 backdrop-blur-md bg-[rgba(12,212,170,0.1)] text-[#0cd4aa] border border-[rgba(12,212,170,0.3)]">
                  <HelpCircle className="w-3 h-3 mr-1" />
                  FAQ
                </Badge>
                <h2 className="text-2xl md:text-3xl text-slate-900 dark:text-white font-bold mb-2">
                  Frequently Asked Questions
                </h2>
                <p className="text-slate-500 dark:text-[#94a3b8]">Everything you need to know about our pricing</p>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <FAQItem
                  question="What is Pay As You Go pricing?"
                  answer="Pay As You Go is our flexible pricing model that works like Facebook Ads. You set a total budget and campaign duration, then pay only for the keywords you monitor during that period. Your campaign automatically pauses when your budget is reached or the duration ends - giving you complete control with no surprises."
                  isOpen={openFaqIndex === 0}
                  onToggle={() => toggleFaq(0)}
                />
                
                <FAQItem
                  question="Can I switch between plans?"
                  answer="Yes! You can upgrade or downgrade your plan at any time. When upgrading, you'll get immediate access to new features. When downgrading, changes take effect at the end of your current billing cycle, so you won't lose any paid time."
                  isOpen={openFaqIndex === 1}
                  onToggle={() => toggleFaq(1)}
                />
                
                <FAQItem
                  question="What's the difference between Pay As You Go and Enterprise plans?"
                  answer="Pay As You Go is perfect for campaigns with defined budgets and timelines - you only pay for what you use. Enterprise plans offer unlimited monitoring with predictable monthly/annual billing, unlimited keywords, team members, and advanced features like white-label reporting and dedicated support."
                  isOpen={openFaqIndex === 2}
                  onToggle={() => toggleFaq(2)}
                />
                
                <FAQItem
                  question="Do you offer discounts for annual billing?"
                  answer="Yes! Annual plans save you 20% compared to monthly billing. For example, the Professional plan is $159/month when billed annually (vs $199/month), and Business is $399/month annually (vs $499/month). That's 2 months free every year!"
                  isOpen={openFaqIndex === 3}
                  onToggle={() => toggleFaq(3)}
                />
                
                <FAQItem
                  question="What happens when I reach my mention limit?"
                  answer="On Professional plans, you get 100,000 mentions per month. If you exceed this, we'll notify you and you can upgrade to Business (unlimited mentions) or purchase additional mention packs. Your monitoring continues uninterrupted - we never cut you off mid-campaign."
                  isOpen={openFaqIndex === 4}
                  onToggle={() => toggleFaq(4)}
                />
                
                <FAQItem
                  question="Is there a free trial?"
                  answer="Yes! We offer a 14-day free trial on all Enterprise plans. You'll get full access to all features so you can test everything before committing. For Pay As You Go, you can start with as little as $10 to try the platform."
                  isOpen={openFaqIndex === 5}
                  onToggle={() => toggleFaq(5)}
                />
                
                <FAQItem
                  question="What payment methods do you accept?"
                  answer="We accept all major credit cards (Visa, Mastercard, American Express, Discover), PayPal, and wire transfers for Enterprise customers. All payments are processed securely through industry-standard encryption."
                  isOpen={openFaqIndex === 6}
                  onToggle={() => toggleFaq(6)}
                />
                
                <FAQItem
                  question="Can I get a refund?"
                  answer="Yes. We offer a 30-day money-back guarantee on all Enterprise subscriptions. If you're not satisfied within the first 30 days, we'll provide a full refund. For Pay As You Go campaigns, unused budget is always refundable."
                  isOpen={openFaqIndex === 7}
                  onToggle={() => toggleFaq(7)}
                />
                
                <FAQItem
                  question="Do you offer agency or reseller pricing?"
                  answer="Absolutely! We offer special partner pricing with up to 40% off for PR agencies and resellers. You'll get access to our multi-client dashboard, white-label solutions, and dedicated partner support. Contact our sales team to become a partner."
                  isOpen={openFaqIndex === 8}
                  onToggle={() => toggleFaq(8)}
                />
                
                <FAQItem
                  question="How does the cost per keyword work?"
                  answer="For Pay As You Go, each keyword costs $2 per day. So if you monitor 10 keywords for 30 days, that's $600 total (10 keywords × $2/day × 30 days). You can track unlimited variations and Boolean queries under each keyword at no extra cost."
                  isOpen={openFaqIndex === 9}
                  onToggle={() => toggleFaq(9)}
                />
              </div>

              {/* Still have questions CTA */}
              <div className="mt-12 text-center backdrop-blur-md bg-[rgba(12,212,170,0.05)] border border-[rgba(12,212,170,0.2)] rounded-xl p-8">
                <h3 className="text-xl text-slate-900 dark:text-white font-bold mb-2">Still have questions?</h3>
                <p className="text-slate-500 dark:text-[#94a3b8] mb-6">Our team is here to help you choose the right plan</p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button 
                    className="bg-[#0cd4aa] text-[#0a1628] hover:bg-[#0be4ba] rounded-md"
                    size="lg"
                    onClick={() => onNavigate('contact')}
                  >
                    Contact Sales
                  </Button>
                  <Button 
                    variant="outline"
                    className="backdrop-blur-md bg-[rgba(30,58,95,0.3)] border border-[rgba(12,212,170,0.3)] text-slate-700 dark:text-[#e2e8f0] hover:bg-[rgba(30,58,95,0.5)] rounded-md"
                    size="lg"
                    onClick={() => setShowDemoModal(true)}
                  >
                    Schedule a Demo
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <Footer onNavigate={onNavigate} />
      </div>

      {/* Schedule Demo Modal */}
      {showDemoModal && (
        <ScheduleDemoModal
          onClose={() => setShowDemoModal(false)}
          onSubmit={handleScheduleDemo}
        />
      )}
    </div>
  );
}

function PricingCard({ name, price, period, description, features, highlighted, onNavigate }: any) {
  return (
    <div className={`backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,30,50,0.6)] border rounded-xl p-8 transition-all ${
      highlighted 
        ? 'border-[#0cd4aa] shadow-lg shadow-[rgba(12,212,170,0.15)]' 
        : 'border-[rgba(12,212,170,0.2)] hover:border-[rgba(12,212,170,0.35)]'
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
            : 'backdrop-blur-md bg-[rgba(30,58,95,0.3)] border border-[rgba(12,212,170,0.3)] text-slate-700 dark:text-[#e2e8f0] hover:bg-[rgba(30,58,95,0.5)]'
        }`}
        onClick={() => onNavigate(price === 'Custom' ? 'contact' : 'single-user')}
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

function FAQItem({ question, answer, isOpen, onToggle }: any) {
  return (
    <div className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,30,50,0.6)] border border-[rgba(12,212,170,0.2)] rounded-xl p-6 hover:border-[rgba(12,212,170,0.3)] transition-all cursor-pointer" onClick={onToggle}>
      <div className="flex items-start justify-between gap-4">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{question}</h3>
        <ChevronDown className={`w-5 h-5 text-[#0cd4aa] flex-shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </div>
      {isOpen && (
        <div className="text-slate-500 dark:text-[#94a3b8] mt-4 leading-relaxed">
          {answer}
        </div>
      )}
    </div>
  );
}