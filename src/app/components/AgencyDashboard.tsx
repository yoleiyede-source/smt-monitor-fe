import { useState, useEffect, useCallback } from 'react';
import {
  BarChart3, Plus, Users, Building2, Search, Bell, Settings, User,
  TrendingUp, Activity, LayoutGrid,
  LogOut, Sun, Moon, Loader2, RefreshCw, CreditCard,
} from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import ClientManagement from './ClientManagement';
import AddClientModal from './AddClientModal';
import ClientDetailView from './ClientDetailView';
import SubscriptionPage from './SubscriptionPage';
import { useTheme } from '../../contexts/ThemeContext';
import { getCurrentUser } from '../../lib/storage';
import { fetchOrganizations, Organization } from '../../services/organization.service';

interface AgencyDashboardProps {
  onBack: () => void;
  onLogout: () => void;
}

export default function AgencyDashboard({ onBack, onLogout }: AgencyDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [showAddClientModal, setShowAddClientModal] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [showBillingPage, setShowBillingPage] = useState(false);
  const { theme, toggleTheme } = useTheme();

  const currentUser = getCurrentUser();

  const loadOrgs = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchOrganizations();
      setOrgs(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrgs();
  }, [loadOrgs]);

  const ownedOrgs = orgs.filter((o) => o.owner_email === currentUser?.email);
  const memberOrgs = orgs.filter((o) => o.owner_email !== currentUser?.email); // used in stats
  const totalServices = orgs.reduce((sum, o) => sum + o.service_count, 0);
  const totalMembers = orgs.reduce((sum, o) => sum + o.member_count, 0);

  if (showBillingPage) {
    return <SubscriptionPage onBack={() => setShowBillingPage(false)} />;
  }

  if (selectedOrg) {
    const isOwner = selectedOrg.owner_email === currentUser?.email;
    return (
      <ClientDetailView
        org={selectedOrg}
        isOwner={isOwner}
        onBack={() => setSelectedOrg(null)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0a0a0f] text-slate-800 dark:text-[#e0e7ff]">
      {/* Animated Background */}
      <div className="fixed inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(168,85,247,0.08),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_70%,rgba(236,72,153,0.08),transparent_50%)]" />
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
                  <Badge className="ml-2 bg-gradient-to-r from-[rgba(168,85,247,0.2)] to-[rgba(236,72,153,0.2)] text-[#a855f7] border border-[rgba(168,85,247,0.3)]">
                    {currentUser?.organization ?? 'Agency'}
                  </Badge>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="relative hidden sm:block">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 dark:text-[#6b7280] w-4 h-4" />
                  <Input
                    placeholder="Search clients..."
                    className="pl-10 w-48 lg:w-64 bg-slate-100 dark:bg-[rgba(15,15,26,0.6)] border-slate-200 dark:border-[rgba(0,240,255,0.2)] text-slate-800 dark:text-[#e0e7ff] placeholder:text-slate-400 dark:placeholder:text-[#6b7280] focus:border-[#00f0ff]"
                  />
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={loadOrgs}
                  title="Refresh"
                  className="hover:bg-[rgba(0,240,255,0.1)]"
                >
                  <RefreshCw className="w-5 h-5 text-slate-500 dark:text-[#9ca3af]" />
                </Button>
                <Button variant="ghost" size="icon" className="hover:bg-[rgba(0,240,255,0.1)] relative">
                  <Bell className="w-5 h-5 text-slate-500 dark:text-[#9ca3af]" />
                </Button>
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
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#a855f7] to-[#ec4899] flex items-center justify-center">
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
          {/* Left Sidebar */}
          <aside className="hidden lg:block w-64 border-r border-slate-200 dark:border-[rgba(0,240,255,0.2)] backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] min-h-[calc(100vh-4rem)]">
            <div className="p-6">
              <nav className="space-y-2">
                <NavItem
                  icon={<LayoutGrid className="w-4 h-4" />}
                  label="All Clients"
                  count={orgs.length}
                  active
                  onClick={() => {}}
                />
              </nav>

              <div className="mt-8 pt-4 border-t border-slate-200 dark:border-[rgba(0,240,255,0.1)]">
                <button
                  onClick={() => setShowBillingPage(true)}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-500 dark:text-[#9ca3af] hover:bg-[rgba(0,240,255,0.1)] hover:text-slate-800 dark:hover:text-[#e0e7ff] border border-transparent transition-all"
                >
                  <CreditCard className="w-4 h-4 shrink-0" />
                  <span className="flex-1 text-left">Billing & Plans</span>
                </button>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-1">
            <div className="p-6 max-w-7xl mx-auto">
              {/* Header */}
              <div className="mb-8">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                  <div>
                    <h1 className="text-2xl sm:text-3xl lg:text-4xl mb-2 bg-gradient-to-r from-[#a855f7] to-[#ec4899] bg-clip-text text-transparent font-bold">
                      {currentUser?.name ? `Welcome, ${currentUser.name}` : 'Agency Dashboard'}
                    </h1>
                    <p className="text-slate-500 dark:text-[#9ca3af] text-sm sm:text-base">
                      Manage all your clients and their monitoring services
                    </p>
                  </div>
                  <Button
                    onClick={() => setShowAddClientModal(true)}
                    className="bg-gradient-to-r from-[#a855f7] to-[#ec4899] text-white hover:shadow-[0_0_30px_rgba(168,85,247,0.5)] transition-all w-full sm:w-auto"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    <span className="hidden sm:inline">Add New Client</span>
                    <span className="sm:hidden">Add Client</span>
                  </Button>
                </div>
              </div>

              {/* Stats Overview */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
                <AgencyStatCard
                  label="Total Clients"
                  value={orgs.length.toString()}
                  icon={<Building2 className="w-6 h-6" />}
                  trend={`${ownedOrgs.length} owned`}
                  color="from-[#00f0ff] to-[#0891b2]"
                  iconColor="text-[#00f0ff]"
                />
                <AgencyStatCard
                  label="Total Services"
                  value={totalServices.toString()}
                  icon={<Activity className="w-6 h-6" />}
                  trend="across all clients"
                  color="from-[#a855f7] to-[#7c3aed]"
                  iconColor="text-[#a855f7]"
                />
                <AgencyStatCard
                  label="Total Members"
                  value={totalMembers.toString()}
                  icon={<Users className="w-6 h-6" />}
                  trend="invited users"
                  color="from-[#ec4899] to-[#db2777]"
                  iconColor="text-[#ec4899]"
                />
                <AgencyStatCard
                  label="My Organizations"
                  value={ownedOrgs.length.toString()}
                  icon={<TrendingUp className="w-6 h-6" />}
                  trend={`${memberOrgs.length} member access`}
                  color="from-[#10b981] to-[#059669]"
                  iconColor="text-[#10b981]"
                />
              </div>

              {/* Tabs */}
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="backdrop-blur-md bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] p-1">
                  <TabsTrigger
                    value="overview"
                    className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-[rgba(0,240,255,0.2)] data-[state=active]:to-[rgba(168,85,247,0.2)] data-[state=active]:text-[#00f0ff] data-[state=active]:shadow-[0_0_20px_rgba(0,240,255,0.3)]"
                  >
                    Overview
                  </TabsTrigger>
                  <TabsTrigger
                    value="clients"
                    className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-[rgba(0,240,255,0.2)] data-[state=active]:to-[rgba(168,85,247,0.2)] data-[state=active]:text-[#00f0ff] data-[state=active]:shadow-[0_0_20px_rgba(0,240,255,0.3)]"
                  >
                    <Users className="w-4 h-4 mr-2" />
                    Clients
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="mt-6">
                  {loading ? (
                    <div className="flex items-center justify-center py-24">
                      <Loader2 className="w-10 h-10 animate-spin text-[#a855f7]" />
                    </div>
                  ) : orgs.length === 0 ? (
                    <div className="text-center py-24">
                      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[rgba(168,85,247,0.2)] to-[rgba(236,72,153,0.2)] flex items-center justify-center mx-auto mb-6">
                        <Building2 className="w-10 h-10 text-[#a855f7]" />
                      </div>
                      <h3 className="text-xl font-bold text-slate-800 dark:text-[#e0e7ff] mb-3">No clients yet</h3>
                      <p className="text-slate-500 dark:text-[#9ca3af] mb-6 max-w-sm mx-auto">
                        Add your first client organization to start managing their monitoring services.
                      </p>
                      <Button
                        onClick={() => setShowAddClientModal(true)}
                        className="bg-gradient-to-r from-[#a855f7] to-[#ec4899] text-white hover:shadow-[0_0_30px_rgba(168,85,247,0.5)]"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add First Client
                      </Button>
                    </div>
                  ) : (
                    <div className="grid md:grid-cols-2 gap-6">
                      {orgs.map((org) => (
                        <OrgOverviewCard
                          key={org.id}
                          org={org}
                          isOwner={org.owner_email === currentUser?.email}
                          onClick={() => setSelectedOrg(org)}
                        />
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="clients" className="mt-6">
                  <ClientManagement
                    orgs={orgs}
                    currentUserEmail={currentUser?.email ?? ''}
                    onViewDetails={(org) => setSelectedOrg(org)}
                    onAddClient={() => setShowAddClientModal(true)}
                  />
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </div>

      {showAddClientModal && (
        <AddClientModal
          onClose={() => setShowAddClientModal(false)}
          onCreated={(org) => {
            setOrgs((prev) => [org, ...prev]);
            setShowAddClientModal(false);
          }}
        />
      )}
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function AgencyStatCard({ label, value, icon, trend, color, iconColor }: {
  label: string; value: string; icon: React.ReactNode;
  trend: string; color: string; iconColor: string;
}) {
  return (
    <div className="relative group">
      <div className={`absolute inset-0 bg-gradient-to-br ${color} opacity-0 group-hover:opacity-100 transition-opacity blur-xl`} />
      <div className="relative backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] rounded-xl p-6 hover:border-slate-300 dark:hover:border-[rgba(0,240,255,0.4)] transition-all">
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
      </div>
    </div>
  );
}

function OrgOverviewCard({ org, isOwner, onClick }: { org: Organization; isOwner: boolean; onClick: () => void }) {
  return (
    <div
      className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] rounded-2xl p-6 hover:border-slate-300 dark:hover:border-[rgba(0,240,255,0.3)] hover:shadow-[0_0_30px_rgba(0,240,255,0.1)] transition-all cursor-pointer"
      onClick={onClick}
    >
      <div className="flex items-center gap-4 mb-4">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#00f0ff] to-[#a855f7] flex items-center justify-center flex-shrink-0">
          <Building2 className="w-6 h-6 text-[#0a0a0f]" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-slate-800 dark:text-[#e0e7ff] truncate">{org.name}</h3>
            <Badge className={
              isOwner
                ? 'bg-[rgba(168,85,247,0.2)] text-[#a855f7] border border-[rgba(168,85,247,0.3)] flex-shrink-0 text-xs'
                : 'bg-slate-100 dark:bg-[rgba(100,100,140,0.2)] text-slate-500 dark:text-[#9ca3af] flex-shrink-0 text-xs'
            }>
              {isOwner ? 'Owner' : 'Member'}
            </Badge>
          </div>
          {org.industry && <p className="text-sm text-slate-500 dark:text-[#9ca3af] truncate">{org.industry}</p>}
        </div>
      </div>
      <div className="flex items-center gap-6 text-sm text-slate-500 dark:text-[#9ca3af]">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-[#a855f7]" />
          <span>{org.service_count} services</span>
        </div>
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-[#00f0ff]" />
          <span>{org.member_count} members</span>
        </div>
      </div>
    </div>
  );
}

function NavItem({ icon, label, count, active, onClick }: {
  icon: React.ReactNode; label: string; count: number; active: boolean; onClick: () => void;
}) {
  return (
    <button
      className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all ${
        active
          ? 'bg-gradient-to-r from-[rgba(0,240,255,0.2)] to-[rgba(168,85,247,0.2)] border border-slate-300 dark:border-[rgba(0,240,255,0.4)] shadow-[0_0_20px_rgba(0,240,255,0.3)]'
          : 'hover:bg-[rgba(0,240,255,0.1)] border border-transparent'
      }`}
      onClick={onClick}
    >
      <span className={`shrink-0 ${active ? 'text-[#00f0ff]' : 'text-slate-500 dark:text-[#9ca3af]'}`}>
        {icon}
      </span>
      <span className={`flex-1 text-left text-sm font-medium ${active ? 'text-slate-800 dark:text-[#e0e7ff]' : 'text-slate-500 dark:text-[#9ca3af]'}`}>
        {label}
      </span>
      <Badge className={
        active
          ? 'bg-gradient-to-r from-[rgba(0,240,255,0.3)] to-[rgba(168,85,247,0.3)] text-[#00f0ff] border-[rgba(0,240,255,0.4)]'
          : 'bg-slate-100 dark:bg-[rgba(100,100,140,0.2)] text-slate-500 dark:text-[#9ca3af] border-slate-200 dark:border-[rgba(100,100,140,0.3)]'
      }>
        {count}
      </Badge>
    </button>
  );
}
