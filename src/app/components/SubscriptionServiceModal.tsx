import { useState } from 'react';
import { X, Zap, Clock, Newspaper, Search, TrendingUp, Calendar } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';

interface SubscriptionServiceModalProps {
  onClose: () => void;
  onSubmit: (data: any) => void;
}

type MonitoringMode = 'instant' | 'automated' | 'press-coverage';
type SubscriptionPlan = 'starter' | 'professional' | 'enterprise';

export default function SubscriptionServiceModal({ onClose, onSubmit }: SubscriptionServiceModalProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedMode, setSelectedMode] = useState<MonitoringMode>('automated');
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan>('professional');
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    keywords: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    onSubmit({
      ...formData,
      keywords: formData.keywords.split(',').map(k => k.trim()),
      monitoringMode: selectedMode,
      subscriptionPlan: selectedPlan,
      budgetType: 'subscription',
      startDate: new Date().toISOString().split('T')[0],
    });
  };

  const modes = [
    {
      id: 'instant' as MonitoringMode,
      icon: <Zap className="w-6 h-6" />,
      title: 'Instant Monitor',
      description: 'Quick one-time brand check',
      color: 'from-[#f59e0b] to-[#d97706]',
      features: ['Immediate results', 'One-time scan', 'Quick insights']
    },
    {
      id: 'automated' as MonitoringMode,
      icon: <Clock className="w-6 h-6" />,
      title: 'Automated Monitoring',
      description: 'Continuous brand tracking',
      color: 'from-[#00f0ff] to-[#0891b2]',
      features: ['24/7 monitoring', 'Real-time alerts', 'Trend analysis']
    },
    {
      id: 'press-coverage' as MonitoringMode,
      icon: <Newspaper className="w-6 h-6" />,
      title: 'Press Coverage',
      description: 'Media and news tracking',
      color: 'from-[#a855f7] to-[#7c3aed]',
      features: ['News monitoring', 'PR tracking', 'Media mentions']
    }
  ];

  const plans = [
    {
      id: 'starter' as SubscriptionPlan,
      name: 'Starter',
      price: '$99/month',
      mentions: '10,000 mentions/month',
      keywords: 'Up to 10 keywords',
      reports: 'Basic reports',
      support: 'Email support',
      color: 'from-[#00f0ff] to-[#0891b2]'
    },
    {
      id: 'professional' as SubscriptionPlan,
      name: 'Professional',
      price: '$299/month',
      mentions: '50,000 mentions/month',
      keywords: 'Up to 50 keywords',
      reports: 'Advanced reports',
      support: 'Priority support',
      color: 'from-[#a855f7] to-[#7c3aed]',
      recommended: true
    },
    {
      id: 'enterprise' as SubscriptionPlan,
      name: 'Enterprise',
      price: '$799/month',
      mentions: 'Unlimited mentions',
      keywords: 'Unlimited keywords',
      reports: 'Custom reports',
      support: 'Dedicated account manager',
      color: 'from-[#ec4899] to-[#db2777]'
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[rgba(0,0,0,0.8)] backdrop-blur-sm">
      <div className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto backdrop-blur-xl bg-white dark:bg-[rgba(15,15,26,0.95)] border border-slate-300 dark:border-[rgba(0,240,255,0.3)] rounded-2xl shadow-[0_0_50px_rgba(0,240,255,0.2)]">
        {/* Header */}
        <div className="sticky top-0 z-10 backdrop-blur-xl bg-white dark:bg-[rgba(15,15,26,0.95)] flex justify-between items-start p-6 border-b border-slate-200 dark:border-[rgba(0,240,255,0.2)]">
          <div>
            <h2 className="text-3xl mb-2 bg-gradient-to-r from-[#00f0ff] to-[#a855f7] bg-clip-text text-transparent font-bold">
              Create Subscription Service
            </h2>
            <p className="text-slate-500 dark:text-[#9ca3af]">Set up your monthly monitoring subscription</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="hover:bg-[rgba(0,240,255,0.1)]"
          >
            <X className="w-5 h-5 text-slate-500 dark:text-[#9ca3af]" />
          </Button>
        </div>

        {/* Steps Indicator */}
        <div className="px-6 pt-6 pb-4">
          <div className="flex items-center gap-4">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex items-center gap-4 flex-1">
                <div className="flex items-center gap-3 flex-1">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all ${
                    currentStep >= step
                      ? 'bg-gradient-to-r from-[#00f0ff] to-[#a855f7] text-[#0a0a0f] shadow-[0_0_20px_rgba(0,240,255,0.5)]'
                      : 'bg-slate-200 dark:bg-[rgba(100,100,140,0.2)] text-slate-400 dark:text-[#6b7280]'
                  }`}>
                    {step}
                  </div>
                  <span className={`text-sm ${currentStep >= step ? 'text-slate-800 dark:text-[#e0e7ff]' : 'text-slate-400 dark:text-[#6b7280]'}`}>
                    {step === 1 ? 'Mode' : step === 2 ? 'Plan' : 'Details'}
                  </span>
                </div>
                {step < 3 && (
                  <div className={`h-1 flex-1 rounded-full transition-all ${
                    currentStep > step
                      ? 'bg-gradient-to-r from-[#00f0ff] to-[#a855f7]'
                      : 'bg-slate-200 dark:bg-[rgba(100,100,140,0.2)]'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Step 1: Select Monitoring Mode */}
          {currentStep === 1 && (
            <div className="p-6">
              <h3 className="text-xl mb-4 text-slate-800 dark:text-[#e0e7ff]">Select Monitoring Mode</h3>
              <div className="grid md:grid-cols-3 gap-6">
                {modes.map((mode) => (
                  <ModeCard
                    key={mode.id}
                    icon={mode.icon}
                    title={mode.title}
                    description={mode.description}
                    features={mode.features}
                    color={mode.color}
                    selected={selectedMode === mode.id}
                    onClick={() => setSelectedMode(mode.id)}
                  />
                ))}
              </div>
              <div className="mt-6 flex justify-end">
                <Button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="bg-gradient-to-r from-[#00f0ff] to-[#a855f7] text-[#0a0a0f] hover:shadow-[0_0_30px_rgba(0,240,255,0.5)]"
                >
                  Next Step
                </Button>
              </div>
            </div>
          )}

          {/* Step 2: Select Subscription Plan */}
          {currentStep === 2 && (
            <div className="p-6">
              <h3 className="text-xl mb-4 text-slate-800 dark:text-[#e0e7ff]">Choose Your Plan</h3>
              <div className="grid md:grid-cols-3 gap-6">
                {plans.map((plan) => (
                  <PlanCard
                    key={plan.id}
                    name={plan.name}
                    price={plan.price}
                    mentions={plan.mentions}
                    keywords={plan.keywords}
                    reports={plan.reports}
                    support={plan.support}
                    color={plan.color}
                    recommended={plan.recommended}
                    selected={selectedPlan === plan.id}
                    onClick={() => setSelectedPlan(plan.id)}
                  />
                ))}
              </div>
              <div className="mt-6 flex justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCurrentStep(1)}
                  className="border-slate-300 dark:border-[rgba(0,240,255,0.3)] text-[#00f0ff] hover:bg-[rgba(0,240,255,0.1)]"
                >
                  Back
                </Button>
                <Button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  className="bg-gradient-to-r from-[#00f0ff] to-[#a855f7] text-[#0a0a0f] hover:shadow-[0_0_30px_rgba(0,240,255,0.5)]"
                >
                  Next Step
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Service Details */}
          {currentStep === 3 && (
            <div className="p-6">
              <h3 className="text-xl mb-6 text-slate-800 dark:text-[#e0e7ff]">Service Details</h3>
              <div className="space-y-6">
                <div>
                  <Label htmlFor="name" className="text-slate-800 dark:text-[#e0e7ff]">Service Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Brand Monitoring"
                    className="mt-2 bg-slate-100 dark:bg-[rgba(15,15,26,0.6)] border-slate-200 dark:border-[rgba(0,240,255,0.2)] text-slate-800 dark:text-[#e0e7ff] placeholder:text-slate-400 dark:placeholder:text-[#6b7280]"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="description" className="text-slate-800 dark:text-[#e0e7ff]">Description</Label>
                  <Input
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Describe what you're monitoring..."
                    className="mt-2 bg-slate-100 dark:bg-[rgba(15,15,26,0.6)] border-slate-200 dark:border-[rgba(0,240,255,0.2)] text-slate-800 dark:text-[#e0e7ff] placeholder:text-slate-400 dark:placeholder:text-[#6b7280]"
                  />
                </div>

                <div>
                  <Label htmlFor="keywords" className="text-slate-800 dark:text-[#e0e7ff]">Keywords (comma-separated)</Label>
                  <Input
                    id="keywords"
                    value={formData.keywords}
                    onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
                    placeholder="brand name, #hashtag, competitor"
                    className="mt-2 bg-slate-100 dark:bg-[rgba(15,15,26,0.6)] border-slate-200 dark:border-[rgba(0,240,255,0.2)] text-slate-800 dark:text-[#e0e7ff] placeholder:text-slate-400 dark:placeholder:text-[#6b7280]"
                    required
                  />
                </div>

                {/* Summary */}
                <div className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(0,240,255,0.05)] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] rounded-xl p-6">
                  <h4 className="text-lg mb-4 text-slate-800 dark:text-[#e0e7ff] font-semibold">Summary</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-[#9ca3af]">Monitoring Mode:</span>
                      <span className="text-[#00f0ff]">{modes.find(m => m.id === selectedMode)?.title}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-[#9ca3af]">Subscription Plan:</span>
                      <span className="text-[#a855f7]">{plans.find(p => p.id === selectedPlan)?.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-[#9ca3af]">Monthly Cost:</span>
                      <span className="text-[#ec4899] font-semibold">{plans.find(p => p.id === selectedPlan)?.price}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCurrentStep(2)}
                  className="border-slate-300 dark:border-[rgba(0,240,255,0.3)] text-[#00f0ff] hover:bg-[rgba(0,240,255,0.1)]"
                >
                  Back
                </Button>
                <Button
                  type="submit"
                  className="bg-gradient-to-r from-[#00f0ff] to-[#a855f7] text-[#0a0a0f] hover:shadow-[0_0_30px_rgba(0,240,255,0.5)]"
                >
                  Create Service
                </Button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

function ModeCard({ icon, title, description, features, color, selected, onClick }: any) {
  return (
    <div
      className={`relative group cursor-pointer transition-all ${selected ? 'scale-105' : ''}`}
      onClick={onClick}
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${color} ${selected ? 'opacity-100' : 'opacity-0'} group-hover:opacity-100 transition-opacity blur-xl`} />
      <div className={`relative backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border-2 ${
        selected ? 'border-[rgba(0,240,255,0.6)]' : 'border-slate-200 dark:border-[rgba(0,240,255,0.2)]'
      } rounded-xl p-6 hover:border-slate-400 dark:hover:border-[rgba(0,240,255,0.4)] transition-all`}>
        <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-4`}>
          <div className="text-[#0a0a0f]">{icon}</div>
        </div>
        <h3 className="text-lg mb-2 text-slate-800 dark:text-[#e0e7ff] font-semibold">{title}</h3>
        <p className="text-sm text-slate-500 dark:text-[#9ca3af] mb-4">{description}</p>
        <ul className="space-y-2">
          {features.map((feature: string, index: number) => (
            <li key={index} className="flex items-center gap-2 text-sm text-slate-500 dark:text-[#9ca3af]">
              <div className="w-1.5 h-1.5 rounded-full bg-[#00f0ff]" />
              {feature}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function PlanCard({ name, price, mentions, keywords, reports, support, color, recommended, selected, onClick }: any) {
  return (
    <div
      className={`relative group cursor-pointer transition-all ${selected ? 'scale-105' : ''}`}
      onClick={onClick}
    >
      {recommended && (
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-10">
          <Badge className="bg-gradient-to-r from-[#f59e0b] to-[#d97706] text-white border-0 shadow-[0_0_20px_rgba(245,158,11,0.5)]">
            Most Popular
          </Badge>
        </div>
      )}

      <div className={`absolute inset-0 bg-gradient-to-br ${color} ${selected ? 'opacity-100' : 'opacity-0'} group-hover:opacity-100 transition-opacity blur-xl`} />
      <div className={`relative backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border-2 ${
        selected ? 'border-[rgba(0,240,255,0.6)]' : 'border-slate-200 dark:border-[rgba(0,240,255,0.2)]'
      } rounded-xl p-6 hover:border-slate-400 dark:hover:border-[rgba(0,240,255,0.4)] transition-all h-full flex flex-col`}>
        <h3 className="text-2xl mb-2 text-slate-800 dark:text-[#e0e7ff] font-bold">{name}</h3>
        <p className="text-3xl mb-6 bg-gradient-to-r from-[#00f0ff] to-[#a855f7] bg-clip-text text-transparent font-bold">{price}</p>

        <div className="flex-1 space-y-3 mb-6">
          <div className="flex items-start gap-2">
            <TrendingUp className="w-5 h-5 text-[#00f0ff] flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-slate-800 dark:text-[#e0e7ff]">{mentions}</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Search className="w-5 h-5 text-[#a855f7] flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-slate-800 dark:text-[#e0e7ff]">{keywords}</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Calendar className="w-5 h-5 text-[#ec4899] flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-slate-800 dark:text-[#e0e7ff]">{reports}</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Badge className="bg-[rgba(0,240,255,0.2)] text-[#00f0ff] border-[rgba(0,240,255,0.3)]" />
            <div>
              <p className="text-sm text-slate-800 dark:text-[#e0e7ff]">{support}</p>
            </div>
          </div>
        </div>

        {selected && (
          <div className="flex items-center justify-center gap-2 p-3 bg-gradient-to-r from-[rgba(0,240,255,0.2)] to-[rgba(168,85,247,0.2)] rounded-lg border border-[rgba(0,240,255,0.4)]">
            <div className="w-2 h-2 rounded-full bg-[#00f0ff] shadow-[0_0_10px_rgba(0,240,255,0.8)]" />
            <span className="text-sm text-[#00f0ff] font-semibold">Selected</span>
          </div>
        )}
      </div>
    </div>
  );
}
