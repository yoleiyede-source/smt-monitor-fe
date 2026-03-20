import { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft, Building2, Globe, Phone, Calendar, Activity, TrendingUp,
  Plus, Zap, Newspaper, Clock, Loader2, RefreshCw, ChevronRight, CreditCard, Users,
} from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import {
  Organization, OrgService, OrgMember,
  fetchOrganizationServices, fetchOrganizationMembers, addOrganizationMember,
} from '../../services/organization.service';
import { monitoringService, InstantMonitorResult } from '../../services/monitoring.service';
import { billingService } from '../../services/billing.service';
import AddOrgServiceModal from './AddOrgServiceModal';
import InstantMonitorResultsPage from './InstantMonitorResultsPage';
import SubscriptionPage from './SubscriptionPage';

interface ClientDetailViewProps {
  org: Organization;
  isOwner: boolean;
  onBack: () => void;
}

export default function ClientDetailView({ org, isOwner, onBack }: ClientDetailViewProps) {
  const [services, setServices] = useState<OrgService[]>([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [activeTab, setActiveTab] = useState<'services' | 'billing' | 'team'>('services');

  // Team members
  const [members, setMembers] = useState<OrgMember[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [showAddMember, setShowAddMember] = useState(false);
  const [showAddService, setShowAddService] = useState(false);

  // Billing gate
  const [checkingSubscription, setCheckingSubscription] = useState(false);
  const [subscriptionAlert, setSubscriptionAlert] = useState<string | null>(null);

  // Results sub-view
  const [instantResult, setInstantResult] = useState<InstantMonitorResult | null>(null);
  const [resultType, setResultType] = useState<'instant' | 'press-coverage'>('instant');
  const [openingServiceId, setOpeningServiceId] = useState<number | null>(null);

  const loadServices = useCallback(async () => {
    setLoadingServices(true);
    try {
      const data = await fetchOrganizationServices(org.id);
      setServices(data);
    } finally {
      setLoadingServices(false);
    }
  }, [org.id]);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const loadMembers = useCallback(async () => {
    setLoadingMembers(true);
    try {
      const data = await fetchOrganizationMembers(org.id);
      setMembers(data);
    } finally {
      setLoadingMembers(false);
    }
  }, [org.id]);

  // ─── Billing gate for Add Service ──────────────────────────────────────────
  const handleAddServiceClick = async () => {
    setCheckingSubscription(true);
    try {
      const { has_active_subscription } = await billingService.getActiveSubscription();
      if (has_active_subscription) {
        setShowAddService(true);
      } else {
        setSubscriptionAlert('You need an active subscription to add a monitoring service. Choose a plan to get started.');
        setActiveTab('billing');
      }
    } catch {
      // Fail open — let them try to add the service anyway
      setShowAddService(true);
    } finally {
      setCheckingSubscription(false);
    }
  };

  // ─── Open results for a service card click ──────────────────────────────────
  const openServiceResult = async (svc: OrgService) => {
    const isInstant = svc.service_type === 'instant' && svc.monitoring_task_id;
    const isPress = svc.service_type === 'press_coverage' && svc.press_coverage_task_id;
    if (!isInstant && !isPress) return;

    setOpeningServiceId(svc.id);
    try {
      if (isInstant && svc.monitoring_task_id) {
        const result = await monitoringService.getInstantMonitorTask(svc.monitoring_task_id);
        setResultType('instant');
        setInstantResult(result);
      } else if (isPress && svc.press_coverage_task_id) {
        const result = await monitoringService.getPressCoverageTask(svc.press_coverage_task_id);
        setResultType('press-coverage');
        setInstantResult(result);
      }
    } catch {
      // silently fail — task may not be ready yet
    } finally {
      setOpeningServiceId(null);
    }
  };

  // ─── After AddOrgServiceModal creates a service ─────────────────────────────
  const handleServiceCreated = async (service: OrgService) => {
    setShowAddService(false);
    // Immediately try to show results for instant / press_coverage
    if (service.service_type === 'instant' && service.monitoring_task_id) {
      setOpeningServiceId(service.id);
      try {
        const result = await monitoringService.getInstantMonitorTask(service.monitoring_task_id);
        setResultType('instant');
        setInstantResult(result);
      } catch {
        // fall through — will show in services list instead
      } finally {
        setOpeningServiceId(null);
      }
    } else if (service.service_type === 'press_coverage' && service.press_coverage_task_id) {
      setOpeningServiceId(service.id);
      try {
        const result = await monitoringService.getPressCoverageTask(service.press_coverage_task_id);
        setResultType('press-coverage');
        setInstantResult(result);
      } catch {
        // fall through
      } finally {
        setOpeningServiceId(null);
      }
    }
    // Refresh services list in all cases
    loadServices();
  };

  const totalMentions = services.reduce((sum, s) => sum + (s.total_mentions || 0), 0);
  const activeServices = services.filter((s) => s.status === 'active').length;

  // ─── Sub-views ─────────────────────────────────────────────────────────────

  if (instantResult) {
    return (
      <InstantMonitorResultsPage
        result={instantResult}
        monitoringType={resultType}
        onBack={() => setInstantResult(null)}
      />
    );
  }

  if (activeTab === 'billing') {
    return (
      <SubscriptionPage
        onBack={() => { setActiveTab('services'); setSubscriptionAlert(null); }}
        alertMessage={subscriptionAlert ?? undefined}
      />
    );
  }

  // ─── Main view ─────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0a0a0f] text-slate-800 dark:text-[#e0e7ff]">
      {/* Background */}
      <div className="fixed inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(168,85,247,0.08),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_70%,rgba(236,72,153,0.08),transparent_50%)]" />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="backdrop-blur-xl bg-white/90 dark:bg-[rgba(15,15,26,0.8)] border-b border-slate-200 dark:border-[rgba(0,240,255,0.2)] sticky top-0 z-20">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button
                  variant="ghost"
                  onClick={onBack}
                  className="text-slate-500 dark:text-[#9ca3af] hover:text-[#00f0ff] hover:bg-[rgba(0,240,255,0.1)]"
                >
                  <ArrowLeft className="w-5 h-5" />
                </Button>
                <div>
                  <h1 className="text-2xl font-bold text-slate-800 dark:text-[#e0e7ff]">{org.name}</h1>
                  <p className="text-sm text-slate-500 dark:text-[#9ca3af]">{org.industry || 'No industry set'}</p>
                </div>
              </div>
              {isOwner && (
                <Button
                  onClick={handleAddServiceClick}
                  disabled={checkingSubscription}
                  className="bg-gradient-to-r from-[#a855f7] to-[#ec4899] text-white hover:shadow-[0_0_30px_rgba(168,85,247,0.5)] disabled:opacity-70"
                >
                  {checkingSubscription
                    ? <Loader2 className="w-4 h-4 animate-spin" />
                    : <><Plus className="w-4 h-4 mr-2" />Add Service</>
                  }
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Stats row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <StatCard
              label="Services"
              value={String(services.length)}
              subtext={`${activeServices} active`}
              icon={<Activity className="w-6 h-6" />}
              color="from-[#a855f7] to-[#7c3aed]"
              iconColor="text-[#a855f7]"
            />
            <StatCard
              label="Total Mentions"
              value={totalMentions.toLocaleString()}
              subtext="across all services"
              icon={<TrendingUp className="w-6 h-6" />}
              color="from-[#ec4899] to-[#db2777]"
              iconColor="text-[#ec4899]"
            />
            <StatCard
              label="Instant / Press"
              value={String(services.filter(s => s.service_type !== 'automated').length)}
              subtext={`${services.filter(s => s.service_type === 'automated').length} automated`}
              icon={<Zap className="w-6 h-6" />}
              color="from-[#00f0ff] to-[#0891b2]"
              iconColor="text-[#00f0ff]"
            />
            <StatCard
              label="Client Since"
              value={new Date(org.created_at).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}
              subtext={org.is_setup_complete ? 'Setup complete' : 'Setup pending'}
              icon={<Calendar className="w-6 h-6" />}
              color="from-[#10b981] to-[#059669]"
              iconColor="text-[#10b981]"
            />
          </div>

          {/* Org info strip */}
          {(org.website || org.phone) && (
            <div className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] rounded-2xl p-5 mb-6 flex flex-wrap gap-6">
              {org.website && (
                <div className="flex items-center gap-2 text-sm">
                  <Globe className="w-4 h-4 text-[#00f0ff]" />
                  <a href={org.website} target="_blank" rel="noopener noreferrer" className="text-[#00f0ff] hover:underline">
                    {org.website}
                  </a>
                </div>
              )}
              {org.phone && (
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="w-4 h-4 text-[#a855f7]" />
                  <span className="text-slate-700 dark:text-[#e0e7ff]">{org.phone}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-sm">
                <Building2 className="w-4 h-4 text-[#ec4899]" />
                <span className="text-slate-700 dark:text-[#e0e7ff]">{org.owner_name}</span>
                <span className="text-slate-400 dark:text-[#6b7280]">(owner)</span>
              </div>
            </div>
          )}

          {/* Tabs */}
          <div className="flex gap-1 mb-6 p-1 bg-slate-100 dark:bg-[rgba(15,15,26,0.6)] rounded-xl w-fit">
            <button
              onClick={() => setActiveTab('services')}
              className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'services'
                  ? 'bg-white dark:bg-[rgba(0,240,255,0.1)] text-slate-900 dark:text-[#e0e7ff] shadow-sm'
                  : 'text-slate-500 dark:text-[#9ca3af] hover:text-slate-700 dark:hover:text-[#e0e7ff]'
              }`}
            >
              Services ({services.length})
            </button>
            <button
              onClick={() => { setActiveTab('team'); if (members.length === 0) loadMembers(); }}
              className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'team'
                  ? 'bg-white dark:bg-[rgba(0,240,255,0.1)] text-slate-900 dark:text-[#e0e7ff] shadow-sm'
                  : 'text-slate-500 dark:text-[#9ca3af] hover:text-slate-700 dark:hover:text-[#e0e7ff]'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Team
            </button>
            <button
              onClick={() => setActiveTab('billing')}
              className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'billing'
                  ? 'bg-white dark:bg-[rgba(0,240,255,0.1)] text-slate-900 dark:text-[#e0e7ff] shadow-sm'
                  : 'text-slate-500 dark:text-[#9ca3af] hover:text-slate-700 dark:hover:text-[#e0e7ff]'
              }`}
            >
              <CreditCard className="w-3.5 h-3.5" />
              Billing
            </button>
          </div>

          {/* Team tab */}
          {activeTab === 'team' && (
            <div className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] rounded-2xl p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-slate-800 dark:text-[#e0e7ff]">Team Members</h3>
                <div className="flex items-center gap-2">
                  {isOwner && (
                    <Button
                      onClick={() => setShowAddMember(true)}
                      variant="outline"
                      className="border-[rgba(168,85,247,0.3)] text-[#a855f7] hover:bg-[rgba(168,85,247,0.1)]"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Member
                    </Button>
                  )}
                  <button
                    onClick={loadMembers}
                    className="text-slate-400 hover:text-[#a855f7] transition-colors"
                    title="Refresh"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              </div>
              {loadingMembers ? (
                <div className="flex items-center justify-center py-16">
                  <Loader2 className="w-8 h-8 animate-spin text-[#a855f7]" />
                </div>
              ) : members.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-[rgba(168,85,247,0.1)] flex items-center justify-center mx-auto mb-4">
                    <Users className="w-8 h-8 text-[#a855f7]" />
                  </div>
                  <h4 className="text-lg font-medium text-slate-800 dark:text-[#e0e7ff] mb-2">No team members</h4>
                  <p className="text-slate-500 dark:text-[#9ca3af]">No members have been added to this organization yet.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {members.map((member) => (
                    <MemberRow key={member.id} member={member} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Services tab */}
          {activeTab === 'services' && (
            <div className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] rounded-2xl p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-slate-800 dark:text-[#e0e7ff]">Monitoring Services</h3>
                {isOwner && (
                  <Button
                    onClick={handleAddServiceClick}
                    variant="outline"
                    className="border-[rgba(168,85,247,0.3)] text-[#a855f7] hover:bg-[rgba(168,85,247,0.1)]"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    New Service
                  </Button>
                )}
              </div>

              {loadingServices ? (
                <div className="flex items-center justify-center py-16">
                  <Loader2 className="w-8 h-8 animate-spin text-[#a855f7]" />
                </div>
              ) : services.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-[rgba(168,85,247,0.1)] flex items-center justify-center mx-auto mb-4">
                    <Activity className="w-8 h-8 text-[#a855f7]" />
                  </div>
                  <h4 className="text-lg font-medium text-slate-800 dark:text-[#e0e7ff] mb-2">No services yet</h4>
                  <p className="text-slate-500 dark:text-[#9ca3af] mb-6">
                    {isOwner ? 'Get started by creating a monitoring service for this client.' : 'No services have been set up yet.'}
                  </p>
                  {isOwner && (
                    <Button
                      onClick={handleAddServiceClick}
                      className="bg-gradient-to-r from-[#a855f7] to-[#ec4899] text-white hover:shadow-[0_0_30px_rgba(168,85,247,0.5)]"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Create First Service
                    </Button>
                  )}
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {services.map((service) => (
                    <ServiceCard
                      key={service.id}
                      service={service}
                      opening={openingServiceId === service.id}
                      onClick={() => openServiceResult(service)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Add Member Modal */}
      {showAddMember && (
        <AddMemberModal
          orgId={org.id}
          onClose={() => setShowAddMember(false)}
          onAdded={(member) => {
            setMembers((prev) => [...prev, member]);
            setShowAddMember(false);
          }}
        />
      )}

      {/* Add Service Modal */}
      {showAddService && (
        <AddOrgServiceModal
          orgId={org.id}
          orgName={org.name}
          onClose={() => setShowAddService(false)}
          onCreated={handleServiceCreated}
        />
      )}

      {/* Full-screen loading overlay while fetching new service results */}
      {openingServiceId !== null && !instantResult && (
        <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm flex items-center justify-center">
          <div className="backdrop-blur-xl bg-white/90 dark:bg-[rgba(15,15,26,0.9)] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] rounded-2xl p-8 text-center space-y-4">
            <Loader2 className="w-10 h-10 animate-spin text-[#a855f7] mx-auto" />
            <p className="text-slate-700 dark:text-[#e0e7ff] font-medium">Fetching results…</p>
            <p className="text-sm text-slate-500 dark:text-[#9ca3af]">This may take a moment</p>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Sub-components ────────────────────────────────────────────────────────────

function StatCard({ label, value, subtext, icon, color, iconColor }: {
  label: string; value: string; subtext: string;
  icon: React.ReactNode; color: string; iconColor: string;
}) {
  return (
    <div className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] rounded-xl p-5">
      <div className="flex justify-between items-start mb-3">
        <div>
          <p className="text-sm text-slate-500 dark:text-[#9ca3af] mb-1">{label}</p>
          <p className="text-2xl font-bold text-slate-800 dark:text-[#e0e7ff]">{value}</p>
        </div>
        <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${color} bg-opacity-20 flex items-center justify-center`}>
          <div className={iconColor}>{icon}</div>
        </div>
      </div>
      <p className="text-xs text-slate-400 dark:text-[#6b7280]">{subtext}</p>
    </div>
  );
}

function AddMemberModal({ orgId, onClose, onAdded }: {
  orgId: number;
  onClose: () => void;
  onAdded: (member: OrgMember) => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'admin' | 'viewer'>('viewer');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) { setError('Name is required.'); return; }
    if (!email.trim()) { setError('Email is required.'); return; }
    setLoading(true);
    try {
      const member = await addOrganizationMember(orgId, { name: name.trim(), email: email.trim(), role });
      onAdded(member);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to add member.');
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
      <div className="relative w-full max-w-md backdrop-blur-xl bg-white dark:bg-[#0f0f1a] border border-slate-200 dark:border-[rgba(168,85,247,0.3)] rounded-2xl shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-[#e0e7ff] transition-colors"
          aria-label="Close"
        >
          <ChevronRight className="w-5 h-5 rotate-180" />
        </button>
        <div className="p-8">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-1">Add Team Member</h2>
          <p className="text-sm text-slate-500 dark:text-[#9ca3af] mb-6">Invite someone to this organization</p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-500 dark:text-[#9ca3af] mb-2">
                Full Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 bg-slate-100 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(168,85,247,0.2)] rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-[#6b7280] focus:outline-none focus:border-[#a855f7] transition-colors"
                placeholder="Jane Doe"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-500 dark:text-[#9ca3af] mb-2">
                Email <span className="text-red-400">*</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-slate-100 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(168,85,247,0.2)] rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-[#6b7280] focus:outline-none focus:border-[#a855f7] transition-colors"
                placeholder="jane@company.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-500 dark:text-[#9ca3af] mb-2">Role</label>
              <div className="grid grid-cols-2 gap-2">
                {(['viewer', 'admin'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`py-2.5 rounded-lg text-sm font-medium border capitalize transition-all ${
                      role === r
                        ? 'border-[#a855f7] bg-[rgba(168,85,247,0.1)] text-[#a855f7]'
                        : 'border-slate-200 dark:border-[rgba(168,85,247,0.15)] text-slate-500 dark:text-[#9ca3af] hover:border-[#a855f7]/50'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-400 dark:text-[#6b7280] mt-1.5">
                {role === 'admin' ? 'Can manage services and members' : 'Can view services and results only'}
              </p>
            </div>
            {error && <p className="text-sm text-red-400 text-center">{error}</p>}
            <div className="flex gap-3 pt-1">
              <Button
                type="button"
                onClick={onClose}
                className="flex-1 bg-slate-100 dark:bg-[rgba(15,15,26,0.6)] text-slate-700 dark:text-[#9ca3af] hover:bg-slate-200 border border-slate-200 dark:border-[rgba(168,85,247,0.2)] rounded-lg font-medium"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-[#a855f7] to-[#ec4899] text-white rounded-lg font-medium disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Add Member'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function MemberRow({ member }: { member: OrgMember }) {
  const initials = member.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="flex items-center gap-4 p-4 backdrop-blur-md bg-white/60 dark:bg-[rgba(15,15,26,0.4)] border border-slate-100 dark:border-[rgba(0,240,255,0.1)] rounded-xl">
      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#a855f7] to-[#ec4899] flex items-center justify-center flex-shrink-0">
        <span className="text-sm font-bold text-white">{initials}</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-slate-800 dark:text-[#e0e7ff] truncate">{member.name}</p>
        <p className="text-sm text-slate-500 dark:text-[#9ca3af] truncate">{member.email}</p>
      </div>
      <Badge className={
        member.role === 'admin'
          ? 'bg-[rgba(168,85,247,0.2)] text-[#a855f7] border border-[rgba(168,85,247,0.3)]'
          : 'bg-slate-100 dark:bg-[rgba(100,100,140,0.2)] text-slate-500 dark:text-[#9ca3af] border-slate-200 dark:border-[rgba(100,100,140,0.3)]'
      }>
        {member.role}
      </Badge>
    </div>
  );
}

function ServiceCard({
  service,
  opening,
  onClick,
}: {
  service: OrgService;
  opening: boolean;
  onClick: () => void;
}) {
  const typeConfig: Record<string, { icon: React.ReactNode; label: string; color: string }> = {
    instant:       { icon: <Zap className="w-4 h-4" />,       label: 'Instant Monitor', color: 'text-[#f59e0b]' },
    automated:     { icon: <RefreshCw className="w-4 h-4" />, label: 'Automated',        color: 'text-[#00f0ff]' },
    press_coverage:{ icon: <Newspaper className="w-4 h-4" />, label: 'Press Coverage',   color: 'text-[#a855f7]' },
  };
  const type = typeConfig[service.service_type] ?? {
    icon: <Clock className="w-4 h-4" />, label: service.service_type, color: 'text-slate-500',
  };

  const canViewResults =
    (service.service_type === 'instant' && !!service.monitoring_task_id) ||
    (service.service_type === 'press_coverage' && !!service.press_coverage_task_id);

  return (
    <div
      onClick={canViewResults ? onClick : undefined}
      className={`backdrop-blur-md bg-white/60 dark:bg-[rgba(15,15,26,0.4)] border border-slate-100 dark:border-[rgba(0,240,255,0.1)] rounded-xl p-5 transition-all ${
        canViewResults
          ? 'cursor-pointer hover:border-[rgba(168,85,247,0.4)] hover:shadow-[0_0_20px_rgba(168,85,247,0.15)]'
          : ''
      }`}
    >
      {/* Top row */}
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className={type.color}>{type.icon}</span>
          <h4 className="font-medium text-slate-800 dark:text-[#e0e7ff] truncate">{service.name}</h4>
        </div>
        <div className="flex items-center gap-2 shrink-0 ml-2">
          <Badge className={`${type.color} bg-transparent border border-current text-xs`}>
            {type.label}
          </Badge>
          <Badge className={
            service.status === 'active'    ? 'bg-[rgba(16,185,129,0.2)] text-[#10b981] border border-[rgba(16,185,129,0.3)]' :
            service.status === 'pending'   ? 'bg-[rgba(245,158,11,0.2)] text-[#f59e0b] border border-[rgba(245,158,11,0.3)]' :
            service.status === 'completed' ? 'bg-[rgba(168,85,247,0.2)] text-[#a855f7] border border-[rgba(168,85,247,0.3)]' :
            'bg-slate-100 dark:bg-[rgba(100,100,140,0.2)] text-slate-500 dark:text-[#9ca3af]'
          }>
            {service.status}
          </Badge>
        </div>
      </div>

      {/* Context */}
      {service.primary_context && (
        <p className="text-sm text-slate-500 dark:text-[#9ca3af] mb-3 truncate">
          <span className="text-slate-400 dark:text-[#6b7280]">Context: </span>
          {service.primary_context}
        </p>
      )}

      {/* Footer */}
      <div className="flex items-center gap-2 text-sm">
        <TrendingUp className="w-4 h-4 text-[#a855f7]" />
        <span className="text-[#a855f7] font-medium">{service.total_mentions.toLocaleString()} mentions</span>
        {service.created_by_name && (
          <span className="text-slate-400 dark:text-[#6b7280] ml-auto text-xs">by {service.created_by_name}</span>
        )}
        {opening ? (
          <Loader2 className="w-4 h-4 animate-spin text-[#a855f7] ml-auto" />
        ) : canViewResults ? (
          <ChevronRight className="w-4 h-4 text-slate-400 ml-auto" />
        ) : null}
      </div>
    </div>
  );
}
