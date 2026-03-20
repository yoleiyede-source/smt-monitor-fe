import { useState, useEffect } from 'react';
import { X, Zap, Newspaper, Clock, ChevronRight, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import AutosuggestInput from './AutosuggestInput';
import { monitoringService, InstantMonitorResult, InstantMentionResult, AutomatedMonitorResult } from '../../services/monitoring.service';
import { billingService, ActiveSubscriptionResponse, TokenBalance } from '../../services/billing.service';
import axios from 'axios';

type MonitoringType = 'instant' | 'press-coverage' | 'automated';

interface NewMonitoringModalProps {
  onClose: () => void;
  onViewResults?: (result: InstantMonitorResult, type: 'instant' | 'press-coverage') => void;
}

const TYPE_CONFIG: Record<MonitoringType, {
  label: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  textColor: string;
  borderColor: string;
}> = {
  instant: {
    label: 'Instant Monitor',
    description: 'Run an immediate one-time search for brand mentions across the web.',
    icon: <Zap className="w-6 h-6" />,
    color: 'from-[#f59e0b] to-[#d97706]',
    textColor: 'text-[#f59e0b]',
    borderColor: 'border-[rgba(245,158,11,0.5)]',
  },
  'press-coverage': {
    label: 'Press Coverage',
    description: 'Search for press headlines and news coverage about a brand or topic.',
    icon: <Newspaper className="w-6 h-6" />,
    color: 'from-[#a855f7] to-[#7c3aed]',
    textColor: 'text-[#a855f7]',
    borderColor: 'border-[rgba(168,85,247,0.5)]',
  },
  automated: {
    label: 'Automated Monitor',
    description: 'Schedule recurring monitoring with email reports delivered to your inbox.',
    icon: <Clock className="w-6 h-6" />,
    color: 'from-[#00f0ff] to-[#0891b2]',
    textColor: 'text-[#00f0ff]',
    borderColor: 'border-[rgba(0,240,255,0.5)]',
  },
};

export default function NewMonitoringModal({ onClose, onViewResults }: NewMonitoringModalProps) {
  const [step, setStep] = useState<'select' | 'form' | 'result'>('select');
  const [selectedType, setSelectedType] = useState<MonitoringType | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [insufficientTokens, setInsufficientTokens] = useState<{ available: number; required: number } | null>(null);
  const [result, setResult] = useState<InstantMonitorResult | AutomatedMonitorResult | null>(null);
  const [subscription, setSubscription] = useState<ActiveSubscriptionResponse | null>(null);
  const [isVerified, setIsVerified] = useState<boolean | null>(null);
  const [resendingEmail, setResendingEmail] = useState(false);
  const [resendMsg, setResendMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Fetch subscription quota + verification status once on mount
  useEffect(() => {
    billingService.getActiveSubscription()
      .then(sub => setSubscription(sub))
      .catch(() => {});
    billingService.getVerificationStatus()
      .then(v => setIsVerified(v.is_verified))
      .catch(() => setIsVerified(true)); // fail open
  }, []);

  // Returns the max quota for the given type from the nested subscription object
  const quotaRemaining = (type: MonitoringType): number | null => {
    if (!subscription?.subscription) return null;
    if (type === 'instant')        return subscription.subscription.max_instant_monitors   ?? null;
    if (type === 'press-coverage') return subscription.subscription.max_press_coverage     ?? null;
    if (type === 'automated')      return subscription.subscription.max_automated_monitors ?? null;
    return null;
  };

  const quotaAllowed = (type: MonitoringType): number | null => {
    if (!subscription?.subscription) return null;
    if (type === 'instant')        return subscription.subscription.plan_max_instant_monitors   ?? subscription.subscription.max_instant_monitors   ?? null;
    if (type === 'press-coverage') return subscription.subscription.plan_max_press_coverage     ?? subscription.subscription.max_press_coverage     ?? null;
    if (type === 'automated')      return subscription.subscription.plan_max_automated_monitors ?? subscription.subscription.max_automated_monitors ?? null;
    return null;
  };

  const handleResendVerification = async () => {
    setResendingEmail(true);
    setResendMsg(null);
    try {
      await billingService.sendVerificationEmail();
      setResendMsg({ type: 'success', text: 'Verification email sent! Check your inbox.' });
    } catch (err) {
      setResendMsg({ type: 'error', text: (err as Error).message });
    } finally {
      setResendingEmail(false);
    }
  };  // Instant / Press form state
  const [primaryContext, setPrimaryContext] = useState('');
  const [secondaryContext, setSecondaryContext] = useState('');

  // Automated-only fields
  const [frequency, setFrequency] = useState<'hourly' | 'daily' | 'weekly'>('daily');
  const [runTime, setRunTime] = useState('08:00');
  const [emailAddress, setEmailAddress] = useState('');
  const [startDate, setStartDate] = useState('');
  const [searchPeriodDays, setSearchPeriodDays] = useState(7);
  const [emailCc1, setEmailCc1] = useState('');
  const [emailCc2, setEmailCc2] = useState('');
  const [tokenLimit, setTokenLimit] = useState<number | ''>('');

  const handleTypeSelect = (type: MonitoringType) => {
    setSelectedType(type);
    setStep('form');
    setError(null);
  };

  const handleBack = () => {
    if (step === 'form') {
      setStep('select');
      setError(null);
    } else if (step === 'result') {
      onClose();
    }
  };

  // Read max quota directly from subscription object (not stale state)
  const getMaxQuota = (sub: ActiveSubscriptionResponse | null, type: MonitoringType): number | null => {
    if (!sub?.subscription) return null;
    if (type === 'instant')        return sub.subscription.max_instant_monitors   ?? null;
    if (type === 'press-coverage') return sub.subscription.max_press_coverage     ?? null;
    if (type === 'automated')      return sub.subscription.max_automated_monitors ?? null;
    return null;
  };

  const handleSubmit = async () => {
    if (!selectedType || !primaryContext.trim()) return;
    setSubmitting(true);
    setError(null);
    setInsufficientTokens(null);

    const label = TYPE_CONFIG[selectedType].label;
    const TOKEN_COST = 10; // tokens deducted per service creation

    // ── Step 1: Check token balance first ───────────────────────────────────
    let tokenBal: TokenBalance | null = null;
    try {
      tokenBal = await billingService.getTokenBalance();
    } catch { /* fall through to quota check */ }

    const hasEnoughTokens = tokenBal !== null && tokenBal.total >= TOKEN_COST;

    // ── Step 2: Check subscription (always required; quota only if no tokens) ─
    let freshSub: ActiveSubscriptionResponse | null = null;
    try {
      freshSub = await billingService.getActiveSubscription();
      setSubscription(freshSub);
    } catch {
      setError('Unable to verify your subscription. Please try again.');
      setSubmitting(false);
      return;
    }

    if (!freshSub.has_active_subscription) {
      setError(`You need an active subscription to use ${label}. Please subscribe to a plan.`);
      setSubmitting(false);
      return;
    }

    if (!hasEnoughTokens) {
      const maxQuota = getMaxQuota(freshSub, selectedType);
      if (maxQuota !== null && maxQuota <= 0) {
        setError(`Insufficient tokens and no ${label} quota remaining. Purchase tokens or upgrade your plan.`);
        setSubmitting(false);
        return;
      }
    }

    // Service-type key for the deduct endpoint
    const SERVICE_TYPE_MAP: Record<MonitoringType, 'instant_monitor' | 'press_coverage' | 'automated_monitor'> = {
      instant: 'instant_monitor',
      'press-coverage': 'press_coverage',
      automated: 'automated_monitor',
    };

    try {
      // ── Step 2: Validate automated-only fields ─────────────────────────────
      if (selectedType === 'automated') {
        if (!emailAddress.trim() || !runTime) {
          setError('Email address and run time are required for automated monitors.');
          setSubmitting(false);
          return;
        }
        if (!tokenLimit || Number(tokenLimit) < 1) {
          setError('Token limit must be at least 1.');
          setSubmitting(false);
          return;
        }
      }

      // ── Step 3: Create the monitor ─────────────────────────────────────────
      if (selectedType === 'instant') {
        const summary = await monitoringService.createInstantMonitor({
          primary_context: primaryContext.trim(),
          secondary_context: secondaryContext.trim() || undefined,
        });
        const res = await monitoringService.getInstantMonitorTask(summary.id, summary);
        setResult(res);
      } else if (selectedType === 'press-coverage') {
        const summary = await monitoringService.createPressCoverage({
          primary_context: primaryContext.trim(),
          secondary_context: secondaryContext.trim() || undefined,
        });
        const res = await monitoringService.getPressCoverageTask(summary.id, summary);
        setResult(res);
      } else {
        const res = await monitoringService.createAutomatedMonitor({
          primary_context: primaryContext.trim(),
          secondary_context: secondaryContext.trim() || undefined,
          frequency,
          run_time: runTime,
          email_address: emailAddress.trim(),
          start_date: startDate || undefined,
          search_period_days: searchPeriodDays,
          email_cc_1: emailCc1.trim() || undefined,
          email_cc_2: emailCc2.trim() || undefined,
          token_limit: Number(tokenLimit),
        });
        setResult(res);
      }

      // ── Step 4: Deduct from subscription quota ─────────────────────────────
      try {
        await billingService.deductSubscriptionUsage(SERVICE_TYPE_MAP[selectedType]);
      } catch { /* ignore deduct errors — monitor was created successfully */ }

      // Refresh subscription to reflect updated quota
      try {
        const updated = await billingService.getActiveSubscription();
        setSubscription(updated);
      } catch { /* ignore */ }

      setStep('result');
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 402) {
        // Backend returned 402 — subscription was verified on frontend but backend may still require tokens.
        // Show a subscription-friendly message instead of the raw token error.
        setError(`Unable to run ${label}. Your subscription quota may be exhausted for this period. Please contact support or upgrade your plan.`);
      } else {
        setError(axios.isAxiosError(err)
          ? (err.response?.data as { message?: string })?.message ?? err.message
          : (err as Error).message
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const config = selectedType ? TYPE_CONFIG[selectedType] : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto backdrop-blur-xl bg-white dark:bg-[#0f0f1a] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] rounded-2xl shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-[rgba(0,240,255,0.15)]">
          <div className="flex items-center gap-3">
            {config && (
              <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${config.color} flex items-center justify-center text-white`}>
                {config.icon}
              </div>
            )}
            <h2 className="text-lg font-bold text-slate-900 dark:text-[#e0e7ff]">
              {step === 'select' && 'New Monitoring'}
              {step === 'form' && config?.label}
              {step === 'result' && 'Monitor Created'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-[#e0e7ff] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {/* Step 1: Type selection */}
          {step === 'select' && (
            <div className="space-y-3">
              <p className="text-sm text-slate-500 dark:text-[#9ca3af] mb-4">
                Choose the type of monitoring you want to set up.
              </p>
              {(Object.entries(TYPE_CONFIG) as [MonitoringType, typeof TYPE_CONFIG[MonitoringType]][]).map(([type, cfg]) => (
                <button
                  key={type}
                  onClick={() => handleTypeSelect(type)}
                  className={`w-full flex items-center gap-4 p-4 rounded-xl border ${cfg.borderColor} bg-slate-50 dark:bg-[rgba(15,15,26,0.6)] hover:bg-slate-100 dark:hover:bg-[rgba(15,15,26,0.9)] transition-all text-left`}
                >
                  <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${cfg.color} flex items-center justify-center text-white shrink-0`}>
                    {cfg.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`font-semibold ${cfg.textColor}`}>{cfg.label}</p>
                    <p className="text-xs text-slate-500 dark:text-[#9ca3af] mt-0.5 leading-relaxed">{cfg.description}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-400 dark:text-[#6b7280] shrink-0" />
                </button>
              ))}
            </div>
          )}

          {/* Step 2: Form */}
          {step === 'form' && selectedType && (
            <div className="space-y-4">
              {/* Primary context */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-[#cbd5e1] mb-1.5">
                  {selectedType === 'press-coverage' ? 'Press Headline / Brand / Topic' : 'Entity / Brand / Keyword'}
                  <span className="text-red-400 ml-1">*</span>
                </label>
                <AutosuggestInput
                  value={primaryContext}
                  onChange={v => { setPrimaryContext(v); setError(null); setInsufficientTokens(null); }}
                  placeholder={selectedType === 'press-coverage' ? "e.g. 'Apple Inc earnings'" : "e.g. 'Apple Inc'"}
                  className="bg-slate-50 dark:bg-[rgba(15,15,26,0.6)] border-slate-300 dark:border-[rgba(0,240,255,0.2)] text-slate-800 dark:text-[#e0e7ff] placeholder:text-slate-400 dark:placeholder:text-[#6b7280] focus:border-[#00f0ff] focus-visible:ring-0 focus-visible:ring-offset-0"
                />
                <p className="text-xs text-slate-400 dark:text-[#6b7280] mt-1">
                  The main entity or keyword to monitor.
                </p>
              </div>

              {/* Secondary context */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-[#cbd5e1] mb-1.5">
                  Additional Keyword <span className="text-slate-400">(optional)</span>
                </label>
                <AutosuggestInput
                  value={secondaryContext}
                  onChange={setSecondaryContext}
                  placeholder="e.g. 'CEO announcement'"
                  className="bg-slate-50 dark:bg-[rgba(15,15,26,0.6)] border-slate-300 dark:border-[rgba(0,240,255,0.2)] text-slate-800 dark:text-[#e0e7ff] placeholder:text-slate-400 dark:placeholder:text-[#6b7280] focus:border-[#00f0ff] focus-visible:ring-0 focus-visible:ring-offset-0"
                />
                <p className="text-xs text-slate-400 dark:text-[#6b7280] mt-1">
                  Narrows results to mentions that include both keywords.
                </p>
              </div>

              {/* Automated-only fields */}
              {selectedType === 'automated' && (
                <>
                  <div className="border-t border-slate-200 dark:border-[rgba(0,240,255,0.1)] pt-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-[#6b7280] mb-3">Schedule</p>
                  </div>

                  {/* Frequency */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-[#cbd5e1] mb-1.5">
                      Frequency <span className="text-red-400 ml-1">*</span>
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['hourly', 'daily', 'weekly'] as const).map(f => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => setFrequency(f)}
                          className={`py-2 rounded-lg text-sm font-medium border transition-all capitalize ${
                            frequency === f
                              ? 'bg-gradient-to-r from-[rgba(0,240,255,0.2)] to-[rgba(168,85,247,0.2)] border-[rgba(0,240,255,0.5)] text-[#00f0ff]'
                              : 'border-slate-300 dark:border-[rgba(0,240,255,0.15)] text-slate-600 dark:text-[#9ca3af] hover:border-[rgba(0,240,255,0.3)]'
                          }`}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Run time */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-[#cbd5e1] mb-1.5">
                      Run Time (HH:MM) <span className="text-red-400 ml-1">*</span>
                    </label>
                    <Input
                      type="time"
                      value={runTime}
                      onChange={e => setRunTime(e.target.value)}
                      className="bg-slate-50 dark:bg-[rgba(15,15,26,0.6)] border-slate-300 dark:border-[rgba(0,240,255,0.2)] text-slate-800 dark:text-[#e0e7ff] focus:border-[#00f0ff]"
                    />
                  </div>

                  {/* Start date */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-[#cbd5e1] mb-1.5">
                      Start Date <span className="text-slate-400">(optional, defaults to today)</span>
                    </label>
                    <Input
                      type="date"
                      value={startDate}
                      onChange={e => setStartDate(e.target.value)}
                      className="bg-slate-50 dark:bg-[rgba(15,15,26,0.6)] border-slate-300 dark:border-[rgba(0,240,255,0.2)] text-slate-800 dark:text-[#e0e7ff] focus:border-[#00f0ff]"
                    />
                  </div>

                  {/* Search period */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-[#cbd5e1] mb-1.5">
                      Search Period (days) <span className="text-slate-400">1–60</span>
                    </label>
                    <Input
                      type="number"
                      min={1}
                      max={60}
                      value={searchPeriodDays}
                      onChange={e => setSearchPeriodDays(Math.min(60, Math.max(1, Number(e.target.value))))}
                      className="bg-slate-50 dark:bg-[rgba(15,15,26,0.6)] border-slate-300 dark:border-[rgba(0,240,255,0.2)] text-slate-800 dark:text-[#e0e7ff] focus:border-[#00f0ff]"
                    />
                    <p className="text-xs text-slate-400 dark:text-[#6b7280] mt-1">
                      How many days back to search on each run.
                    </p>
                  </div>

                  <div className="border-t border-slate-200 dark:border-[rgba(0,240,255,0.1)] pt-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-[#6b7280] mb-3">Email Reports</p>
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-[#cbd5e1] mb-1.5">
                      Primary Email <span className="text-red-400 ml-1">*</span>
                    </label>
                    <Input
                      type="email"
                      value={emailAddress}
                      onChange={e => setEmailAddress(e.target.value)}
                      placeholder="you@example.com"
                      className="bg-slate-50 dark:bg-[rgba(15,15,26,0.6)] border-slate-300 dark:border-[rgba(0,240,255,0.2)] text-slate-800 dark:text-[#e0e7ff] placeholder:text-slate-400 dark:placeholder:text-[#6b7280] focus:border-[#00f0ff]"
                    />
                  </div>

                  {/* CC emails */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-[#cbd5e1] mb-1.5">
                      CC Email 1 <span className="text-slate-400">(optional)</span>
                    </label>
                    <Input
                      type="email"
                      value={emailCc1}
                      onChange={e => setEmailCc1(e.target.value)}
                      placeholder="cc1@example.com"
                      className="bg-slate-50 dark:bg-[rgba(15,15,26,0.6)] border-slate-300 dark:border-[rgba(0,240,255,0.2)] text-slate-800 dark:text-[#e0e7ff] placeholder:text-slate-400 dark:placeholder:text-[#6b7280] focus:border-[#00f0ff]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-[#cbd5e1] mb-1.5">
                      CC Email 2 <span className="text-slate-400">(optional)</span>
                    </label>
                    <Input
                      type="email"
                      value={emailCc2}
                      onChange={e => setEmailCc2(e.target.value)}
                      placeholder="cc2@example.com"
                      className="bg-slate-50 dark:bg-[rgba(15,15,26,0.6)] border-slate-300 dark:border-[rgba(0,240,255,0.2)] text-slate-800 dark:text-[#e0e7ff] placeholder:text-slate-400 dark:placeholder:text-[#6b7280] focus:border-[#00f0ff]"
                    />
                  </div>

                  {/* Token Limit */}
                  <div className="border-t border-slate-200 dark:border-[rgba(0,240,255,0.1)] pt-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-[#6b7280] mb-3">Token Budget</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-[#cbd5e1] mb-1.5">
                      Token Limit <span className="text-red-400 ml-1">*</span>
                    </label>
                    <Input
                      type="number"
                      min={1}
                      value={tokenLimit}
                      onChange={e => setTokenLimit(e.target.value === '' ? '' : Number(e.target.value))}
                      placeholder="e.g. 10"
                      className="bg-slate-50 dark:bg-[rgba(15,15,26,0.6)] border-slate-300 dark:border-[rgba(0,240,255,0.2)] text-slate-800 dark:text-[#e0e7ff] placeholder:text-slate-400 dark:placeholder:text-[#6b7280] focus:border-[#00f0ff]"
                    />
                    <p className="text-xs text-slate-400 dark:text-[#6b7280] mt-1">
                      Tokens reserved upfront. Each run costs 0.25 tokens · est.{' '}
                      <strong className="text-slate-600 dark:text-[#cbd5e1]">
                        {tokenLimit ? Math.floor(Number(tokenLimit) / 0.25) : 0} runs
                      </strong>
                      {quotaRemaining('automated') !== null && (
                        <> · <span className="text-[#00f0ff]">{quotaRemaining('automated')} slot{quotaRemaining('automated') !== 1 ? 's' : ''} remaining</span></>
                      )}
                    </p>
                  </div>
                </>
              )}

              {/* Error */}
              {error && (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 dark:bg-[rgba(239,68,68,0.1)] border border-red-200 dark:border-[rgba(239,68,68,0.3)]">
                  <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                    {insufficientTokens && (
                      <div className="mt-2 text-xs">
                        <button
                          onClick={onClose}
                          className="text-[#00f0ff] hover:underline font-medium"
                        >
                          View subscription plans →
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Email verification gate */}
              {isVerified === false && (
                <div className="rounded-xl border border-amber-400/40 bg-amber-50 dark:bg-[rgba(251,191,36,0.08)] p-4 space-y-2">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-amber-700 dark:text-amber-400">Email verification required</p>
                      <p className="text-xs text-amber-600 dark:text-amber-500 mt-0.5">
                        You must verify your email address before using pay-as-you-go monitoring.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleResendVerification}
                    disabled={resendingEmail}
                    className="text-xs font-medium text-amber-700 dark:text-amber-400 hover:underline disabled:opacity-50 flex items-center gap-1"
                  >
                    {resendingEmail && <Loader2 className="w-3 h-3 animate-spin" />}
                    {resendingEmail ? 'Sending...' : 'Resend verification email'}
                  </button>
                  {resendMsg && (
                    <p className={`text-xs font-medium ${
                      resendMsg.type === 'success' ? 'text-green-600 dark:text-green-400' : 'text-red-500'
                    }`}>{resendMsg.text}</p>
                  )}
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                <Button
                  variant="outline"
                  onClick={handleBack}
                  disabled={submitting}
                  className="flex-1 border-slate-300 dark:border-[rgba(0,240,255,0.2)] text-slate-600 dark:text-[#9ca3af] hover:text-[#00f0ff] hover:border-[rgba(0,240,255,0.4)]"
                >
                  Back
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={submitting || !primaryContext.trim() || isVerified === false}
                  className={`flex-1 bg-gradient-to-r ${config?.color ?? 'from-[#00f0ff] to-[#a855f7]'} text-[#0a0a0f] font-semibold hover:opacity-90 disabled:opacity-50`}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      {selectedType === 'automated' ? 'Creating...' : 'Searching...'}
                    </>
                  ) : (
                    selectedType === 'automated' ? 'Create Monitor' : 'Run Search'
                  )}
                </Button>
              </div>

              {/* Subscription quota hint (instant / press) */}
              {selectedType !== 'automated' && selectedType !== null && quotaRemaining(selectedType) !== null && (
                <p className="text-center text-xs text-slate-400 dark:text-[#6b7280]">
                  {quotaRemaining(selectedType)} of {quotaAllowed(selectedType) ?? '?'} {TYPE_CONFIG[selectedType].label} searches remaining this period
                </p>
              )}
            </div>
          )}

          {/* Step 3: Result */}
          {step === 'result' && result && selectedType && (
            <div className="space-y-4">
              <div className="text-center">
                <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${config?.color} flex items-center justify-center mx-auto mb-3`}>
                  <CheckCircle className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-[#e0e7ff] mb-1">
                  {selectedType === 'automated' ? 'Monitor Scheduled!' : 'Search Complete!'}
                </h3>
                <p className="text-sm text-slate-500 dark:text-[#9ca3af]">
                  {'message' in result ? result.message : ''}
                </p>
              </div>

              <div className="bg-slate-50 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.15)] rounded-xl p-4 text-left space-y-2 text-sm">
                <ResultRow label="Keyword" value={result.primary_context} />
                {result.secondary_context && (
                  <ResultRow label="Additional" value={result.secondary_context} />
                )}
                {selectedType !== 'automated' && 'total_mentions' in result && (
                  <ResultRow label="Mentions Found" value={(result as InstantMonitorResult).total_mentions.toString()} highlight />
                )}
                {selectedType !== 'automated' && selectedType !== null && quotaRemaining(selectedType) !== null && (
                  <div className="flex justify-between items-center pt-1 border-t border-slate-200 dark:border-[rgba(0,240,255,0.1)]">
                    <span className="text-slate-500 dark:text-[#9ca3af]">Searches remaining</span>
                    <span className="font-semibold text-[#f59e0b]">{quotaRemaining(selectedType)}</span>
                  </div>
                )}
                {selectedType === 'automated' && 'frequency' in result && (
                  <>
                    <ResultRow label="Frequency" value={(result as AutomatedMonitorResult).frequency} />
                    <ResultRow label="Run Time" value={(result as AutomatedMonitorResult).run_time} />
                    <ResultRow label="Report Email" value={(result as AutomatedMonitorResult).email_address} />
                    <ResultRow
                      label="Tokens Reserved"
                      value={`${(result as AutomatedMonitorResult).token_limit} tokens`}
                      highlight
                    />
                    {(result as AutomatedMonitorResult).estimated_runs != null && (
                      <ResultRow
                        label="Est. Runs"
                        value={`${(result as AutomatedMonitorResult).estimated_runs} runs`}
                      />
                    )}
                    {(result as AutomatedMonitorResult).next_run && (
                      <ResultRow
                        label="Next Run"
                        value={new Date((result as AutomatedMonitorResult).next_run).toLocaleString()}
                      />
                    )}
                  </>
                )}
              </div>

              {/* Mention results list (instant / press-coverage) */}
              {selectedType !== 'automated' && 'mentions' in result && Array.isArray((result as InstantMonitorResult).mentions) && (result as InstantMonitorResult).mentions.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-[#6b7280]">Results</p>
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {(result as InstantMonitorResult).mentions.map((mention, idx) => (
                      <MentionResultCard key={idx} mention={mention} color={config?.color ?? 'from-[#00f0ff] to-[#a855f7]'} />
                    ))}
                  </div>
                </div>
              )}

              {/* No results message */}
              {selectedType !== 'automated' && 'total_mentions' in result && (result as InstantMonitorResult).total_mentions === 0 && (
                <p className="text-center text-sm text-slate-400 dark:text-[#6b7280] py-2">
                  No mentions found for <span className="text-slate-600 dark:text-[#cbd5e1] font-medium">{result.primary_context}</span>. Try a broader search term.
                </p>
              )}

              <div className="flex flex-col gap-2">
                {selectedType !== 'automated' && onViewResults && 'mentions' in result && (
                  <Button
                    onClick={() => {
                      onViewResults(result as InstantMonitorResult, selectedType as 'instant' | 'press-coverage');
                      onClose();
                    }}
                    className={`w-full bg-gradient-to-r ${config?.color} text-[#0a0a0f] font-semibold`}
                  >
                    View Full Results →
                  </Button>
                )}
                <Button
                  variant="outline"
                  onClick={onClose}
                  className="w-full border-slate-300 dark:border-[rgba(0,240,255,0.2)] text-slate-600 dark:text-[#9ca3af] hover:text-[#00f0ff]"
                >
                  Done
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ResultRow({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-slate-500 dark:text-[#9ca3af]">{label}</span>
      <span className={`font-semibold ${highlight ? 'text-[#a855f7] text-base' : 'text-slate-800 dark:text-[#e0e7ff]'}`}>
        {value}
      </span>
    </div>
  );
}

function MentionResultCard({ mention, color }: { mention: InstantMentionResult; color: string }) {
  const sentimentColor =
    mention.sentiment === 'positive' ? 'text-[#10b981]' :
    mention.sentiment === 'negative' ? 'text-[#ef4444]' :
    'text-[#9ca3af]';

  return (
    <a
      href={mention.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block p-3 rounded-lg bg-white dark:bg-[rgba(15,15,26,0.5)] border border-slate-200 dark:border-[rgba(0,240,255,0.1)] hover:border-slate-300 dark:hover:border-[rgba(0,240,255,0.3)] transition-all group"
    >
      <p className={`text-sm font-medium text-slate-800 dark:text-[#e0e7ff] group-hover:bg-gradient-to-r group-hover:${color} group-hover:bg-clip-text group-hover:text-transparent line-clamp-2 leading-snug mb-1`}>
        {mention.title || mention.url}
      </p>
      {mention.snippet && (
        <p className="text-xs text-slate-500 dark:text-[#9ca3af] line-clamp-2 mb-1.5">{mention.snippet}</p>
      )}
      <div className="flex items-center gap-2 text-xs">
        <span className="text-slate-400 dark:text-[#6b7280] truncate max-w-[140px]">{mention.source || new URL(mention.url).hostname}</span>
        {mention.published_at && (
          <span className="text-slate-300 dark:text-[#4b5563]">·</span>
        )}
        {mention.published_at && (
          <span className="text-slate-400 dark:text-[#6b7280] shrink-0">
            {new Date(mention.published_at).toLocaleDateString()}
          </span>
        )}
        {mention.sentiment && (
          <span className={`ml-auto font-medium capitalize shrink-0 ${sentimentColor}`}>{mention.sentiment}</span>
        )}
      </div>
    </a>
  );
}
