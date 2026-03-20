import { useState, useEffect } from 'react';
import { X, Loader2, Zap, FileText, RefreshCw, Coins } from 'lucide-react';
import axios from 'axios';
import { Button } from './ui/button';
import AutosuggestInput from './AutosuggestInput';
import { createOrganizationService, CreateOrgServicePayload, OrgService } from '../../services/organization.service';
import { billingService } from '../../services/billing.service';

interface AddOrgServiceModalProps {
  orgId: number;
  orgName: string;
  onClose: () => void;
  onCreated: (service: OrgService) => void;
}

type ServiceType = 'instant' | 'automated' | 'press_coverage';

const SERVICE_TYPES: { value: ServiceType; label: string; description: string; icon: React.ReactNode }[] = [
  {
    value: 'instant',
    label: 'Instant Monitor',
    description: 'One-time scan for mentions right now',
    icon: <Zap className="w-5 h-5" />,
  },
  {
    value: 'automated',
    label: 'Automated Monitor',
    description: 'Recurring scheduled monitoring',
    icon: <RefreshCw className="w-5 h-5" />,
  },
  {
    value: 'press_coverage',
    label: 'Press Coverage',
    description: 'Track news and press mentions',
    icon: <FileText className="w-5 h-5" />,
  },
];

export default function AddOrgServiceModal({ orgId, orgName, onClose, onCreated }: AddOrgServiceModalProps) {
  const [serviceType, setServiceType] = useState<ServiceType>('instant');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [primaryContext, setPrimaryContext] = useState('');
  const [secondaryContext, setSecondaryContext] = useState('');
  // Automated-specific
  const [frequency, setFrequency] = useState<'hourly' | 'daily' | 'weekly'>('daily');
  const [runTime, setRunTime] = useState('09:00');
  const [emailAddress, setEmailAddress] = useState('');
  const [searchPeriodDays, setSearchPeriodDays] = useState(7);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [tokenBalance, setTokenBalance] = useState<number | null>(null);
  const [insufficientTokens, setInsufficientTokens] = useState<{ available: number; required: number } | null>(null);

  useEffect(() => {
    if (serviceType === 'instant' || serviceType === 'press_coverage') {
      billingService.getTokenBalance().then((b) => setTokenBalance(b.total)).catch(() => {});
    }
  }, [serviceType]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInsufficientTokens(null);

    if (serviceType !== 'press_coverage' && !name.trim()) { setError('Service name is required.'); return; }
    if (!primaryContext.trim()) { setError(serviceType === 'press_coverage' ? 'Press headline is required.' : 'Primary context is required.'); return; }
    if (serviceType === 'automated' && !emailAddress.trim()) {
      setError('Email address is required for automated monitors.'); return;
    }

    const payload: CreateOrgServicePayload = {
      name: serviceType === 'press_coverage' ? primaryContext.trim().slice(0, 100) : name.trim(),
      description: description.trim(),
      service_type: serviceType,
      primary_context: primaryContext.trim(),
      secondary_context: secondaryContext.trim(),
    };

    if (serviceType === 'automated') {
      payload.frequency = frequency;
      payload.run_time = runTime;
      payload.email_address = emailAddress.trim();
      payload.search_period_days = searchPeriodDays;
    }

    setLoading(true);
    try {
      const service = await createOrganizationService(orgId, payload);
      // Refresh token balance after successful service creation
      billingService.getTokenBalance().then((b) => setTokenBalance(b.total)).catch(() => {});
      onCreated(service);
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.status === 402) {
        const data = err.response.data as { available_tokens?: number; required_tokens?: number; message?: string };
        setInsufficientTokens({ available: data.available_tokens ?? 0, required: data.required_tokens ?? 1 });
        setError(data.message ?? 'Insufficient tokens to run this service.');
      } else {
        setError(err instanceof Error ? err.message : 'Failed to create service. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto backdrop-blur-xl bg-white dark:bg-[#0f2235] border border-[rgba(12,212,170,0.3)] rounded-2xl shadow-2xl shadow-[rgba(12,212,170,0.15)]">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-[#e2e8f0] transition-colors z-10"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Add Service</h2>
            <p className="text-sm text-slate-500 dark:text-[#94a3b8] mt-1">
              Adding to <span className="text-slate-900 dark:text-white font-medium">{orgName}</span>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Service type selector */}
            <div>
              <label className="block text-sm font-medium text-slate-500 dark:text-[#94a3b8] mb-2">
                Service Type
              </label>
              <div className="grid grid-cols-3 gap-2">
                {SERVICE_TYPES.map((type) => (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => setServiceType(type.value)}
                    className={`flex flex-col items-center gap-2 p-3 rounded-xl border text-center transition-all ${
                      serviceType === type.value
                        ? 'border-[#0cd4aa] bg-[rgba(12,212,170,0.1)] text-[#0cd4aa]'
                        : 'border-slate-200 dark:border-[rgba(12,212,170,0.15)] text-slate-500 dark:text-[#94a3b8] hover:border-[#0cd4aa]/50'
                    }`}
                  >
                    {type.icon}
                    <span className="text-xs font-medium leading-tight">{type.label}</span>
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-400 dark:text-[#64748b] mt-2">
                {SERVICE_TYPES.find((t) => t.value === serviceType)?.description}
              </p>
            </div>

            {serviceType === 'press_coverage' ? (
              <>
                {/* Press Coverage: headline textarea only */}
                <div>
                  <label className="block text-sm font-medium text-slate-500 dark:text-[#94a3b8] mb-2">
                    Press Headline <span className="text-red-400">*</span>
                  </label>
                  <textarea
                    value={primaryContext}
                    onChange={(e) => setPrimaryContext(e.target.value)}
                    rows={4}
                    className="w-full px-4 py-3 bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] border border-slate-200 dark:border-[rgba(12,212,170,0.2)] rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-[#64748b] focus:outline-none focus:border-[#0cd4aa] transition-colors resize-none"
                    placeholder="Enter the press headline or topic to track..."
                  />
                </div>

                {tokenBalance !== null && (
                  <p className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-[#64748b]">
                    <Coins className="w-3.5 h-3.5 text-[#0cd4aa]" />
                    {tokenBalance} tokens available · 1 token will be used
                  </p>
                )}

                {insufficientTokens && (
                  <div className="rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700/40 p-3 text-xs text-red-600 dark:text-red-400">
                    Insufficient tokens — you have <strong>{insufficientTokens.available}</strong> but need <strong>{insufficientTokens.required}</strong>. Please top up your balance.
                  </div>
                )}

                {error && !insufficientTokens && (
                  <p className="text-sm text-red-400 text-center">{error}</p>
                )}

                <div className="flex gap-3 pt-2">
                  <Button
                    type="button"
                    onClick={onClose}
                    className="flex-1 bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] text-slate-700 dark:text-[#94a3b8] hover:bg-slate-200 dark:hover:bg-[rgba(15,30,50,1)] border border-slate-200 dark:border-[rgba(12,212,170,0.2)] rounded-lg font-medium"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-[#0cd4aa] text-[#0a1628] hover:bg-[#0be4ba] rounded-lg font-medium disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Add Service'}
                  </Button>
                </div>
              </>
            ) : (
              <>
                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-slate-500 dark:text-[#94a3b8] mb-2">
                    Service Name <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full px-4 py-3 bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] border border-slate-200 dark:border-[rgba(12,212,170,0.2)] rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-[#64748b] focus:outline-none focus:border-[#0cd4aa] transition-colors"
                    placeholder="e.g. Brand Reputation Monitor"
                  />
                </div>

                {/* Primary context */}
                <div>
                  <label className="block text-sm font-medium text-slate-500 dark:text-[#94a3b8] mb-2">
                    Primary Context <span className="text-red-400">*</span>
                  </label>
                  {serviceType === 'instant' ? (
                    <AutosuggestInput
                      value={primaryContext}
                      onChange={setPrimaryContext}
                      placeholder="e.g. Acme Corp"
                      className="bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] border-slate-200 dark:border-[rgba(12,212,170,0.2)] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-[#64748b] focus:border-[#0cd4aa] focus-visible:ring-0 focus-visible:ring-offset-0"
                    />
                  ) : (
                    <input
                      type="text"
                      value={primaryContext}
                      onChange={(e) => setPrimaryContext(e.target.value)}
                      required
                      className="w-full px-4 py-3 bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] border border-slate-200 dark:border-[rgba(12,212,170,0.2)] rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-[#64748b] focus:outline-none focus:border-[#0cd4aa] transition-colors"
                      placeholder="e.g. Acme Corp"
                    />
                  )}
                </div>

                {/* Secondary context */}
                <div>
                  <label className="block text-sm font-medium text-slate-500 dark:text-[#94a3b8] mb-2">
                    Secondary Context <span className="text-slate-400 dark:text-[#64748b] font-normal">(optional)</span>
                  </label>
                  {serviceType === 'instant' ? (
                    <AutosuggestInput
                      value={secondaryContext}
                      onChange={setSecondaryContext}
                      placeholder="e.g. CEO John Doe"
                      className="bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] border-slate-200 dark:border-[rgba(12,212,170,0.2)] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-[#64748b] focus:border-[#0cd4aa] focus-visible:ring-0 focus-visible:ring-offset-0"
                    />
                  ) : (
                    <input
                      type="text"
                      value={secondaryContext}
                      onChange={(e) => setSecondaryContext(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] border border-slate-200 dark:border-[rgba(12,212,170,0.2)] rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-[#64748b] focus:outline-none focus:border-[#0cd4aa] transition-colors"
                      placeholder="e.g. CEO John Doe"
                    />
                  )}
                </div>

                {/* Automated-specific fields */}
                {serviceType === 'automated' && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-500 dark:text-[#94a3b8] mb-2">
                          Frequency
                        </label>
                        <select
                          value={frequency}
                          onChange={(e) => setFrequency(e.target.value as typeof frequency)}
                          className="w-full px-4 py-3 bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] border border-slate-200 dark:border-[rgba(12,212,170,0.2)] rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-[#0cd4aa] transition-colors"
                        >
                          <option value="hourly">Hourly</option>
                          <option value="daily">Daily</option>
                          <option value="weekly">Weekly</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-500 dark:text-[#94a3b8] mb-2">
                          Run Time
                        </label>
                        <input
                          type="time"
                          value={runTime}
                          onChange={(e) => setRunTime(e.target.value)}
                          className="w-full px-4 py-3 bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] border border-slate-200 dark:border-[rgba(12,212,170,0.2)] rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-[#0cd4aa] transition-colors"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-500 dark:text-[#94a3b8] mb-2">
                        Search Period (days)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={60}
                        value={searchPeriodDays}
                        onChange={(e) => setSearchPeriodDays(Number(e.target.value))}
                        className="w-full px-4 py-3 bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] border border-slate-200 dark:border-[rgba(12,212,170,0.2)] rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-[#0cd4aa] transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-500 dark:text-[#94a3b8] mb-2">
                        Report Email <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="email"
                        value={emailAddress}
                        onChange={(e) => setEmailAddress(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] border border-slate-200 dark:border-[rgba(12,212,170,0.2)] rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-[#64748b] focus:outline-none focus:border-[#0cd4aa] transition-colors"
                        placeholder="reports@company.com"
                      />
                    </div>
                  </>
                )}

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-slate-500 dark:text-[#94a3b8] mb-2">
                    Description <span className="text-slate-400 dark:text-[#64748b] font-normal">(optional)</span>
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={2}
                    className="w-full px-4 py-3 bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] border border-slate-200 dark:border-[rgba(12,212,170,0.2)] rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-[#64748b] focus:outline-none focus:border-[#0cd4aa] transition-colors resize-none"
                    placeholder="Brief description of this service"
                  />
                </div>

                {serviceType === 'instant' && tokenBalance !== null && (
                  <p className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-[#64748b]">
                    <Coins className="w-3.5 h-3.5 text-[#0cd4aa]" />
                    {tokenBalance} tokens available · 1 token will be used
                  </p>
                )}

                {insufficientTokens && (
                  <div className="rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700/40 p-3 text-xs text-red-600 dark:text-red-400">
                    Insufficient tokens — you have <strong>{insufficientTokens.available}</strong> but need <strong>{insufficientTokens.required}</strong>. Please top up your balance.
                  </div>
                )}

                {error && !insufficientTokens && (
                  <p className="text-sm text-red-400 text-center">{error}</p>
                )}

                <div className="flex gap-3 pt-2">
                  <Button
                    type="button"
                    onClick={onClose}
                    className="flex-1 bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] text-slate-700 dark:text-[#94a3b8] hover:bg-slate-200 dark:hover:bg-[rgba(15,30,50,1)] border border-slate-200 dark:border-[rgba(12,212,170,0.2)] rounded-lg font-medium"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-[#0cd4aa] text-[#0a1628] hover:bg-[#0be4ba] rounded-lg font-medium disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Add Service'}
                  </Button>
                </div>
              </>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
