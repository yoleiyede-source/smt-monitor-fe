import { CreditCard, Wallet, X } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

interface BillingTypeSelectorProps {
  onClose: () => void;
  onSelectType: (type: 'subscription' | 'pay-as-you-use') => void;
}

export default function BillingTypeSelector({ onClose, onSelectType }: BillingTypeSelectorProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[rgba(0,0,0,0.8)] backdrop-blur-sm">
      <div className="relative w-full max-w-4xl backdrop-blur-xl bg-white dark:bg-[rgba(15,15,26,0.95)] border border-[rgba(0,240,255,0.3)] rounded-2xl shadow-[0_0_50px_rgba(0,240,255,0.2)]">
        {/* Header */}
        <div className="flex justify-between items-start p-6 border-b border-slate-200 dark:border-[rgba(0,240,255,0.2)]">
          <div>
            <h2 className="text-3xl mb-2 bg-gradient-to-r from-[#00f0ff] to-[#a855f7] bg-clip-text text-transparent font-bold">
              Choose Your Billing Plan
            </h2>
            <p className="text-slate-500 dark:text-[#9ca3af]">Select how you'd like to be billed for your monitoring services</p>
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

        {/* Billing Options */}
        <div className="p-8">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Pay As You Use */}
            <BillingOption
              icon={<Wallet className="w-8 h-8" />}
              title="Pay As You Use"
              description="Perfect for flexible monitoring needs"
              features={[
                'Pay only for what you use',
                'No long-term commitment',
                'Scale up or down anytime',
                'Ideal for campaigns & events',
                'Real-time budget control'
              ]}
              pricing="Starting at $0.10 per mention"
              recommended={true}
              color="from-[#00f0ff] to-[#0891b2]"
              onClick={() => onSelectType('pay-as-you-use')}
            />

            {/* Subscription */}
            <BillingOption
              icon={<CreditCard className="w-8 h-8" />}
              title="Subscription"
              description="Best for ongoing monitoring"
              features={[
                'Predictable monthly costs',
                'Unlimited mentions',
                'Priority support',
                'Advanced analytics',
                'Custom reports'
              ]}
              pricing="Starting at $99/month"
              recommended={false}
              color="from-[#a855f7] to-[#7c3aed]"
              onClick={() => onSelectType('subscription')}
            />
          </div>

          <div className="mt-6 p-4 backdrop-blur-md bg-[rgba(0,240,255,0.05)] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] rounded-xl">
            <p className="text-sm text-slate-500 dark:text-[#9ca3af] text-center">
              <span className="text-[#00f0ff]">💡 Tip:</span> You can switch between billing types at any time. Choose what works best for your current needs.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function BillingOption({ 
  icon, 
  title, 
  description, 
  features, 
  pricing, 
  recommended, 
  color,
  onClick 
}: { 
  icon: React.ReactNode; 
  title: string; 
  description: string; 
  features: string[]; 
  pricing: string; 
  recommended: boolean;
  color: string;
  onClick: () => void;
}) {
  return (
    <div 
      className={`relative group cursor-pointer transition-all ${
        recommended ? 'transform scale-105' : ''
      }`}
      onClick={onClick}
    >
      {recommended && (
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-10">
          <Badge className="bg-gradient-to-r from-[#f59e0b] to-[#d97706] text-white border-0 shadow-[0_0_20px_rgba(245,158,11,0.5)]">
            Recommended
          </Badge>
        </div>
      )}
      
      <div className={`absolute inset-0 bg-gradient-to-br ${color} opacity-0 group-hover:opacity-100 transition-opacity blur-xl`} />
      
      <div className={`relative backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border-2 ${
        recommended 
          ? 'border-[rgba(0,240,255,0.4)]' 
          : 'border-slate-200 dark:border-[rgba(0,240,255,0.2)]'
      } rounded-2xl p-6 hover:border-[rgba(0,240,255,0.6)] transition-all h-full flex flex-col`}>
        {/* Icon */}
        <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-4 shadow-[0_0_30px_rgba(0,240,255,0.3)]`}>
          <div className="text-[#0a0a0f]">{icon}</div>
        </div>

        {/* Title & Description */}
        <h3 className="text-2xl mb-2 text-slate-800 dark:text-[#e0e7ff] font-bold">{title}</h3>
        <p className="text-slate-500 dark:text-[#9ca3af] mb-6">{description}</p>

        {/* Features */}
        <div className="flex-1 mb-6">
          <ul className="space-y-3">
            {features.map((feature, index) => (
              <li key={index} className="flex items-start gap-3">
                <div className={`w-5 h-5 rounded-full bg-gradient-to-br ${color} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                  <svg className="w-3 h-3 text-[#0a0a0f]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span className="text-sm text-slate-800 dark:text-[#e0e7ff]">{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Pricing */}
        <div className="pt-4 border-t border-slate-200 dark:border-[rgba(0,240,255,0.2)]">
          <p className="text-lg text-[#00f0ff] font-semibold mb-4">{pricing}</p>
          <Button 
            className={`w-full bg-gradient-to-r ${color} text-white hover:shadow-[0_0_30px_rgba(0,240,255,0.5)] transition-all`}
          >
            Select {title}
          </Button>
        </div>
      </div>
    </div>
  );
}
