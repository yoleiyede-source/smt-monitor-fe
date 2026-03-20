import { useState, useEffect } from 'react';
import {
  BarChart3, Plus, User, TrendingUp, Activity, Zap, Newspaper, LogOut,
  Building2, Users, LayoutGrid, Sun, Moon, RefreshCw, Trash2, UserPlus,
  ChevronRight, CreditCard,
} from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import {
  fetchOrganizations,
  fetchOrganizationServices,
  fetchOrganizationMembers,
  fetchOrganizationDashboard,
  createOrganization,
  removeOrganizationMember,
  Organization,
  OrgService,
  OrgMember,
  OrgDashboard,
} from '../../services/organization.service';
import { monitoringService, InstantMonitorResult } from '../../services/monitoring.service';
import { billingService } from '../../services/billing.service';
import { getCurrentUser } from '../../lib/storage';
import { useTheme } from '../../contexts/ThemeContext';
import AddOrgServiceModal from './AddOrgServiceModal';
import AddMemberModal from './AddMemberModal';
import InstantMonitorResultsPage from './InstantMonitorResultsPage';
import SubscriptionPage from './SubscriptionPage';

interface EnterpriseDashboardProps {
  onBack: () => void;
  onLogout: () => void;
}

type ServiceFilter = 'all' | 'instant' | 'automated' | 'press_coverage';
type ActiveTab = 'overview' | 'services' | 'team';

export default function EnterpriseDashboard({ onBack, onLogout }: EnterpriseDashboardProps) {
  const { theme, toggleTheme } = useTheme();

  // Data state
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [org, setOrg] = useState<Organization | null>(null);
  const [isOwner, setIsOwner] = useState(false);
  const [dashboard, setDashboard] = useState<OrgDashboard | null>(null);
  const [services, setServices] = useState<OrgService[]>([]);
  const [members, setMembers] = useState<OrgMember[]>([]);
  const [tokenTotal, setTokenTotal] = useState(0);

  // Sub-view state
  const [showSubscriptionPage, setShowSubscriptionPage] = useState(false);
  const [instantResult, setInstantResult] = useState<InstantMonitorResult | null>(null);
  const [resultType, setResultType] = useState<'instant' | 'press-coverage'>('instant');

  // Org setup state
  const [setupLoading, setSetupLoading] = useState(false);
  const [setupError, setSetupError] = useState<string | null>(null);
  const [orgNameInput, setOrgNameInput] = useState('');
  const [orgIndustryInput, setOrgIndustryInput] = useState('');

  // UI state
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [serviceFilter, setServiceFilter] = useState<ServiceFilter>('all');
  const [showAddService, setShowAddService] = useState(false);
  const [showAddMember, setShowAddMember] = useState(false);
  const [openingServiceId, setOpeningServiceId] = useState<number | null>(null);
  const [removingMemberId, setRemovingMemberId] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const currentUser = getCurrentUser();
  const currentUserEmail = currentUser?.email || '';

  // ─── Data loading ──────────────────────────────────────────────────────────

  const loadOrgData = async (orgId: number) => {
    try {
      const [svcs, mems, dash] = await Promise.all([
        fetchOrganizationServices(orgId),
        fetchOrganizationMembers(orgId),
        fetchOrganizationDashboard(orgId),
      ]);
      setServices(svcs);
      setMembers(mems);
      setDashboard(dash);
    } catch {
      // partial failure — keep whatever data we have
    }
  };

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [orgs, tokens] = await Promise.all([
        fetchOrganizations(),
        billingService.getTokenBalance().catch(() => ({ total: 0 })),
      ]);
      setTokenTotal((tokens as { total: number }).total ?? 0);

      // Prefer owned org; fall back to first member org
      const owned = orgs.find(o => o.owner_email === currentUserEmail);
      const selected = owned ?? (orgs.length > 0 ? orgs[0] : null);

      if (selected) {
        setOrg(selected);
        setIsOwner(selected.owner_email === currentUserEmail);
        await loadOrgData(selected.id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refresh = async () => {
    if (!org) return;
    setRefreshing(true);
    await loadOrgData(org.id);
    setRefreshing(false);
  };

  // ─── Org setup ─────────────────────────────────────────────────────────────

  const setupOrg = async () => {
    if (!orgNameInput.trim()) return;
    setSetupLoading(true);
    setSetupError(null);
    try {
      const newOrg = await createOrganization({
        name: orgNameInput.trim(),
        industry: orgIndustryInput.trim() || undefined,
      });
      setOrg(newOrg);
      setIsOwner(true);
    } catch (err) {
      setSetupError(err instanceof Error ? err.message : 'Failed to create organization');
    } finally {
      setSetupLoading(false);
    }
  };

  // ─── Service result viewing ─────────────────────────────────────────────────

  const openServiceResult = async (svc: OrgService) => {
    const canView =
      (svc.service_type === 'instant' && svc.monitoring_task_id) ||
      (svc.service_type === 'press_coverage' && svc.press_coverage_task_id);
    if (!canView) return;

    setOpeningServiceId(svc.id);
    try {
      if (svc.service_type === 'instant' && svc.monitoring_task_id) {
        const result = await monitoringService.getInstantMonitorTask(svc.monitoring_task_id);
        setInstantResult(result);
        setResultType('instant');
      } else if (svc.service_type === 'press_coverage' && svc.press_coverage_task_id) {
        const result = await monitoringService.getPressCoverageTask(svc.press_coverage_task_id);
        setInstantResult(result);
        setResultType('press-coverage');
      }
    } catch {
      // silently fail
    } finally {
      setOpeningServiceId(null);
    }
  };

  // ─── Remove member ──────────────────────────────────────────────────────────

  const removeMember = async (member: OrgMember) => {
    if (!org) return;
    setRemovingMemberId(member.id);
    try {
      await removeOrganizationMember(org.id, member.id);
      setMembers(prev => prev.filter(m => m.id !== member.id));
    } catch {
      // silently fail
    } finally {
      setRemovingMemberId(null);
    }
  };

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

  if (showSubscriptionPage) {
    return <SubscriptionPage onBack={() => setShowSubscriptionPage(false)} />;
  }

  // ─── Loading ───────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#0a0a0f] flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-[#6366f1] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // ─── Error ─────────────────────────────────────────────────────────────────

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#0a0a0f] flex items-center justify-center p-6">
        <div className="text-center space-y-4">
          <p className="text-red-500">{error}</p>
          <Button onClick={loadData} className="bg-[#6366f1] text-white hover:opacity-90">Retry</Button>
        </div>
      </div>
    );
  }

  // ─── Org Setup ─────────────────────────────────────────────────────────────

  if (!org) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#0a0a0f] flex items-center justify-center p-6">
        <div className="w-full max-w-md backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.8)] border border-slate-200 dark:border-[rgba(99,102,241,0.3)] rounded-2xl p-8 space-y-6">
          <div className="text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#6366f1] to-[#06b6d4] flex items-center justify-center mx-auto mb-4">
              <Building2 className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Set Up Your Organization</h2>
            <p className="text-slate-500 dark:text-[#9ca3af] text-sm">
              Create your organization to start adding monitoring services and team members.
            </p>
          </div>

          {setupError && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-[rgba(239,68,68,0.1)] border border-red-200 dark:border-[rgba(239,68,68,0.3)] text-red-600 dark:text-[#f87171] text-sm">
              {setupError}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-[#e0e7ff] mb-1">
                Organization Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={orgNameInput}
                onChange={e => setOrgNameInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && setupOrg()}
                placeholder="Your Company Name"
                className="w-full px-4 py-3 rounded-lg bg-slate-100 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(99,102,241,0.3)] text-slate-800 dark:text-[#e0e7ff] placeholder:text-slate-400 dark:placeholder:text-[#6b7280] focus:outline-none focus:border-[#6366f1] transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-[#e0e7ff] mb-1">
                Industry <span className="text-slate-400 text-xs">(optional)</span>
              </label>
              <input
                type="text"
                value={orgIndustryInput}
                onChange={e => setOrgIndustryInput(e.target.value)}
                placeholder="e.g. Technology, Finance, Healthcare"
                className="w-full px-4 py-3 rounded-lg bg-slate-100 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(99,102,241,0.3)] text-slate-800 dark:text-[#e0e7ff] placeholder:text-slate-400 dark:placeholder:text-[#6b7280] focus:outline-none focus:border-[#6366f1] transition-colors"
              />
            </div>
          </div>

          <Button
            onClick={setupOrg}
            disabled={!orgNameInput.trim() || setupLoading}
            className="w-full bg-gradient-to-r from-[#6366f1] to-[#06b6d4] text-white hover:opacity-90 py-3"
          >
            {setupLoading ? (
              <><RefreshCw className="w-4 h-4 mr-2 animate-spin" />Setting up...</>
            ) : (
              <><Building2 className="w-4 h-4 mr-2" />Create Organization</>
            )}
          </Button>

          <button
            onClick={onLogout}
            className="w-full text-center text-sm text-slate-400 hover:text-slate-600 dark:hover:text-[#9ca3af] transition-colors"
          >
            Sign out
          </button>
        </div>
      </div>
    );
  }

  // ─── Main Dashboard ────────────────────────────────────────────────────────

  const stats = dashboard?.stats;
  const filteredServices = serviceFilter === 'all'
    ? services
    : services.filter(s => s.service_type === serviceFilter);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0a0a0f] text-slate-800 dark:text-[#e0e7ff]">
      {/* Top Navigation */}
      <nav className="backdrop-blur-xl bg-white/90 dark:bg-[rgba(15,15,26,0.8)] border-b border-slate-200 dark:border-[rgba(99,102,241,0.3)] sticky top-0 z-30">
        <div className="px-6">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3 cursor-pointer" onClick={onBack}>
              <div className="relative w-10 h-10 rounded-lg bg-gradient-to-br from-[#6366f1] via-[#8b5cf6] to-[#06b6d4] p-[2px]">
                <div className="w-full h-full bg-white dark:bg-[#0a0a0f] rounded-lg flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-[#6366f1]" />
                </div>
              </div>
              <span className="text-xl font-semibold bg-gradient-to-r from-[#6366f1] to-[#06b6d4] bg-clip-text text-transparent">
                SMT Monitor
              </span>
              <Badge className="ml-2 bg-[rgba(99,102,241,0.2)] text-[#6366f1] border border-[rgba(99,102,241,0.4)]">
                Enterprise
              </Badge>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={toggleTheme}
                className="text-slate-500 dark:text-[#9ca3af] hover:text-[#6366f1] transition-colors p-2 hidden sm:inline-flex"
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
              <div className="flex items-center gap-2 px-3 py-2 bg-slate-100 dark:bg-[rgba(99,102,241,0.1)] border border-slate-200 dark:border-[rgba(99,102,241,0.3)] rounded-lg">
                <User className="w-4 h-4 text-[#6366f1]" />
                <span className="text-sm text-slate-800 dark:text-[#e0e7ff] hidden sm:block">{org.name}</span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={onLogout}
                title="Sign out"
                className="hover:bg-[rgba(239,68,68,0.1)] hover:text-[#ef4444]"
              >
                <LogOut className="w-5 h-5 text-slate-500 dark:text-[#9ca3af]" />
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="flex">
        {/* Left Sidebar */}
        <aside className="w-56 min-h-[calc(100vh-4rem)] bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border-r border-slate-200 dark:border-[rgba(99,102,241,0.2)] p-4 shrink-0">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-400 dark:text-[#6b7280] uppercase tracking-wider px-3 mb-3">
              Services
            </p>
            {([
              { id: 'all', label: 'All Services', icon: LayoutGrid },
              { id: 'instant', label: 'Instant Monitor', icon: Zap },
              { id: 'automated', label: 'Automated', icon: Activity },
              { id: 'press_coverage', label: 'Press Coverage', icon: Newspaper },
            ] as const).map(({ id, label, icon: Icon }) => {
              const count = id === 'all' ? services.length : services.filter(s => s.service_type === id).length;
              const isActive = activeTab === 'services' && serviceFilter === id;
              return (
                <button
                  key={id}
                  onClick={() => { setServiceFilter(id); setActiveTab('services'); }}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                    isActive
                      ? 'bg-[rgba(99,102,241,0.15)] text-[#6366f1]'
                      : 'text-slate-500 dark:text-[#9ca3af] hover:bg-[rgba(99,102,241,0.08)] hover:text-slate-800 dark:hover:text-[#e0e7ff]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="flex-1 text-left truncate">{label}</span>
                  <span className="text-xs bg-[rgba(99,102,241,0.15)] text-[#6366f1] px-1.5 py-0.5 rounded">{count}</span>
                </button>
              );
            })}

            <div className="border-t border-slate-200 dark:border-[rgba(99,102,241,0.2)] my-4" />
            <p className="text-xs font-semibold text-slate-400 dark:text-[#6b7280] uppercase tracking-wider px-3 mb-3">
              Enterprise
            </p>

            <button
              onClick={() => setActiveTab('team')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                activeTab === 'team'
                  ? 'bg-[rgba(99,102,241,0.15)] text-[#6366f1]'
                  : 'text-slate-500 dark:text-[#9ca3af] hover:bg-[rgba(99,102,241,0.08)] hover:text-slate-800 dark:hover:text-[#e0e7ff]'
              }`}
            >
              <Users className="w-4 h-4 shrink-0" />
              <span className="flex-1 text-left">Team Members</span>
              <span className="text-xs bg-[rgba(99,102,241,0.15)] text-[#6366f1] px-1.5 py-0.5 rounded">{members.length}</span>
            </button>

            <button
              onClick={() => setActiveTab('overview')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                activeTab === 'overview'
                  ? 'bg-[rgba(99,102,241,0.15)] text-[#6366f1]'
                  : 'text-slate-500 dark:text-[#9ca3af] hover:bg-[rgba(99,102,241,0.08)] hover:text-slate-800 dark:hover:text-[#e0e7ff]'
              }`}
            >
              <Building2 className="w-4 h-4 shrink-0" />
              Organization
            </button>

            <button
              onClick={() => setShowSubscriptionPage(true)}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-500 dark:text-[#9ca3af] hover:bg-[rgba(99,102,241,0.08)] hover:text-slate-800 dark:hover:text-[#e0e7ff] transition-colors"
            >
              <CreditCard className="w-4 h-4 shrink-0" />
              <span className="flex-1 text-left">Billing & Plans</span>
              {tokenTotal > 0 && (
                <span className="text-xs bg-[rgba(6,182,212,0.15)] text-[#06b6d4] px-1.5 py-0.5 rounded">{tokenTotal}</span>
              )}
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 min-w-0">
          {/* Page Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{org.name}</h1>
              <p className="text-slate-500 dark:text-[#9ca3af] text-sm mt-1">
                {org.industry ? `${org.industry} • ` : ''}
                {isOwner ? 'Organization Owner' : 'Organization Member'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={refresh}
                disabled={refreshing}
                title="Refresh"
                className="hover:bg-[rgba(99,102,241,0.1)]"
              >
                <RefreshCw className={`w-4 h-4 text-slate-500 dark:text-[#9ca3af] ${refreshing ? 'animate-spin' : ''}`} />
              </Button>
              {isOwner && (
                <Button
                  onClick={() => setShowAddService(true)}
                  className="bg-gradient-to-r from-[#6366f1] to-[#06b6d4] text-white hover:opacity-90"
                >
                  <Plus className="mr-2 w-4 h-4" />
                  Add Service
                </Button>
              )}
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mb-6 bg-slate-100 dark:bg-[rgba(15,15,26,0.6)] p-1 rounded-lg w-fit">
            {(['overview', 'services', 'team'] as ActiveTab[]).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors capitalize ${
                  activeTab === tab
                    ? 'bg-white dark:bg-[rgba(99,102,241,0.2)] text-[#6366f1] shadow-sm'
                    : 'text-slate-500 dark:text-[#9ca3af] hover:text-slate-800 dark:hover:text-[#e0e7ff]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* ── Overview Tab ─────────────────────────────────────────────── */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Stats */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {([
                  { label: 'Total Services', value: stats?.total_services ?? services.length, icon: Activity, color: '#6366f1' },
                  { label: 'Active Services', value: stats?.active_services ?? 0, icon: TrendingUp, color: '#06b6d4' },
                  { label: 'Team Members', value: stats?.total_members ?? members.length, icon: Users, color: '#8b5cf6' },
                  { label: 'Total Mentions', value: stats?.total_mentions ?? 0, icon: Zap, color: '#10b981' },
                ] as const).map(({ label, value, icon: Icon, color }) => (
                  <div
                    key={label}
                    className="bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(99,102,241,0.2)] rounded-xl p-4"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-xs text-slate-500 dark:text-[#9ca3af]">{label}</p>
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${color}22` }}>
                        <Icon className="w-4 h-4" style={{ color }} />
                      </div>
                    </div>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
                  </div>
                ))}
              </div>

              {/* Sentiment Overview */}
              {stats && stats.total_mentions > 0 && (
                <div className="bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(99,102,241,0.2)] rounded-xl p-5">
                  <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Sentiment Overview</h3>
                  <div className="grid grid-cols-3 gap-6">
                    {[
                      { label: 'Positive', value: stats.positive_mentions, color: '#10b981' },
                      { label: 'Neutral', value: stats.neutral_mentions, color: '#6b7280' },
                      { label: 'Negative', value: stats.negative_mentions, color: '#ef4444' },
                    ].map(({ label, value, color }) => (
                      <div key={label} className="text-center">
                        <div className="text-2xl font-bold" style={{ color }}>{value}</div>
                        <div className="text-xs text-slate-500 dark:text-[#9ca3af] mt-1">{label}</div>
                        <div className="mt-2 h-1.5 rounded-full bg-slate-200 dark:bg-[rgba(255,255,255,0.1)] overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              background: color,
                              width: `${stats.total_mentions > 0 ? Math.round((value / stats.total_mentions) * 100) : 0}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recent Mentions */}
              {dashboard?.recent_mentions && dashboard.recent_mentions.length > 0 && (
                <div className="bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(99,102,241,0.2)] rounded-xl p-5">
                  <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Recent Mentions</h3>
                  <div className="space-y-3">
                    {dashboard.recent_mentions.slice(0, 6).map(mention => (
                      <div key={mention.id} className="flex items-start gap-3 p-3 bg-slate-50 dark:bg-[rgba(99,102,241,0.05)] rounded-lg">
                        <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                          mention.sentiment === 'positive' ? 'bg-green-500' :
                          mention.sentiment === 'negative' ? 'bg-red-500' : 'bg-gray-400'
                        }`} />
                        <div className="flex-1 min-w-0">
                          <a
                            href={mention.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm font-medium text-slate-800 dark:text-[#e0e7ff] hover:text-[#6366f1] truncate block"
                          >
                            {mention.title}
                          </a>
                          <p className="text-xs text-slate-500 dark:text-[#9ca3af] mt-0.5">
                            {mention.source_domain} • {mention.service_name}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Empty state */}
              {services.length === 0 && (
                <div className="text-center py-12 bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(99,102,241,0.2)] rounded-xl">
                  <Activity className="w-12 h-12 text-slate-300 dark:text-[#374151] mx-auto mb-4" />
                  <p className="text-slate-500 dark:text-[#9ca3af] mb-4">
                    {isOwner
                      ? 'No monitoring services yet. Add your first service to get started.'
                      : 'No monitoring services have been added to this organization yet.'}
                  </p>
                  {isOwner && (
                    <Button
                      onClick={() => setShowAddService(true)}
                      className="bg-gradient-to-r from-[#6366f1] to-[#06b6d4] text-white hover:opacity-90"
                    >
                      <Plus className="mr-2 w-4 h-4" />
                      Add Service
                    </Button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ── Services Tab ──────────────────────────────────────────────── */}
          {activeTab === 'services' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Badge className="bg-[rgba(99,102,241,0.15)] text-[#6366f1] border-[rgba(99,102,241,0.3)]">
                  {filteredServices.length} service{filteredServices.length !== 1 ? 's' : ''}
                </Badge>
                {isOwner && (
                  <Button
                    onClick={() => setShowAddService(true)}
                    size="sm"
                    className="bg-gradient-to-r from-[#6366f1] to-[#06b6d4] text-white hover:opacity-90"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Add Service
                  </Button>
                )}
              </div>

              {filteredServices.length === 0 ? (
                <div className="text-center py-12 bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(99,102,241,0.2)] rounded-xl">
                  <Activity className="w-12 h-12 text-slate-300 dark:text-[#374151] mx-auto mb-3" />
                  <p className="text-slate-400 dark:text-[#6b7280]">
                    {serviceFilter === 'all' ? 'No services yet.' : `No ${serviceFilter.replace('_', ' ')} services.`}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredServices.map(svc => {
                    const canView =
                      (svc.service_type === 'instant' && !!svc.monitoring_task_id) ||
                      (svc.service_type === 'press_coverage' && !!svc.press_coverage_task_id);
                    return (
                      <div
                        key={svc.id}
                        onClick={canView ? () => openServiceResult(svc) : undefined}
                        className={`flex items-center justify-between p-4 bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(99,102,241,0.2)] rounded-xl transition-all ${
                          canView ? 'cursor-pointer hover:border-[#6366f1] hover:shadow-[0_0_20px_rgba(99,102,241,0.1)]' : ''
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <ServiceTypeIcon type={svc.service_type} />
                          <div className="min-w-0">
                            <p className="font-medium text-slate-900 dark:text-white text-sm truncate">{svc.name}</p>
                            <p className="text-xs text-slate-500 dark:text-[#9ca3af] truncate">{svc.primary_context}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          {openingServiceId === svc.id ? (
                            <RefreshCw className="w-4 h-4 text-[#6366f1] animate-spin" />
                          ) : (
                            <>
                              <div className="text-right hidden sm:block">
                                <p className="text-sm font-medium text-slate-900 dark:text-white">
                                  {svc.total_mentions} mentions
                                </p>
                                <p className="text-xs text-slate-500 dark:text-[#9ca3af]">
                                  {new Date(svc.created_at).toLocaleDateString()}
                                </p>
                              </div>
                              <Badge className={statusBadgeClass(svc.status)}>{svc.status}</Badge>
                              {canView && <ChevronRight className="w-4 h-4 text-slate-400" />}
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ── Team Tab ──────────────────────────────────────────────────── */}
          {activeTab === 'team' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Badge className="bg-[rgba(99,102,241,0.15)] text-[#6366f1] border-[rgba(99,102,241,0.3)]">
                  {members.length} member{members.length !== 1 ? 's' : ''}
                </Badge>
                {isOwner && (
                  <Button
                    onClick={() => setShowAddMember(true)}
                    size="sm"
                    className="bg-gradient-to-r from-[#6366f1] to-[#06b6d4] text-white hover:opacity-90"
                  >
                    <UserPlus className="w-4 h-4 mr-1" />
                    Add Member
                  </Button>
                )}
              </div>

              {members.length === 0 ? (
                <div className="text-center py-12 bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(99,102,241,0.2)] rounded-xl">
                  <Users className="w-12 h-12 text-slate-300 dark:text-[#374151] mx-auto mb-3" />
                  <p className="text-slate-400 dark:text-[#6b7280]">
                    {isOwner ? 'No team members yet. Invite your team to collaborate.' : 'No team members in this organization.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {members.map(member => (
                    <div
                      key={member.id}
                      className="flex items-center justify-between p-4 bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(99,102,241,0.2)] rounded-xl"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] flex items-center justify-center shrink-0">
                          <span className="text-white text-sm font-semibold">
                            {(member.name || member.email).charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-slate-900 dark:text-white text-sm truncate">
                            {member.name || member.email}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-[#9ca3af] truncate">{member.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge className={
                          member.role === 'admin'
                            ? 'bg-[rgba(99,102,241,0.15)] text-[#6366f1] border-[rgba(99,102,241,0.3)]'
                            : 'bg-slate-100 dark:bg-[rgba(107,114,128,0.1)] text-slate-500 dark:text-[#9ca3af]'
                        }>
                          {member.role}
                        </Badge>
                        <Badge className={
                          member.is_accepted
                            ? 'bg-[rgba(16,185,129,0.1)] text-[#10b981] border-[rgba(16,185,129,0.3)]'
                            : 'bg-[rgba(245,158,11,0.1)] text-[#f59e0b] border-[rgba(245,158,11,0.3)]'
                        }>
                          {member.is_accepted ? 'Active' : 'Pending'}
                        </Badge>
                        {isOwner && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeMember(member)}
                            disabled={removingMemberId === member.id}
                            className="hover:bg-[rgba(239,68,68,0.1)] hover:text-[#ef4444] w-8 h-8"
                          >
                            {removingMemberId === member.id
                              ? <RefreshCw className="w-3 h-3 animate-spin" />
                              : <Trash2 className="w-3 h-3" />
                            }
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Modals */}
      {showAddService && (
        <AddOrgServiceModal
          orgId={org.id}
          orgName={org.name}
          onClose={() => setShowAddService(false)}
          onCreated={() => {
            setShowAddService(false);
            loadOrgData(org.id);
          }}
        />
      )}
      {showAddMember && (
        <AddMemberModal
          orgId={org.id}
          orgName={org.name}
          onClose={() => setShowAddMember(false)}
          onAdded={() => {
            setShowAddMember(false);
            fetchOrganizationMembers(org.id).then(setMembers).catch(() => null);
          }}
        />
      )}
    </div>
  );
}

// ─── Sub-components ────────────────────────────────────────────────────────────

function ServiceTypeIcon({ type }: { type: OrgService['service_type'] }) {
  if (type === 'instant') {
    return (
      <div className="w-9 h-9 rounded-lg bg-[rgba(6,182,212,0.15)] flex items-center justify-center shrink-0">
        <Zap className="w-4 h-4 text-[#06b6d4]" />
      </div>
    );
  }
  if (type === 'press_coverage') {
    return (
      <div className="w-9 h-9 rounded-lg bg-[rgba(139,92,246,0.15)] flex items-center justify-center shrink-0">
        <Newspaper className="w-4 h-4 text-[#8b5cf6]" />
      </div>
    );
  }
  return (
    <div className="w-9 h-9 rounded-lg bg-[rgba(99,102,241,0.15)] flex items-center justify-center shrink-0">
      <Activity className="w-4 h-4 text-[#6366f1]" />
    </div>
  );
}

function statusBadgeClass(status: string): string {
  switch (status.toLowerCase()) {
    case 'active':    return 'bg-[rgba(16,185,129,0.1)] text-[#10b981] border-[rgba(16,185,129,0.3)]';
    case 'completed': return 'bg-[rgba(99,102,241,0.1)] text-[#6366f1] border-[rgba(99,102,241,0.3)]';
    case 'pending':   return 'bg-[rgba(245,158,11,0.1)] text-[#f59e0b] border-[rgba(245,158,11,0.3)]';
    case 'failed':    return 'bg-[rgba(239,68,68,0.1)] text-[#ef4444] border-[rgba(239,68,68,0.3)]';
    default:          return 'bg-slate-100 dark:bg-[rgba(107,114,128,0.1)] text-slate-500 dark:text-[#9ca3af]';
  }
}
