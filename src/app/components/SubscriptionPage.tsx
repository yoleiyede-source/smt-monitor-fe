import { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft, CreditCard, Zap, CheckCircle, XCircle, Clock,
  Coins, RefreshCw, ChevronDown, ChevronUp,
  Loader2, AlertCircle, Star, Info
} from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import {
  billingService,
  Plan,
  Subscription,
  ActiveSubscriptionResponse,
  TokenBalance,
} from '../../services/billing.service';

interface SubscriptionPageProps {
  onBack: () => void;
  alertMessage?: string;
  userType?: 'individual' | 'enterprise' | 'agency';
  onViewBillingRecords?: () => void;
}

const PLAN_TYPE_ORDER = ['free', 'basic', 'standard', 'premium'];

const PLAN_COLORS: Record<string, { color: string; textColor: string; borderColor: string }> = {
  free: {
    color: 'from-[#6b7280] to-[#4b5563]',
    textColor: 'text-[#9ca3af]',
    borderColor: 'border-[rgba(107,114,128,0.4)]',
  },
  basic: {
    color: 'from-[#00f0ff] to-[#0891b2]',
    textColor: 'text-[#00f0ff]',
    borderColor: 'border-[rgba(0,240,255,0.4)]',
  },
  standard: {
    color: 'from-[#a855f7] to-[#7c3aed]',
    textColor: 'text-[#a855f7]',
    borderColor: 'border-[rgba(168,85,247,0.4)]',
  },
  premium: {
    color: 'from-[#f59e0b] to-[#d97706]',
    textColor: 'text-[#f59e0b]',
    borderColor: 'border-[rgba(245,158,11,0.4)]',
  },
};

const STATUS_CONFIG: Record<string, { color: string; icon: React.ReactNode }> = {
  active: { color: 'text-[#10b981] border-[rgba(16,185,129,0.3)] bg-[rgba(16,185,129,0.1)]', icon: <CheckCircle className="w-3 h-3" /> },
  cancelled: { color: 'text-[#ef4444] border-[rgba(239,68,68,0.3)] bg-[rgba(239,68,68,0.1)]', icon: <XCircle className="w-3 h-3" /> },
  expired: { color: 'text-[#f59e0b] border-[rgba(245,158,11,0.3)] bg-[rgba(245,158,11,0.1)]', icon: <Clock className="w-3 h-3" /> },
  inactive: { color: 'text-[#6b7280] border-[rgba(107,114,128,0.3)] bg-[rgba(107,114,128,0.1)]', icon: <Clock className="w-3 h-3" /> },
};

export default function SubscriptionPage({ onBack, alertMessage, userType, onViewBillingRecords }: SubscriptionPageProps) {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [subData, setSubData] = useState<ActiveSubscriptionResponse | null>(null);
  const [tokenBalance, setTokenBalance] = useState<TokenBalance | null>(null);
  const [history, setHistory] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isVerified, setIsVerified] = useState<boolean | null>(null);
  const [resendingEmail, setResendingEmail] = useState(false);
  const [resendMsg, setResendMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [subscribing, setSubscribing] = useState<number | null>(null);
  const [paymentStep, setPaymentStep] = useState<'idle' | 'loading' | 'popup' | 'activating'>('idle');
  const [userEmail, setUserEmail] = useState<string>('');
  const [showHistory, setShowHistory] = useState(false);
  const [showTopUp, setShowTopUp] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState('');
  const [toppingUp, setToppingUp] = useState(false);
  const [topUpStep, setTopUpStep] = useState<'idle' | 'loading' | 'popup' | 'confirming'>('idle');
  const [topUpMsg, setTopUpMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [modalAmount, setModalAmount] = useState('');
  const [modalStep, setModalStep] = useState<'idle' | 'loading' | 'popup' | 'confirming'>('idle');
  const [modalMsg, setModalMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [modalBusy, setModalBusy] = useState(false);
  const [modalPlanId, setModalPlanId] = useState<number | null>(null);
const [subscribeMsg, setSubscribeMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [billingCycleFilter, setBillingCycleFilter] = useState<'monthly' | 'yearly'>('monthly');

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [plansRes, subRes, tokensRes, verifyRes, historyRes] = await Promise.all([
        billingService.getPlans('individual'),
        billingService.getActiveSubscription(),
        billingService.getTokenBalance(),
        billingService.getVerificationStatus(),
        billingService.getSubscriptionHistory().catch(() => [] as Subscription[]),
      ]);
      setPlans(plansRes);
      setSubData(subRes);
      setTokenBalance(tokensRes);
      setIsVerified(verifyRes.is_verified);
      if (verifyRes.email) setUserEmail(verifyRes.email);
      setHistory(historyRes);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleResendVerification = async () => {
    setResendingEmail(true);
    setResendMsg(null);
    try {
      await billingService.sendVerificationEmail();
      setResendMsg({ type: 'success', text: 'Verification email sent! Check your inbox and spam folder.' });
    } catch (err) {
      setResendMsg({ type: 'error', text: (err as Error).message });
    } finally {
      setResendingEmail(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const h = await billingService.getSubscriptionHistory();
      setHistory(h);
    } catch {
      // silently ignore
    }
  };

  const handleToggleHistory = async () => {
    if (!showHistory && history.length === 0) await fetchHistory();
    setShowHistory(v => !v);
  };

  const handleFreeSubscribe = async (plan: Plan) => {
    setSubscribing(plan.id);
    setSubscribeMsg(null);
    try {
      await billingService.subscribe(plan.id); // free — no Paystack needed
      setSubscribeMsg({ type: 'success', text: 'Free plan activated! Your tokens have been allocated.' });
      fetchAll();
    } catch (err) {
      setSubscribeMsg({ type: 'error', text: (err as Error).message });
    } finally {
      setSubscribing(null);
    }
  };

  const handleSubscribe = async (plan: Plan) => {
    // Free / zero-price plans bypass Paystack entirely
    if (plan.plan_type === 'free' || Number(plan.price) === 0) {
      return handleFreeSubscribe(plan);
    }
    setSubscribing(plan.id);
    setSubscribeMsg(null);
    setPaymentStep('idle');
    try {
      await billingService.subscribeWithPaystack(
        plan,
        userEmail,
        (step) => { if (step !== 'done') setPaymentStep(step as 'loading' | 'popup' | 'activating'); }
      );
      setPaymentStep('idle');
      setSubscribing(null);
      setSubscribeMsg({ type: 'success', text: 'Payment successful! Your subscription is now active.' });
      fetchAll();
    } catch (err) {
      setPaymentStep('idle');
      setSubscribing(null);
      const msg = (err as Error).message || 'Payment failed. Please try again.';
      setSubscribeMsg({ type: 'error', text: msg });
    }
  };

const handlePurchaseTokens = async () => {
    const amount = Number(modalAmount);
    if (!modalAmount || !Number.isInteger(amount) || amount < 1) {
      setModalMsg({ type: 'error', text: 'Please enter a whole number amount (minimum $1). No decimals allowed.' });
      return;
    }
    if (!userEmail) {
      setModalMsg({ type: 'error', text: 'Your account email could not be loaded. Please refresh.' });
      return;
    }
    setModalBusy(true);
    setModalMsg(null);
    setModalStep('idle');
    try {
      const result = await billingService.purchaseTokensWithPaystack(
        amount,
        userEmail,
        (step) => { if (step !== 'done') setModalStep(step as 'loading' | 'popup' | 'confirming'); }
      );
      // Payment succeeded — activate the subscription plan and pass amount_usd
      // so the backend sets subscription.tokens correctly for pay-as-you-use.
      if (modalPlanId !== null) {
        await billingService.subscribe(modalPlanId, result.payment_reference, result.amount_usd);
      }
      setModalStep('idle');
      setModalBusy(false);
      setShowPurchaseModal(false);
      setModalAmount('');
      fetchAll();
    } catch (err) {
      setModalStep('idle');
      setModalMsg({ type: 'error', text: (err as Error).message });
      setModalBusy(false);
    }
  };

const handleTopUp = async () => {
    const amount = Number(topUpAmount);
    if (!amount || amount < 1) {
      setTopUpMsg({ type: 'error', text: 'Minimum top-up is $1.' });
      return;
    }
    if (!userEmail) {
      setTopUpMsg({ type: 'error', text: 'Your account email could not be loaded. Please refresh.' });
      return;
    }
    setToppingUp(true);
    setTopUpMsg(null);
    setTopUpStep('idle');
    try {
      const result = await billingService.purchaseTokensWithPaystack(
        amount,
        userEmail,
        (step) => { if (step !== 'done') setTopUpStep(step as 'loading' | 'popup' | 'confirming'); }
      );
      setTopUpStep('idle');
      setTopUpMsg({
        type: 'success',
        text: `Payment successful! ${result.tokens_purchased} token(s) added to your balance.`,
      });
      setTopUpAmount('');
      fetchAll(); // refresh balance in background
    } catch (err) {
      setTopUpStep('idle');
      setTopUpMsg({ type: 'error', text: (err as Error).message });
    } finally {
      setToppingUp(false);
    }
  };

  const filteredPlans = plans
    .filter(p => {
      if (p.billing_cycle !== billingCycleFilter) return false;
      if (userType === 'individual' || userType === 'agency') return p.plan_type === 'pay-as-you-use';
      return true;
    })
    .sort((a, b) => PLAN_TYPE_ORDER.indexOf(a.plan_type) - PLAN_TYPE_ORDER.indexOf(b.plan_type));

  const activeSub = subData?.subscription;
  const getCurrencySymbol = (code: string) => {
    const symbols: Record<string, string> = { USD: '$', NGN: '₦', GBP: '£', EUR: '€' };
    return symbols[code] ?? code;
  };

  // Free plan can only be used once — check history against known free plan IDs
  const freePlanIds = new Set(plans.filter(p => p.plan_type === 'free').map(p => p.id));
  const hasUsedFreePlan = history.some(h => freePlanIds.has(h.plan));

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0a0a0f] text-slate-800 dark:text-[#e0e7ff]">
      {/* Background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(0,240,255,0.07),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_70%,rgba(168,85,247,0.07),transparent_50%)]" />
      </div>

      <div className="relative z-10">
        {/* Sticky Header */}
        <div className="backdrop-blur-xl bg-white/90 dark:bg-[rgba(15,15,26,0.8)] border-b border-slate-200 dark:border-[rgba(0,240,255,0.2)] sticky top-0 z-20">
          <div className="max-w-6xl mx-auto px-6 py-4 flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={onBack}
              className="text-slate-500 dark:text-[#9ca3af] hover:text-[#00f0ff] hover:bg-[rgba(0,240,255,0.1)]"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#a855f7] to-[#7c3aed] flex items-center justify-center shrink-0">
              <CreditCard className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <h1 className="text-xl font-bold text-slate-900 dark:text-[#e0e7ff]">Billing & Subscription</h1>
              <p className="text-sm text-slate-500 dark:text-[#9ca3af]">Manage your plan and token balance</p>
            </div>
            {onViewBillingRecords && (
              <Button
                variant="outline"
                size="sm"
                onClick={onViewBillingRecords}
                className="border-slate-300 dark:border-[rgba(0,240,255,0.2)] text-slate-600 dark:text-[#9ca3af] hover:border-[#00f0ff] hover:text-[#00f0ff] text-xs shrink-0"
              >
                <CreditCard className="w-3.5 h-3.5 mr-1.5" />
                Billing History
              </Button>
            )}
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
          {alertMessage && (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-[rgba(245,158,11,0.1)] border border-[rgba(245,158,11,0.35)] text-[#f59e0b]">
              <Info className="w-5 h-5 shrink-0 mt-0.5" />
              <p className="text-sm">{alertMessage}</p>
            </div>
          )}

          {loading && (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-[#00f0ff]" />
            </div>
          )}

          {!loading && error && (
            <div className="flex flex-col items-center gap-4 py-20 text-center">
              <AlertCircle className="w-10 h-10 text-red-400" />
              <p className="text-red-400">{error}</p>
              <Button onClick={fetchAll} className="bg-gradient-to-r from-[#00f0ff] to-[#a855f7] text-[#0a0a0f]">
                <RefreshCw className="w-4 h-4 mr-2" /> Retry
              </Button>
            </div>
          )}

          {!loading && !error && (
            <>

              {/* Current Subscription */}
              <section>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-[#e0e7ff] mb-4">Current Subscription</h2>
                {activeSub ? (
                  <div className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(168,85,247,0.3)] rounded-2xl p-6">
                    <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${PLAN_COLORS[getPlanTypeFromName(activeSub.plan_name)]?.color ?? 'from-[#a855f7] to-[#7c3aed]'} flex items-center justify-center shrink-0`}>
                        <CreditCard className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <h3 className="text-xl font-bold text-slate-900 dark:text-[#e0e7ff]">{activeSub.plan_name}</h3>
                          <StatusBadge status={activeSub.status} label={activeSub.status_display} />
                        </div>
                        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm mt-3">
                          <InfoItem label="Start Date" value={new Date(activeSub.start_date).toLocaleDateString()} />
                          {activeSub.end_date && (
                            <InfoItem label="End Date" value={new Date(activeSub.end_date).toLocaleDateString()} />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-dashed border-slate-300 dark:border-[rgba(0,240,255,0.2)] rounded-2xl p-8 text-center">
                    <CreditCard className="w-10 h-10 text-slate-400 dark:text-[#6b7280] mx-auto mb-3" />
                    <p className="text-slate-600 dark:text-[#9ca3af] font-medium">No active subscription</p>
                    <p className="text-sm text-slate-400 dark:text-[#6b7280] mt-1">Choose a plan below to get started.</p>
                  </div>
                )}

                {subscribeMsg && (
                  <div className={`mt-3 flex items-center gap-2 p-3 rounded-lg text-sm ${
                    subscribeMsg.type === 'success'
                      ? 'bg-green-50 dark:bg-[rgba(16,185,129,0.1)] border border-green-200 dark:border-[rgba(16,185,129,0.3)] text-green-600 dark:text-[#10b981]'
                      : 'bg-red-50 dark:bg-[rgba(239,68,68,0.1)] border border-red-200 dark:border-[rgba(239,68,68,0.3)] text-red-600 dark:text-red-400'
                  }`}>
                    {subscribeMsg.type === 'success' ? <CheckCircle className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                    {subscribeMsg.text}
                  </div>
                )}
              </section>

              {/* Plans */}
              <section>
                {/* Email verification gate */}
                {isVerified === false && (
                  <div className="mb-5 flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-xl bg-amber-50 dark:bg-[rgba(245,158,11,0.08)] border border-amber-200 dark:border-[rgba(245,158,11,0.35)] text-amber-700 dark:text-[#f59e0b]">
                    <div className="flex items-start gap-2 flex-1">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold">Email verification required</p>
                        <p className="text-xs mt-0.5 text-amber-600 dark:text-[#d97706]">Verify your email address before subscribing to a plan.</p>
                        {resendMsg && (
                          <p className={`text-xs mt-1 font-medium ${
                            resendMsg.type === 'success' ? 'text-green-600 dark:text-green-400' : 'text-red-500'
                          }`}>{resendMsg.text}</p>
                        )}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      onClick={handleResendVerification}
                      disabled={resendingEmail}
                      className="shrink-0 bg-amber-500 hover:bg-amber-600 text-white text-xs"
                    >
                      {resendingEmail
                        ? <><Loader2 className="w-3 h-3 mr-1 animate-spin" />Sending...</>
                        : 'Resend verification email'}
                    </Button>
                  </div>
                )}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-[#e0e7ff]">Available Plans</h2>
                  <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.15)] rounded-lg w-fit">
                    {(['monthly', 'yearly'] as const).map(cycle => (
                      <button
                        key={cycle}
                        onClick={() => setBillingCycleFilter(cycle)}
                        className={`px-4 py-1.5 rounded-md text-sm font-medium capitalize transition-all ${
                          billingCycleFilter === cycle
                            ? 'bg-white dark:bg-[rgba(0,240,255,0.15)] text-slate-800 dark:text-[#00f0ff] shadow-sm'
                            : 'text-slate-500 dark:text-[#9ca3af] hover:text-slate-700 dark:hover:text-[#e0e7ff]'
                        }`}
                      >
                        {cycle}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredPlans.length === 0 ? (
                  <div className="text-center py-10 text-slate-500 dark:text-[#9ca3af]">
                    No {billingCycleFilter} plans available.
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {filteredPlans.map(plan => {
                      const cfg = PLAN_COLORS[plan.plan_type] ?? PLAN_COLORS.basic;
                      const isCurrentPlan = activeSub?.plan === plan.id && activeSub.status === 'active';
                      return (
                        <div
                          key={plan.id}
                          className={`relative backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border ${
                            isCurrentPlan
                              ? `${cfg.borderColor} shadow-lg`
                              : 'border-slate-200 dark:border-[rgba(0,240,255,0.1)]'
                          } rounded-2xl p-5 flex flex-col`}
                        >
                          {isCurrentPlan && (
                            <div className={`absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full text-xs font-semibold bg-gradient-to-r ${cfg.color} text-white whitespace-nowrap`}>
                              Current Plan
                            </div>
                          )}
                          {plan.plan_type === 'premium' && (
                            <div className="absolute -top-3 right-4 flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-gradient-to-r from-[#f59e0b] to-[#d97706] text-white">
                              <Star className="w-3 h-3" /> Best
                            </div>
                          )}

                          {/* Plan header */}
                          <div className="flex items-center gap-3 mb-4">
                            <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${cfg.color} flex items-center justify-center shrink-0`}>
                              <CreditCard className="w-5 h-5 text-white" />
                            </div>
                            <div>
                              <p className={`font-bold ${cfg.textColor} capitalize`}>{plan.plan_type}</p>
                              {plan.plan_type !== 'free' && Number(plan.price) > 0 && (
                                <p className="text-xs text-slate-500 dark:text-[#9ca3af] capitalize">{plan.billing_cycle_display}</p>
                              )}
                            </div>
                          </div>

                          {/* Price */}
                          {plan.plan_type !== 'free' && Number(plan.price) > 0 && (
                            <div className="mb-4">
                              <span className="text-3xl font-bold text-slate-900 dark:text-[#e0e7ff]">
                                {getCurrencySymbol(plan.currency)}{Number(plan.price).toLocaleString()}
                              </span>
                              <span className="text-sm text-slate-500 dark:text-[#9ca3af] ml-1">
                                /{plan.billing_cycle === 'monthly' ? 'mo' : 'yr'}
                              </span>
                            </div>
                          )}

                          {/* Features */}
                          <ul className="space-y-2 text-sm flex-1 mb-5">
                            {plan.token_allocation != null && (
                              <FeatureItem text={`${plan.token_allocation} tokens / ${plan.billing_cycle === 'monthly' ? 'month' : 'year'}`} color={cfg.textColor} />
                            )}
                            {plan.allow_rollover && (
                              <FeatureItem
                                text={`Rollover up to ${plan.max_rollover_tokens > 0 ? plan.max_rollover_tokens : 'unlimited'} tokens`}
                                color={cfg.textColor}
                              />
                            )}
                            {plan.description && (
                              <li className="text-slate-500 dark:text-[#9ca3af] text-xs leading-relaxed">
                                {plan.description}
                              </li>
                            )}
                          </ul>

                          {/* CTA */}
                          {isCurrentPlan ? (
                            <Button disabled className="w-full opacity-60 bg-slate-100 dark:bg-[rgba(100,100,140,0.2)] text-slate-500 dark:text-[#9ca3af]">
                              Active
                            </Button>
                          ) : (plan.plan_type === 'free' || Number(plan.price) === 0) ? (
                            hasUsedFreePlan ? (
                              <Button disabled className="w-full opacity-40 bg-slate-100 dark:bg-[rgba(100,100,140,0.2)] text-slate-500 dark:text-[#9ca3af] text-sm cursor-not-allowed">
                                Free plan already used
                              </Button>
                            ) : (
                              <Button
                                onClick={() => { setModalAmount(''); setModalMsg(null); setModalPlanId(plan.id); setShowPurchaseModal(true); }}
                                className="w-full bg-gradient-to-r from-[#00f0ff] to-[#0891b2] text-[#0a0a0f] font-semibold hover:opacity-90 text-sm"
                              >
                                Purchase Tokens
                              </Button>
                            )
                          ) : isVerified === false ? (
                            <Button
                              disabled
                              title="Verify your email to subscribe"
                              className="w-full opacity-50 bg-slate-100 dark:bg-[rgba(100,100,140,0.2)] text-slate-500 dark:text-[#9ca3af] text-sm cursor-not-allowed"
                            >
                              Verify email to subscribe
                            </Button>
                          ) : (
                            <Button
                              onClick={() => handleSubscribe(plan)}
                              disabled={subscribing !== null}
                              className={`w-full bg-gradient-to-r ${cfg.color} text-white font-semibold hover:opacity-90 disabled:opacity-50`}
                            >
                              {subscribing === plan.id ? (
                                <>
                                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                  {paymentStep === 'loading'   && 'Loading...'}
                                  {paymentStep === 'popup'     && 'Opening payment...'}
                                  {paymentStep === 'activating'&& 'Activating plan...'}
                                  {paymentStep === 'idle'      && 'Processing...'}
                                </>
                              ) : activeSub?.status === 'active' ? 'Switch Plan' : 'Subscribe'}
                            </Button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Token Balance Progress Bar */}
              {tokenBalance !== null && tokenBalance.total > 0 && (() => {
                const allocated = activeSub ? Number(activeSub.tokens_allocated) : 0;
                const max = allocated > 0 ? allocated : tokenBalance.total;
                const pct = Math.min((tokenBalance.total / max) * 100, 100);
                const barColor = pct > 50 ? 'bg-emerald-500' : pct > 20 ? 'bg-amber-400' : 'bg-red-500';
                const textColor = pct > 50 ? 'text-emerald-500 dark:text-emerald-400' : pct > 20 ? 'text-amber-500 dark:text-amber-400' : 'text-red-500 dark:text-red-400';
                return (
                  <section>
                    <div className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.1)] rounded-2xl p-5">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <Coins className="w-4 h-4 text-[#f59e0b]" />
                          <span className="text-sm font-semibold text-slate-700 dark:text-[#e0e7ff]">Token Balance</span>
                        </div>
                        <span className={`text-sm font-bold ${textColor}`}>{tokenBalance.total.toLocaleString()} remaining</span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-[rgba(255,255,255,0.08)] overflow-hidden">
                        <div className={`h-full rounded-full transition-all duration-500 ${barColor}`} style={{ width: `${pct}%` }} />
                      </div>
                      <div className="flex justify-between mt-2 text-xs text-slate-400 dark:text-[#6b7280]">
                        <span>0</span>
                        <span>{max.toLocaleString()} total</span>
                      </div>
                    </div>
                  </section>
                );
              })()}

              {/* Token Top-Up (Pay-as-you-go) */}
              <section>
                <div className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.1)] rounded-2xl overflow-hidden">
                  <button
                    className="w-full flex items-center justify-between p-5 hover:bg-slate-50 dark:hover:bg-[rgba(0,240,255,0.03)] transition-colors"
                    onClick={() => setShowTopUp(v => !v)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#00f0ff] to-[#0891b2] flex items-center justify-center">
                        <Coins className="w-4 h-4 text-white" />
                      </div>
                      <div className="text-left">
                        <p className="font-semibold text-slate-900 dark:text-[#e0e7ff]">Purchase Token</p>
                        <p className="text-xs text-slate-500 dark:text-[#9ca3af]">Pay-as-you-use</p>
                      </div>
                    </div>
                    {showTopUp ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
                  </button>

                  {showTopUp && (
                    <div className="px-5 pb-5 border-t border-slate-100 dark:border-[rgba(0,240,255,0.08)] pt-4 space-y-3">
                      {/* Email verification gate */}
                      {isVerified === false && (
                        <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-3 rounded-xl bg-amber-50 dark:bg-[rgba(245,158,11,0.08)] border border-amber-200 dark:border-[rgba(245,158,11,0.35)] text-amber-700 dark:text-[#f59e0b]">
                          <div className="flex items-start gap-2 flex-1">
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                            <div>
                              <p className="text-sm font-semibold">Email verification required</p>
                              <p className="text-xs mt-0.5 text-amber-600 dark:text-[#d97706]">Verify your email before purchasing tokens.</p>
                              {resendMsg && (
                                <p className={`text-xs mt-1 font-medium ${resendMsg.type === 'success' ? 'text-green-600 dark:text-green-400' : 'text-red-500'}`}>
                                  {resendMsg.text}
                                </p>
                              )}
                            </div>
                          </div>
                          <Button
                            size="sm"
                            onClick={handleResendVerification}
                            disabled={resendingEmail}
                            className="shrink-0 bg-amber-500 hover:bg-amber-600 text-white text-xs"
                          >
                            {resendingEmail ? <><Loader2 className="w-3 h-3 mr-1 animate-spin" />Sending...</> : 'Resend verification email'}
                          </Button>
                        </div>
                      )}

                      {/* Preset amounts */}
                      <div className="grid grid-cols-3 gap-2">
                        {[1, 2, 5, 10, 20, 50].map(amt => (
                          <button
                            key={amt}
                            disabled={toppingUp || isVerified === false}
                            onClick={() => setTopUpAmount(String(amt))}
                            className={`py-2 rounded-lg text-sm font-medium border transition-all ${
                              topUpAmount === String(amt)
                                ? 'bg-gradient-to-r from-[rgba(0,240,255,0.2)] to-[rgba(168,85,247,0.2)] border-[rgba(0,240,255,0.4)] text-[#00f0ff]'
                                : 'border-slate-300 dark:border-[rgba(0,240,255,0.15)] text-slate-600 dark:text-[#9ca3af] hover:border-[rgba(0,240,255,0.3)] disabled:opacity-40'
                            }`}
                          >
                            ${amt}
                          </button>
                        ))}
                      </div>

                      {/* Custom amount + Buy button */}
                      <div className="flex gap-2">
                        <Input
                          type="number"
                          placeholder="Custom amount ($)"
                          value={topUpAmount}
                          min={1}
                          disabled={toppingUp || isVerified === false}
                          onChange={e => setTopUpAmount(e.target.value.replace(/[^0-9]/g, ''))}
                          className="bg-slate-50 dark:bg-[rgba(15,15,26,0.6)] border-slate-300 dark:border-[rgba(0,240,255,0.2)] text-slate-800 dark:text-[#e0e7ff] placeholder:text-slate-400 focus:border-[#00f0ff]"
                        />
                        {isVerified === false ? (
                          <Button
                            disabled
                            title="Verify your email to purchase tokens"
                            className="bg-slate-100 dark:bg-[rgba(100,100,140,0.2)] text-slate-500 dark:text-[#9ca3af] font-semibold shrink-0 opacity-50 cursor-not-allowed text-xs px-3"
                          >
                            Verify email to pay
                          </Button>
                        ) : (
                          <Button
                            onClick={handleTopUp}
                            disabled={toppingUp || !topUpAmount || Number(topUpAmount) < 1 || !activeSub}
                            className="bg-gradient-to-r from-[#00f0ff] to-[#0891b2] text-[#0a0a0f] font-semibold shrink-0 min-w-[80px]"
                          >
                            {toppingUp ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Pay'}
                          </Button>
                        )}
                      </div>

                      {/* Paystack step indicator */}
                      {toppingUp && (
                        <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-[#9ca3af]">
                          <Loader2 className="w-4 h-4 animate-spin text-[#00f0ff] shrink-0" />
                          <span>
                            {topUpStep === 'loading'    && 'Connecting to Paystack...'}
                            {topUpStep === 'popup'      && 'Complete payment in the Paystack window...'}
                            {topUpStep === 'confirming' && 'Confirming payment & crediting tokens...'}
                            {topUpStep === 'idle'       && 'Processing...'}
                          </span>
                        </div>
                      )}

                      {/* Result message */}
                      {topUpMsg && (
                        <div className={`flex items-center gap-2 p-3 rounded-lg text-sm ${
                          topUpMsg.type === 'success'
                            ? 'bg-green-50 dark:bg-[rgba(16,185,129,0.1)] border border-green-200 dark:border-[rgba(16,185,129,0.3)] text-green-600 dark:text-[#10b981]'
                            : 'bg-red-50 dark:bg-[rgba(239,68,68,0.1)] border border-red-200 dark:border-[rgba(239,68,68,0.3)] text-red-600 dark:text-red-400'
                        }`}>
                          {topUpMsg.type === 'success' ? <CheckCircle className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                          {topUpMsg.text}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </section>

              {/* Subscription History */}
              <section>
                <button
                  onClick={handleToggleHistory}
                  className="w-full flex items-center justify-between p-4 backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.1)] rounded-2xl hover:border-slate-300 dark:hover:border-[rgba(0,240,255,0.3)] transition-colors"
                >
                  <span className="font-semibold text-slate-900 dark:text-[#e0e7ff]">Subscription History</span>
                  {showHistory ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
                </button>

                {showHistory && (
                  <div className="mt-2 backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.1)] rounded-2xl overflow-hidden">
                    {history.length === 0 ? (
                      <p className="text-center py-8 text-sm text-slate-500 dark:text-[#9ca3af]">No subscription history yet.</p>
                    ) : (
                      <div className="divide-y divide-slate-100 dark:divide-[rgba(0,240,255,0.08)]">
                        {history.map(sub => (
                          <div key={sub.id} className="flex items-center justify-between p-4 text-sm">
                            <div>
                              <p className="font-medium text-slate-800 dark:text-[#e0e7ff]">{sub.plan_name}</p>
                              <p className="text-xs text-slate-400 dark:text-[#6b7280] mt-0.5">
                                {new Date(sub.start_date).toLocaleDateString()}
                                {sub.end_date && ` → ${new Date(sub.end_date).toLocaleDateString()}`}
                              </p>
                            </div>
                            <StatusBadge status={sub.status} label={sub.status_display} />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </div>

      {/* Purchase Tokens Modal */}
      {showPurchaseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => !modalBusy && setShowPurchaseModal(false)} />
          <div className="relative w-full max-w-md backdrop-blur-xl bg-white dark:bg-[#0f0f1a] border border-slate-200 dark:border-[rgba(0,240,255,0.25)] rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#00f0ff] to-[#0891b2] flex items-center justify-center shrink-0">
                <Coins className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-[#e0e7ff]">Purchase Tokens</h2>
                <p className="text-xs text-slate-500 dark:text-[#9ca3af]">Enter amount in whole numbers (USD)</p>
              </div>
              <button
                onClick={() => !modalBusy && setShowPurchaseModal(false)}
                className="ml-auto text-slate-400 hover:text-slate-600 dark:hover:text-[#e0e7ff] transition-colors"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Preset amounts */}
            <div className="grid grid-cols-3 gap-2 mb-4">
              {[1, 2, 5, 10, 20, 50].map(amt => (
                <button
                  key={amt}
                  disabled={modalBusy}
                  onClick={() => setModalAmount(String(amt))}
                  className={`py-2 rounded-lg text-sm font-medium border transition-all ${
                    modalAmount === String(amt)
                      ? 'bg-gradient-to-r from-[rgba(0,240,255,0.2)] to-[rgba(168,85,247,0.2)] border-[rgba(0,240,255,0.4)] text-[#00f0ff]'
                      : 'border-slate-300 dark:border-[rgba(0,240,255,0.15)] text-slate-600 dark:text-[#9ca3af] hover:border-[rgba(0,240,255,0.3)] disabled:opacity-40'
                  }`}
                >
                  ${amt}
                </button>
              ))}
            </div>

            {/* Custom amount */}
            <Input
              type="number"
              placeholder="Or enter custom amount ($)"
              value={modalAmount}
              min={1}
              step={1}
              disabled={modalBusy}
              onKeyDown={e => { if (e.key === '.' || e.key === ',') e.preventDefault(); }}
              onChange={e => setModalAmount(e.target.value.replace(/[^0-9]/g, ''))}
              className="mb-4 bg-slate-50 dark:bg-[rgba(15,15,26,0.6)] border-slate-300 dark:border-[rgba(0,240,255,0.2)] text-slate-800 dark:text-[#e0e7ff] placeholder:text-slate-400 focus:border-[#00f0ff]"
            />

            {/* Step indicator */}
            {modalBusy && (
              <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-[#9ca3af] mb-3">
                <Loader2 className="w-4 h-4 animate-spin text-[#00f0ff] shrink-0" />
                <span>
                  {modalStep === 'loading'    && 'Connecting to Paystack...'}
                  {modalStep === 'popup'      && 'Complete payment in the Paystack window...'}
                  {modalStep === 'confirming' && 'Confirming payment & crediting tokens...'}
                  {modalStep === 'idle'       && 'Processing...'}
                </span>
              </div>
            )}

            {/* Result message */}
            {modalMsg && (
              <div className={`flex items-center gap-2 p-3 rounded-lg text-sm mb-4 ${
                modalMsg.type === 'success'
                  ? 'bg-green-50 dark:bg-[rgba(16,185,129,0.1)] border border-green-200 dark:border-[rgba(16,185,129,0.3)] text-green-600 dark:text-[#10b981]'
                  : 'bg-red-50 dark:bg-[rgba(239,68,68,0.1)] border border-red-200 dark:border-[rgba(239,68,68,0.3)] text-red-600 dark:text-red-400'
              }`}>
                {modalMsg.type === 'success' ? <CheckCircle className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                {modalMsg.text}
              </div>
            )}

            <Button
              onClick={handlePurchaseTokens}
              disabled={modalBusy || !modalAmount || Number(modalAmount) < 1}
              className="w-full bg-gradient-to-r from-[#00f0ff] to-[#0891b2] text-[#0a0a0f] font-semibold hover:opacity-90 disabled:opacity-50"
            >
              {modalBusy ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Processing...</> : 'Proceed to Payment'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Helper to guess plan_type from plan_name ───────────────────────────────
function getPlanTypeFromName(name: string): string {
  const lower = name.toLowerCase();
  if (lower.includes('premium')) return 'premium';
  if (lower.includes('standard')) return 'standard';
  if (lower.includes('basic')) return 'basic';
  return 'free';
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function MiniTokenCard({ label, value, sub, color, dot, faded }: {
  label: string; value: number; sub?: string;
  color: string; dot: string; faded?: boolean;
}) {
  return (
    <div className={`rounded-xl p-3 ${faded
      ? 'bg-slate-100 dark:bg-[rgba(100,100,140,0.1)] border border-slate-200 dark:border-[rgba(100,100,140,0.15)]'
      : 'bg-slate-50 dark:bg-[rgba(168,85,247,0.07)] border border-slate-200 dark:border-[rgba(168,85,247,0.15)]'
    }`}>
      <div className="flex items-center gap-1.5 mb-1">
        <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
        <p className="text-xs text-slate-500 dark:text-[#9ca3af]">{label}</p>
      </div>
      <p className={`text-xl font-bold ${color}`}>{value.toLocaleString()}</p>
      {sub && <p className="text-[10px] text-slate-400 dark:text-[#6b7280] mt-0.5">{sub}</p>}
    </div>
  );
}

function InfoItem({ label, value, highlight }: { label: string; value: string | number; highlight?: boolean }) {
  return (
    <div>
      <p className="text-xs text-slate-400 dark:text-[#6b7280] mb-0.5">{label}</p>
      <p className={`font-semibold text-sm ${highlight ? 'text-[#10b981]' : 'text-slate-800 dark:text-[#e0e7ff]'}`}>{value}</p>
    </div>
  );
}

function StatusBadge({ status, label }: { status: string; label: string }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.inactive;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${cfg.color}`}>
      {cfg.icon}{label}
    </span>
  );
}

function FeatureItem({ text, color }: { text: string; color: string }) {
  return (
    <li className="flex items-center gap-2">
      <CheckCircle className={`w-4 h-4 shrink-0 ${color}`} />
      <span className="text-slate-600 dark:text-[#9ca3af]">{text}</span>
    </li>
  );
}
