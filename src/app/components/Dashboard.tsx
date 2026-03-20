import { useState, useRef, useEffect, useCallback } from 'react';
import { BarChart3, Plus, Settings, LogOut, Search, Bell, User, TrendingUp, AlertCircle, Activity, Zap, Newspaper, Clock, LayoutGrid, Sun, Moon, CreditCard, Loader2, Coins } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import CreateServiceModal from './CreateServiceModal';
import SubscriptionServiceModal from './SubscriptionServiceModal';
import BillingTypeSelector from './BillingTypeSelector';
import ServiceDetailView from './ServiceDetailView';
import ActiveServicesPage, { MonitoringModeFilter } from './ActiveServicesPage';
import NewMonitoringModal from './NewMonitoringModal';
import SubscriptionPage from './SubscriptionPage';
import BillingRecordsPage from './BillingRecordsPage';
import InstantMonitorResultsPage from './InstantMonitorResultsPage';
import PressCoverageReportPage from './PressCoverageReportPage';
import InstantMonitorReportPage from './InstantMonitorReportPage';
import { billingService } from '../../services/billing.service';
import { useCurrentUser, useServices, useAlerts, useApiDashboardStats, DashboardTask } from '../../hooks/useMonitoring';
import { MonitoringService, BudgetType } from '../../lib/types';
import { monitoringService, InstantMonitorResult } from '../../services/monitoring.service';
import { useTheme } from '../../contexts/ThemeContext';
import { tokenManager } from '../../services/api.config';

interface DashboardProps {
  userType: 'individual' | 'enterprise' | 'agency';
  onBack: () => void;
  onLogout: () => void;
}

type BillingType = 'subscription' | 'pay-as-you-use';

export default function Dashboard({ userType, onBack, onLogout }: DashboardProps) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const [showBillingSelector, setShowBillingSelector] = useState(false);
  const [showNewMonitoringModal, setShowNewMonitoringModal] = useState(false);
  const [showSubscriptionPage, setShowSubscriptionPage] = useState(false);
  const [showBillingRecordsPage, setShowBillingRecordsPage] = useState(false);
  const [instantResult, setInstantResult] = useState<{ result: InstantMonitorResult; type: 'instant' | 'press-coverage' } | null>(null);
  const [pressReport, setPressReport] = useState<InstantMonitorResult | null>(null);
  const [instantReport, setInstantReport] = useState<InstantMonitorResult | null>(null);
  const [openingTaskId, setOpeningTaskId] = useState<number | null>(null);
  const [taskOpenError, setTaskOpenError] = useState<string | null>(null);
  const [subscriptionAlert, setSubscriptionAlert] = useState<string | null>(null);
  const [checkingSubscription, setCheckingSubscription] = useState(false);
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [selectedMode, setSelectedMode] = useState<MonitoringModeFilter | null>(null);
  const [billingType, setBillingType] = useState<BillingType>('pay-as-you-use');
  const [showReportModal, setShowReportModal] = useState(false);
  const [tokenTotal, setTokenTotal] = useState<number | null>(null);
  const servicesRef = useRef<HTMLDivElement>(null);
  const { user } = useCurrentUser();
  const { services, createService, loading } = useServices(user?.id);
  const { alerts, unreadCount } = useAlerts(user?.id);
  const apiStats = useApiDashboardStats();
  const { theme, toggleTheme } = useTheme();

  const refreshTokenBalance = useCallback(() => {
    billingService.getTokenBalance()
      .then(bal => setTokenTotal(bal.total))
      .catch(() => {});
  }, []);

  useEffect(() => { refreshTokenBalance(); }, [refreshTokenBalance]);

  const handleStatCardClick = (mode: MonitoringModeFilter) => {
    setSelectedMode(mode);
  };

  const handleOpenTask = useCallback(async (task: DashboardTask | { id: number; monitoring_mode: string }) => {
    const mode = task.monitoring_mode;
    if (mode === 'automated') {
      // Automated monitors don't have a "results" page — just stay on the list
      return;
    }
    setOpeningTaskId(task.id);
    setTaskOpenError(null);
    try {
      const full = mode === 'press-coverage'
        ? await monitoringService.getPressCoverageTask(task.id)
        : await monitoringService.getInstantMonitorTask(task.id);
      setInstantResult({
        result: full,
        type: mode as 'instant' | 'press-coverage',
      });
    } catch (err) {
      setTaskOpenError((err as Error).message || 'Failed to load results');
    } finally {
      setOpeningTaskId(null);
    }
  }, []);

  const handleNewMonitoringClick = async () => {
    if (userType !== 'individual') {
      return;
    }
    setCheckingSubscription(true);
    try {
      const { has_active_subscription } = await billingService.getActiveSubscription();
      if (has_active_subscription) {
        setShowNewMonitoringModal(true);
      } else {
        setSubscriptionAlert('You need an active subscription to create a monitoring service. Choose a plan to get started.');
        setShowSubscriptionPage(true);
      }
    } catch {
      // If check fails, fall through to modal anyway
      setShowNewMonitoringModal(true);
    } finally {
      setCheckingSubscription(false);
    }
  };

  // Pick up to 1 task per mode from the API dashboard data
  const latestByMode = (['instant', 'press-coverage', 'automated'] as const)
    .map(mode => apiStats.recentTasks.find(t => t.monitoring_mode === mode))
    .filter((t): t is DashboardTask => t !== undefined);

  const handleBillingTypeSelect = (type: BillingType) => {
    setBillingType(type);
    setShowBillingSelector(false);
    if (type === 'subscription') {
      setShowSubscriptionModal(true);
    } else {
      setShowCreateModal(true);
    }
  };

  const handleCreateService = (serviceData: any) => {
    if (!user) return;

    const newService: MonitoringService = {
      id: `service_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId: user.id,
      name: serviceData.name,
      description: serviceData.description,
      keywords: serviceData.keywords,
      status: 'active',
      budgetType: serviceData.budgetType as BudgetType,
      budgetAmount: serviceData.budget,
      spent: 0,
      duration: serviceData.duration,
      startDate: new Date(serviceData.startDate),
      endDate: serviceData.endDate ? new Date(serviceData.endDate) : undefined,
      createdAt: new Date(),
      mentions: 0,
      sentiment: { positive: 0, neutral: 0, negative: 0 }
    };

    createService(newService);
    setShowCreateModal(false);
  };

  if (pressReport) {
    return (
      <PressCoverageReportPage
        result={pressReport}
        onBack={() => setPressReport(null)}
      />
    );
  }

  if (instantReport) {
    return (
      <InstantMonitorReportPage
        result={instantReport}
        onBack={() => setInstantReport(null)}
      />
    );
  }

  if (instantResult) {
    return (
      <InstantMonitorResultsPage
        result={instantResult.result}
        monitoringType={instantResult.type}
        onBack={() => setInstantResult(null)}
        onGenerateReport={
          instantResult.type === 'press-coverage'
            ? (r) => { setInstantResult(null); setPressReport(r); }
            : (r) => { setInstantResult(null); setInstantReport(r); }
        }
      />
    );
  }

  if (showBillingRecordsPage) {
    return (
      <BillingRecordsPage
        onBack={() => setShowBillingRecordsPage(false)}
      />
    );
  }

  if (showSubscriptionPage) {
    return (
      <SubscriptionPage
        onBack={() => { setShowSubscriptionPage(false); setSubscriptionAlert(null); }}
        alertMessage={subscriptionAlert ?? undefined}
        userType={userType}
        onViewBillingRecords={() => {
          setShowSubscriptionPage(false);
          setShowBillingRecordsPage(true);
        }}
      />
    );
  }

  if (selectedMode) {
    return (
      <ActiveServicesPage
        mode={selectedMode}
        onBack={() => setSelectedMode(null)}
        onOpenTask={(taskId, taskMode) =>
          handleOpenTask({ id: taskId, monitoring_mode: taskMode })
        }
        onGenerateReport={async (taskId) => {
          try {
            const full = await monitoringService.getPressCoverageTask(taskId);
            setPressReport(full);
            setSelectedMode(null);
          } catch { /* swallow — task not ready */ }
        }}
      />
    );
  }

  if (selectedService) {
    const service = services.find(s => s.id === selectedService);
    if (service) {
      return (
        <ServiceDetailView
          service={service}
          onBack={() => setSelectedService(null)}
        />
      );
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0a0a0f] text-slate-800 dark:text-[#e0e7ff]">
      {/* Animated Background */}
      <div className="fixed inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(0,240,255,0.08),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(168,85,247,0.08),transparent_50%)]" />
      </div>

      <div className="relative z-10">
        {/* Top Navigation */}
        <nav className="backdrop-blur-xl bg-white/90 dark:bg-[rgba(15,15,26,0.8)] border-b border-slate-200 dark:border-[rgba(0,240,255,0.2)]">
          <div className="px-6">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-3 cursor-pointer" onClick={onBack}>
                  <div className="relative w-10 h-10 rounded-lg bg-gradient-to-br from-[#00f0ff] via-[#a855f7] to-[#ec4899] p-[2px]">
                    <div className="w-full h-full bg-white dark:bg-[#0a0a0f] rounded-lg flex items-center justify-center">
                      <BarChart3 className="w-5 h-5 text-[#00f0ff]" />
                    </div>
                  </div>
                  <span className="text-xl font-semibold bg-gradient-to-r from-[#00f0ff] to-[#a855f7] bg-clip-text text-transparent">SMT Monitor</span>
                </div>
                <div className="hidden md:flex items-center gap-2">
                  <Button variant="ghost" size="sm" onClick={() => setShowReportModal(true)} className="text-slate-500 dark:text-[#9ca3af] hover:text-[#00f0ff] hover:bg-[rgba(0,240,255,0.1)]">Reports</Button>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="relative hidden sm:block">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 dark:text-[#6b7280] w-4 h-4" />
                  <Input
                    placeholder="Search services..."
                    className="pl-10 w-48 lg:w-64 bg-slate-100 dark:bg-[rgba(15,15,26,0.6)] border-slate-200 dark:border-[rgba(0,240,255,0.2)] text-slate-800 dark:text-[#e0e7ff] placeholder:text-slate-400 dark:placeholder:text-[#6b7280] focus:border-[#00f0ff]"
                  />
                </div>
                <div className="relative">
                  <Button variant="ghost" size="icon" className="hover:bg-[rgba(0,240,255,0.1)] relative">
                    <Bell className="w-5 h-5 text-slate-500 dark:text-[#9ca3af]" />
                    {unreadCount > 0 && (
                      <div className="absolute top-1 right-1 w-2 h-2 bg-[#ec4899] rounded-full shadow-[0_0_10px_rgba(236,72,153,0.8)]" />
                    )}
                  </Button>
                </div>
                {/* Token balance pill */}
                {tokenTotal !== null && (
                  <button
                    onClick={() => setShowSubscriptionPage(true)}
                    title="Token balance — click to manage"
                    className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[rgba(245,158,11,0.12)] border border-[rgba(245,158,11,0.35)] hover:border-[rgba(245,158,11,0.6)] hover:bg-[rgba(245,158,11,0.2)] transition-all"
                  >
                    <Coins className="w-3.5 h-3.5 text-[#f59e0b]" />
                    <span className="text-xs font-semibold text-[#f59e0b]">{tokenTotal}</span>
                  </button>
                )}
                <Button variant="ghost" size="icon" className="hover:bg-[rgba(0,240,255,0.1)] hidden sm:inline-flex">
                  <Settings className="w-5 h-5 text-slate-500 dark:text-[#9ca3af]" />
                </Button>
                <button
                  onClick={toggleTheme}
                  className="text-slate-500 dark:text-[#9ca3af] hover:text-[#00f0ff] transition-colors p-2 hidden sm:inline-flex"
                  aria-label="Toggle theme"
                >
                  {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </button>
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#00f0ff] to-[#a855f7] flex items-center justify-center cursor-pointer hover:shadow-[0_0_12px_rgba(0,240,255,0.4)] transition-all">
                  <User className="w-5 h-5 text-[#0a0a0f]" />
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onLogout}
                  title="Sign out"
                  className="hover:bg-[rgba(236,72,153,0.1)] hover:text-[#ec4899]"
                >
                  <LogOut className="w-5 h-5 text-slate-500 dark:text-[#9ca3af]" />
                </Button>
              </div>
            </div>
          </div>
        </nav>

        <div className="flex">
          {/* Left Sidebar Navigation */}
          <aside className="hidden lg:block w-64 border-r border-slate-200 dark:border-[rgba(0,240,255,0.2)] backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] min-h-[calc(100vh-4rem)]">
            <div className="p-6">
              <h3 className="text-sm uppercase tracking-wider text-slate-500 dark:text-[#9ca3af] mb-4">Service Types</h3>
              <nav className="space-y-2">
                <NavItem
                  icon={<LayoutGrid className="w-5 h-5" />}
                  label="All Services"
                  count={apiStats.totalActiveServices}
                  active={!selectedMode}
                  onClick={() => setSelectedMode(null)}
                  color="from-[#00f0ff] to-[#0891b2]"
                />
                <NavItem
                  icon={<Zap className="w-5 h-5" />}
                  label="Instant Monitor"
                  count={apiStats.instantMonitors}
                  active={selectedMode === 'instant'}
                  onClick={() => setSelectedMode('instant')}
                  color="from-[#f59e0b] to-[#d97706]"
                />
                <NavItem
                  icon={<Clock className="w-5 h-5" />}
                  label="Automated Monitoring"
                  count={apiStats.automatedMonitors}
                  active={selectedMode === 'automated'}
                  onClick={() => setSelectedMode('automated')}
                  color="from-[#00f0ff] to-[#0891b2]"
                />
                <NavItem
                  icon={<Newspaper className="w-5 h-5" />}
                  label="Press Coverage"
                  count={apiStats.pressCoverage}
                  active={selectedMode === 'press-coverage'}
                  onClick={() => setSelectedMode('press-coverage')}
                  color="from-[#a855f7] to-[#7c3aed]"
                />
              </nav>

              {userType === 'individual' && (
                <div className="mt-6 pt-6 border-t border-slate-200 dark:border-[rgba(0,240,255,0.15)]">
                  <button
                    onClick={() => setShowSubscriptionPage(true)}
                    className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-[rgba(168,85,247,0.1)] border border-transparent hover:border-[rgba(168,85,247,0.3)] transition-all text-left"
                  >
                    <CreditCard className="w-5 h-5 text-[#a855f7] shrink-0" />
                    <span className="text-sm font-medium text-slate-500 dark:text-[#9ca3af]">Billing & Subscription</span>
                  </button>

                </div>
              )}
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-1">
        <div className="p-6 max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-2">
              <div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl mb-2 bg-gradient-to-r from-[#e0e7ff] to-[#00f0ff] bg-clip-text text-transparent font-bold">Welcome back{user?.name ? `, ${user.name}` : ''}</h1>
                <p className="text-slate-500 dark:text-[#9ca3af] text-sm sm:text-base">Monitor and analyze your brand's online presence</p>
              </div>
              <Button
                onClick={handleNewMonitoringClick}
                disabled={checkingSubscription}
                className="bg-gradient-to-r from-[#00f0ff] to-[#a855f7] text-[#0a0a0f] hover:shadow-[0_0_30px_rgba(0,240,255,0.5)] transition-all w-full sm:w-auto disabled:opacity-70"
              >
                {checkingSubscription
                  ? <Loader2 className="w-4 h-4 animate-spin" />
                  : <><Plus className="w-4 h-4 mr-2" /><span className="hidden sm:inline">New Monitoring Service</span><span className="sm:hidden">New Service</span></>
                }
              </Button>
            </div>
          </div>

          {/* Stats Overview */}
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <FuturisticStatCard
              label="Total Active Services"
              value={apiStats.loading ? '—' : apiStats.totalActiveServices.toString()}
              icon={<TrendingUp className="w-6 h-6" />}
              trend="currently running"
              color="from-[#00f0ff] to-[#0891b2]"
              iconColor="text-[#00f0ff]"
            />
            <FuturisticStatCard
              label="Instant Monitors"
              value={apiStats.loading ? '—' : apiStats.instantMonitors.toString()}
              icon={<Zap className="w-6 h-6" />}
              trend="active instant services"
              color="from-[#f59e0b] to-[#d97706]"
              iconColor="text-[#f59e0b]"
              onClick={() => handleStatCardClick('instant')}
            />
            <FuturisticStatCard
              label="Press Coverage"
              value={apiStats.loading ? '—' : apiStats.pressCoverage.toString()}
              icon={<Newspaper className="w-6 h-6" />}
              trend="Active press services"
              color="from-[#a855f7] to-[#7c3aed]"
              iconColor="text-[#a855f7]"
              onClick={() => handleStatCardClick('press-coverage')}
            />
            <FuturisticStatCard
              label="Automated Monitors"
              value={apiStats.loading ? '—' : apiStats.automatedMonitors.toString()}
              icon={<Activity className="w-6 h-6" />}
              trend="Active automated services"
              color="from-[#10b981] to-[#059669]"
              iconColor="text-[#10b981]"
              onClick={() => handleStatCardClick('automated')}
            />
          </div>

          {/* Services Grid */}
          <div className="mb-8" ref={servicesRef}>
            <h2 className="text-2xl mb-4 text-slate-800 dark:text-[#e0e7ff]">Your Monitoring Services</h2>
            {taskOpenError && (
              <div className="mb-4 flex items-center gap-2 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-500/30 text-red-600 dark:text-red-400 text-sm">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {taskOpenError}
                <button className="ml-auto text-xs underline" onClick={() => setTaskOpenError(null)}>dismiss</button>
              </div>
            )}
            {apiStats.loading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.1)] rounded-xl p-6 animate-pulse">
                    <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded mb-3 w-3/4" />
                    <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded mb-2 w-1/2" />
                    <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-2/3" />
                  </div>
                ))}
              </div>
            ) : latestByMode.length === 0 ? (
              <div className="text-center py-12 backdrop-blur-xl bg-white/60 dark:bg-[rgba(15,15,26,0.4)] border border-dashed border-slate-300 dark:border-[rgba(0,240,255,0.15)] rounded-xl">
                <p className="text-slate-500 dark:text-[#9ca3af]">No monitoring services yet.</p>
                <p className="text-sm text-slate-400 dark:text-[#6b7280] mt-1">
                  Click <span className="text-[#00f0ff]">New Monitoring Service</span> to get started.
                </p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {latestByMode.map(task => (
                  <ApiServiceCard
                    key={`${task.monitoring_mode}-${task.id}`}
                    task={task}
                    onOpen={handleOpenTask}
                    opening={openingTaskId === task.id}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
          </div>
        </div>
      </div>

      {showCreateModal && (
        <CreateServiceModal
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreateService}
        />
      )}
      {showSubscriptionModal && (
        <SubscriptionServiceModal
          onClose={() => setShowSubscriptionModal(false)}
          onSubmit={handleCreateService}
        />
      )}
      {showBillingSelector && (
        <BillingTypeSelector
          onClose={() => setShowBillingSelector(false)}
          onSelectType={handleBillingTypeSelect}
        />
      )}
      {showNewMonitoringModal && (
        <NewMonitoringModal
          onClose={() => setShowNewMonitoringModal(false)}
          onViewResults={(result, type) => {
            setShowNewMonitoringModal(false);
            setInstantResult({ result, type });
            refreshTokenBalance();
            apiStats.refresh();
          }}
        />
      )}
      {showReportModal && (
        <ActivityReportModal onClose={() => setShowReportModal(false)} />
      )}
    </div>
  );
}

function ActivityReportModal({ onClose }: { onClose: () => void }) {
  const today = new Date().toISOString().split('T')[0];
  const firstOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
  const [startDate, setStartDate] = useState(firstOfMonth);
  const [endDate, setEndDate] = useState(today);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const token = tokenManager.getAccessToken();
      const params = new URLSearchParams({ start_date: startDate, end_date: endDate });
      const res = await fetch(`/api/individual/activity-report/?${params}`, {
        headers: token ? { 'X-Session-Token': token } : {},
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Request failed (${res.status})`);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `activity_report_${startDate}_${endDate}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
      onClose();
    } catch (err) {
      setError((err as Error).message || 'Failed to download report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md backdrop-blur-xl bg-white dark:bg-[rgba(15,15,26,0.95)] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] rounded-2xl p-6 shadow-2xl">
        <h2 className="text-xl font-bold mb-1 bg-gradient-to-r from-[#00f0ff] to-[#a855f7] bg-clip-text text-transparent">Activity Report</h2>
        <p className="text-sm text-slate-500 dark:text-[#9ca3af] mb-6">Select a date range to download your activity report as an Excel file.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-600 dark:text-[#9ca3af] mb-1">Start Date</label>
            <input
              type="date"
              value={startDate}
              max={endDate}
              onChange={e => setStartDate(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[rgba(0,240,255,0.05)] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] text-slate-800 dark:text-[#e0e7ff] focus:outline-none focus:border-[#00f0ff]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 dark:text-[#9ca3af] mb-1">End Date</label>
            <input
              type="date"
              value={endDate}
              min={startDate}
              onChange={e => setEndDate(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[rgba(0,240,255,0.05)] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] text-slate-800 dark:text-[#e0e7ff] focus:outline-none focus:border-[#00f0ff]"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-500/30 text-red-600 dark:text-red-400 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 rounded-lg border border-slate-200 dark:border-[rgba(0,240,255,0.2)] text-slate-500 dark:text-[#9ca3af] hover:bg-slate-50 dark:hover:bg-[rgba(0,240,255,0.05)] transition-colors text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2 rounded-lg bg-gradient-to-r from-[#00f0ff] to-[#a855f7] text-[#0a0a0f] font-semibold hover:shadow-[0_0_20px_rgba(0,240,255,0.4)] transition-all disabled:opacity-70 text-sm flex items-center justify-center gap-2"
            >
              {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Downloading…</> : 'Download Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const MODE_CONFIG = {
  instant:         { icon: <Zap className="w-3 h-3" />,      label: 'Instant',        color: 'from-[#f59e0b] to-[#d97706]', textColor: 'text-[#f59e0b]' },
  automated:       { icon: <Clock className="w-3 h-3" />,     label: 'Automated',      color: 'from-[#00f0ff] to-[#0891b2]', textColor: 'text-[#00f0ff]' },
  'press-coverage':{ icon: <Newspaper className="w-3 h-3" />, label: 'Press Coverage', color: 'from-[#a855f7] to-[#7c3aed]', textColor: 'text-[#a855f7]' },
} as const;

function ApiServiceCard({ task, onOpen, opening }: {
  task: DashboardTask;
  onOpen: (task: DashboardTask) => void;
  opening?: boolean;
}) {
  const modeConfig = MODE_CONFIG[task.monitoring_mode as keyof typeof MODE_CONFIG];
  const statusColor = task.status === 'completed' ? 'text-[#10b981] border-[rgba(16,185,129,0.3)] bg-[rgba(16,185,129,0.1)]'
    : task.status === 'running'   ? 'text-[#00f0ff] border-[rgba(0,240,255,0.3)] bg-[rgba(0,240,255,0.1)]'
    : task.status === 'failed'    ? 'text-red-400 border-red-400/30 bg-red-400/10'
    : task.status === 'active'    ? 'text-[#10b981] border-[rgba(16,185,129,0.3)] bg-[rgba(16,185,129,0.1)]'
    : 'text-slate-400 border-slate-300 bg-slate-100 dark:bg-slate-700/20';

  return (
    <div
      className="relative group cursor-pointer"
      onClick={() => !opening && onOpen(task)}
      role="button"
      tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && !opening && onOpen(task)}
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${modeConfig?.color ?? 'from-[#00f0ff] to-[#a855f7]'} opacity-0 group-hover:opacity-5 transition-opacity blur-xl rounded-xl`} />
      <div className={`relative backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] rounded-xl p-5 hover:border-slate-300 dark:hover:border-[rgba(0,240,255,0.4)] hover:shadow-md transition-all h-full flex flex-col gap-3 ${
        opening ? 'opacity-70 pointer-events-none' : ''
      }`}>

        {/* Title row */}
        <div className="flex justify-between items-start gap-2">
          <h3 className="font-semibold text-slate-800 dark:text-[#e0e7ff] flex-1 mr-1 line-clamp-2 text-sm leading-snug">
            {task.primary_context}
          </h3>
          <div className="flex flex-col items-end gap-1 shrink-0">
            {modeConfig && (
              <Badge className={`${modeConfig.textColor} border-current bg-transparent text-xs flex items-center gap-1`}>
                {modeConfig.icon}<span>{modeConfig.label}</span>
              </Badge>
            )}
            <Badge className={`text-xs capitalize border ${statusColor}`}>
              {task.status}
            </Badge>
          </div>
        </div>

        {task.secondary_context && (
          <p className="text-xs text-slate-500 dark:text-[#9ca3af] line-clamp-1 leading-relaxed">
            {task.secondary_context}
          </p>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 gap-2 text-sm mt-auto">
          <div>
            <p className="text-slate-400 dark:text-[#6b7280] text-xs mb-0.5">Mentions</p>
            <p className={`font-semibold ${modeConfig?.textColor ?? 'text-[#a855f7]'}`}>
              {(task.total_mentions ?? 0).toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-slate-400 dark:text-[#6b7280] text-xs mb-0.5">Created</p>
            <p className="text-slate-600 dark:text-[#cbd5e1] text-xs font-medium">
              {new Date(task.created_at).toLocaleDateString()}
            </p>
          </div>
          {task.monitoring_mode === 'automated' && task.frequency && (
            <div className="col-span-2">
              <p className="text-slate-400 dark:text-[#6b7280] text-xs mb-0.5">Frequency</p>
              <p className="text-slate-600 dark:text-[#cbd5e1] text-xs font-medium capitalize">{task.frequency}</p>
            </div>
          )}
        </div>

        {/* Footer CTA */}
        <div className={`pt-2 border-t border-slate-100 dark:border-[rgba(0,240,255,0.08)] flex items-center justify-between text-xs ${
          modeConfig?.textColor ?? 'text-[#00f0ff]'
        }`}>
          {opening
            ? <span className="flex items-center gap-1.5"><Loader2 className="w-3 h-3 animate-spin" /> Loading results…</span>
            : <span className="flex items-center gap-1.5">View results →</span>
          }
        </div>
      </div>
    </div>
  );
}

function FuturisticStatCard({ label, value, icon, trend, color, iconColor, onClick }: any) {
  return (
    <div className={`relative group ${onClick ? 'cursor-pointer' : ''}`} onClick={onClick}>
      <div className={`absolute inset-0 bg-gradient-to-br ${color} opacity-0 group-hover:opacity-100 transition-opacity blur-xl`} />
      <div className={`relative backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] rounded-xl p-6 transition-all ${onClick ? 'hover:border-slate-300 dark:hover:border-[rgba(0,240,255,0.6)] hover:shadow-lg' : 'hover:border-slate-300 dark:hover:border-[rgba(0,240,255,0.4)]'}`}>
        <div className="flex justify-between items-start mb-4">
          <div>
            <p className="text-sm text-slate-500 dark:text-[#9ca3af] mb-2">{label}</p>
            <p className="text-3xl font-bold text-slate-800 dark:text-[#e0e7ff]">{value}</p>
          </div>
          <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${color} bg-opacity-20 flex items-center justify-center`}>
            <div className={iconColor}>{icon}</div>
          </div>
        </div>
        <p className="text-sm text-slate-400 dark:text-[#6b7280]">{trend}</p>
        {onClick && (
          <p className="text-xs text-slate-400 dark:text-[#6b7280] mt-1 opacity-70">Click to view services →</p>
        )}
      </div>
    </div>
  );
}

function ActivityItem({ title, description, time, type, onClick }: { title: string; description: string; time: string; type: string; onClick?: () => void }) {
  const config = {
    alert: { color: 'from-[#f59e0b] to-[#d97706]', textColor: 'text-[#f59e0b]', icon: <AlertCircle className="w-5 h-5" /> },
    mention: { color: 'from-[#00f0ff] to-[#0891b2]', textColor: 'text-[#00f0ff]', icon: <Bell className="w-5 h-5" /> },
    report: { color: 'from-[#10b981] to-[#059669]', textColor: 'text-[#10b981]', icon: <BarChart3 className="w-5 h-5" /> }
  }[type] || { color: 'from-[#00f0ff] to-[#0891b2]', textColor: 'text-[#00f0ff]', icon: <Bell className="w-5 h-5" /> };

  return (
    <div
      className={`flex gap-4 p-4 backdrop-blur-md bg-white/60 dark:bg-[rgba(15,15,26,0.4)] border border-slate-100 dark:border-[rgba(0,240,255,0.1)] rounded-xl hover:border-slate-300 dark:hover:border-[rgba(0,240,255,0.3)] transition-all ${onClick ? 'cursor-pointer' : ''}`}
      onClick={onClick}
    >
      <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${config.color} flex items-center justify-center flex-shrink-0`}>
        <div className="text-[#0a0a0f]">{config.icon}</div>
      </div>
      <div className="flex-1">
        <p className="mb-1 text-slate-800 dark:text-[#e0e7ff]">{title}</p>
        <p className="text-sm text-slate-500 dark:text-[#9ca3af]">{description}</p>
        <p className="text-xs text-slate-400 dark:text-[#6b7280] mt-1">{time}</p>
      </div>
    </div>
  );
}

function NavItem({ icon, label, count, active, onClick, color }: { icon: React.ReactNode; label: string; count: number; active: boolean; onClick: () => void; color: string }) {
  return (
    <button
      className={`w-full flex items-center justify-between gap-3 p-3 rounded-lg transition-all ${
        active
          ? 'bg-gradient-to-r from-[rgba(0,240,255,0.2)] to-[rgba(168,85,247,0.2)] border border-slate-300 dark:border-[rgba(0,240,255,0.4)] shadow-[0_0_20px_rgba(0,240,255,0.3)]'
          : 'hover:bg-[rgba(0,240,255,0.1)] border border-transparent'
      }`}
      onClick={onClick}
    >
      <div className="flex items-center gap-3">
        <div className={`${active ? 'text-[#00f0ff]' : 'text-slate-500 dark:text-[#9ca3af]'}`}>
          {icon}
        </div>
        <div className="text-left">
          <p className={`text-sm font-medium ${active ? 'text-slate-800 dark:text-[#e0e7ff]' : 'text-slate-500 dark:text-[#9ca3af]'}`}>
            {label}
          </p>
        </div>
      </div>
      <Badge
        className={`${
          active
            ? 'bg-gradient-to-r from-[rgba(0,240,255,0.3)] to-[rgba(168,85,247,0.3)] text-[#00f0ff] border-[rgba(0,240,255,0.4)]'
            : 'bg-slate-100 dark:bg-[rgba(100,100,140,0.2)] text-slate-500 dark:text-[#9ca3af] border-slate-200 dark:border-[rgba(100,100,140,0.3)]'
        }`}
      >
        {count}
      </Badge>
    </button>
  );
}
