import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Zap, Newspaper, Clock, ChevronLeft, ChevronRight, CheckCircle, AlertCircle, Loader2, RefreshCw, Calendar, Mail, Repeat, Coins, RotateCcw, XCircle, FileText } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { monitoringService } from '../../services/monitoring.service';

export type MonitoringModeFilter = 'instant' | 'automated' | 'press-coverage';

interface ActiveServicesPageProps {
  mode: MonitoringModeFilter;
  onBack: () => void;
  onOpenTask?: (taskId: number, mode: MonitoringModeFilter) => void;
  onGenerateReport?: (taskId: number) => void;
}

const MODE_CONFIG: Record<MonitoringModeFilter, {
  label: string;
  icon: React.ReactNode;
  color: string;
  textColor: string;
}> = {
  instant: {
    label: 'Instant Monitors',
    icon: <Zap className="w-5 h-5" />,
    color: 'from-[#f59e0b] to-[#d97706]',
    textColor: 'text-[#f59e0b]',
  },
  automated: {
    label: 'Automated Monitors',
    icon: <Clock className="w-5 h-5" />,
    color: 'from-[#00f0ff] to-[#0891b2]',
    textColor: 'text-[#00f0ff]',
  },
  'press-coverage': {
    label: 'Press Coverage Services',
    icon: <Newspaper className="w-5 h-5" />,
    color: 'from-[#a855f7] to-[#7c3aed]',
    textColor: 'text-[#a855f7]',
  },
};

// Shape returned by all three list endpoints
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type RawTask = Record<string, any>;

const PAGE_SIZE = 12;

export default function ActiveServicesPage({ mode, onBack, onOpenTask, onGenerateReport }: ActiveServicesPageProps) {
  const [tasks, setTasks] = useState<RawTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const config = MODE_CONFIG[mode];

  const fetchTasks = useCallback(async (p: number) => {
    setLoading(true);
    setError(null);
    try {
      const result = await monitoringService.getIndividualServices(mode, p, PAGE_SIZE);
      setTasks(result.results as RawTask[]);
      setTotalCount(result.total);
      setTotalPages(result.total_pages ?? 1);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [mode]);

  useEffect(() => {
    setPage(1);
    fetchTasks(1);
  }, [fetchTasks]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0a0a0f] text-slate-800 dark:text-[#e0e7ff]">
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(0,240,255,0.08),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(168,85,247,0.08),transparent_50%)]" />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="backdrop-blur-xl bg-white/90 dark:bg-[rgba(15,15,26,0.8)] border-b border-slate-200 dark:border-[rgba(0,240,255,0.2)] sticky top-0">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={onBack}
              className="text-slate-500 dark:text-[#9ca3af] hover:text-[#00f0ff] hover:bg-[rgba(0,240,255,0.1)]"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${config.color} flex items-center justify-center text-white shrink-0`}>
              {config.icon}
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-[#e0e7ff]">{config.label}</h1>
              {!loading && (
                <p className="text-sm text-slate-500 dark:text-[#9ca3af]">
                  {totalCount} record{totalCount !== 1 ? 's' : ''}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Loading */}
          {loading && (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.1)] rounded-xl p-6 animate-pulse">
                  <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded mb-3 w-3/4" />
                  <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded mb-2 w-1/2" />
                  <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-2/3" />
                </div>
              ))}
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="text-center py-20">
              <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
              <p className="text-red-400 mb-4">{error}</p>
              <Button
                onClick={() => fetchTasks(page)}
                className="bg-gradient-to-r from-[#00f0ff] to-[#a855f7] text-[#0a0a0f] gap-2"
              >
                <RefreshCw className="w-4 h-4" /> Retry
              </Button>
            </div>
          )}

          {/* Empty */}
          {!loading && !error && tasks.length === 0 && (
            <div className="text-center py-20">
              <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${config.color} flex items-center justify-center mx-auto mb-4 text-white`}>
                {config.icon}
              </div>
              <p className="text-xl font-semibold text-slate-800 dark:text-[#e0e7ff] mb-2">No records yet</p>
              <p className="text-slate-500 dark:text-[#9ca3af]">
                No {config.label.toLowerCase()} found.
              </p>
            </div>
          )}

          {/* Task grid */}
          {!loading && !error && tasks.length > 0 && (
            <>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {tasks.map((task, idx) => (
                  <TaskCard
                    key={task.id ?? idx}
                    task={task}
                    mode={mode}
                    config={config}
                    onOpen={onOpenTask ? () => onOpenTask(task.id, mode) : undefined}
                    onMutated={() => fetchTasks(page)}
                    onGenerateReport={mode === 'press-coverage' && onGenerateReport ? () => onGenerateReport(task.id) : undefined}
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-4 mt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page === 1}
                    onClick={() => { setPage(p => p - 1); fetchTasks(page - 1); }}
                    className="border-[rgba(0,240,255,0.3)] text-slate-600 dark:text-[#9ca3af] hover:text-[#00f0ff] hover:bg-[rgba(0,240,255,0.1)] disabled:opacity-40"
                  >
                    <ChevronLeft className="w-4 h-4 mr-1" /> Previous
                  </Button>
                  <span className="text-sm text-slate-500 dark:text-[#9ca3af]">Page {page} of {totalPages}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page === totalPages}
                    onClick={() => { setPage(p => p + 1); fetchTasks(page + 1); }}
                    className="border-[rgba(0,240,255,0.3)] text-slate-600 dark:text-[#9ca3af] hover:text-[#00f0ff] hover:bg-[rgba(0,240,255,0.1)] disabled:opacity-40"
                  >
                    Next <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    completed: 'bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-700',
    running:   'bg-blue-100 text-blue-700 border-blue-300 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-700',
    pending:   'bg-amber-100 text-amber-700 border-amber-300 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-700',
    failed:    'bg-red-100 text-red-700 border-red-300 dark:bg-red-900/30 dark:text-red-300 dark:border-red-700',
    active:    'bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-700',
    inactive:  'bg-slate-100 text-slate-500 border-slate-300 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-600',
    cancelled: 'bg-red-100 text-red-700 border-red-300 dark:bg-red-900/30 dark:text-red-300 dark:border-red-700',
  };
  const cls = map[status?.toLowerCase()] ?? map.pending;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border capitalize ${cls}`}>
      {status === 'completed' && <CheckCircle className="w-3 h-3" />}
      {status === 'running'   && <Loader2 className="w-3 h-3 animate-spin" />}
      {status === 'failed'    && <AlertCircle className="w-3 h-3" />}
      {status}
    </span>
  );
}

function fmt(iso: string | null | undefined): string {
  if (!iso) return '—';
  try { return new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
  catch { return iso; }
}

function TaskCard({ task, mode, config, onOpen, onMutated, onGenerateReport }: {
  task: RawTask;
  mode: MonitoringModeFilter;
  config: typeof MODE_CONFIG[MonitoringModeFilter];
  onOpen?: () => void;
  onMutated?: () => void;
  onGenerateReport?: () => void;
}) {
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [showReactivate, setShowReactivate] = useState(false);
  const [newTokenLimit, setNewTokenLimit] = useState<number | ''>('');

  const isAutomated = mode === 'automated';
  const isActive = task.status === 'active' && task.is_active;
  const isCancelable = isAutomated && isActive;
  const isReactivatable = isAutomated && !task.is_active;

  const tokenLimit = Number(task.token_limit ?? 0);
  const tokensConsumed = Number(task.tokens_consumed ?? 0);
  const tokensRemaining = Number(task.tokens_remaining ?? Math.max(tokenLimit - tokensConsumed, 0));
  const usagePct = tokenLimit > 0 ? Math.min((tokensConsumed / tokenLimit) * 100, 100) : 0;

  const handleCancel = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm(`Cancel monitor "${task.primary_context}"? Remaining tokens will be refunded.`)) return;
    setActionLoading(true);
    setActionError(null);
    try {
      await monitoringService.cancelAutomatedMonitor(task.id);
      onMutated?.();
    } catch (err) {
      setActionError((err as Error).message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleReactivate = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!newTokenLimit || Number(newTokenLimit) < 1) { setActionError('Enter a token limit ≥ 1.'); return; }
    setActionLoading(true);
    setActionError(null);
    try {
      await monitoringService.reactivateAutomatedMonitor(task.id, Number(newTokenLimit));
      setShowReactivate(false);
      setNewTokenLimit('');
      onMutated?.();
    } catch (err) {
      setActionError((err as Error).message);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div
      className={`relative group h-full ${onOpen && !isAutomated ? 'cursor-pointer' : ''}`}
      onClick={onOpen && !isAutomated ? onOpen : undefined}
      role={onOpen && !isAutomated ? 'button' : undefined}
      tabIndex={onOpen && !isAutomated ? 0 : undefined}
      onKeyDown={onOpen && !isAutomated ? (e) => e.key === 'Enter' && onOpen() : undefined}
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${config.color} opacity-0 group-hover:opacity-5 transition-opacity blur-xl rounded-xl`} />
      <div className={`relative backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] rounded-xl p-5 hover:border-slate-300 dark:hover:border-[rgba(0,240,255,0.4)] transition-all h-full flex flex-col gap-3`}>

        {/* Title + status */}
        <div className="flex items-start justify-between gap-2">
          <p className={`font-bold text-slate-800 dark:text-[#e0e7ff] leading-snug line-clamp-2 flex-1 ${config.textColor}`}>
            {task.primary_context}
          </p>
          <StatusBadge status={task.status ?? (task.is_active ? 'active' : 'inactive')} />
        </div>

        {task.secondary_context && (
          <p className="text-xs text-slate-500 dark:text-[#9ca3af] -mt-1">+ {task.secondary_context}</p>
        )}

        {/* Mode-specific details */}
        {(mode === 'instant' || mode === 'press-coverage') && (
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="bg-slate-50 dark:bg-[rgba(15,15,26,0.4)] rounded-lg p-2.5">
              <p className="text-xs text-slate-400 dark:text-[#6b7280] mb-0.5">Mentions</p>
              <p className={`font-bold text-lg ${config.textColor}`}>{task.total_mentions ?? 0}</p>
            </div>
            <div className="bg-slate-50 dark:bg-[rgba(15,15,26,0.4)] rounded-lg p-2.5">
              <p className="text-xs text-slate-400 dark:text-[#6b7280] mb-0.5">Type</p>
              <p className="font-semibold text-slate-700 dark:text-[#cbd5e1] text-xs capitalize">
                {task.search_type ?? task.source ?? mode}
              </p>
            </div>
          </div>
        )}

        {mode === 'automated' && (
          <div className="space-y-2">
            <div className="space-y-1.5 text-xs text-slate-500 dark:text-[#9ca3af]">
              <div className="flex items-center gap-1.5">
                <Repeat className="w-3.5 h-3.5 shrink-0" />
                <span className="capitalize">{task.frequency}</span>
                {task.run_time && <span>at {task.run_time}</span>}
              </div>
              {task.email_address && (
                <div className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{task.email_address}</span>
                </div>
              )}
              {task.next_run && isActive && (
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  <span>Next: {fmt(task.next_run)}</span>
                </div>
              )}
            </div>

            {/* Token usage bar */}
            {tokenLimit > 0 && (
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1 text-slate-400 dark:text-[#6b7280]">
                    <Coins className="w-3 h-3" /> Tokens
                  </span>
                  <span className="text-slate-500 dark:text-[#9ca3af]">
                    {tokensConsumed.toFixed(2)} / {tokenLimit} used · <span className="text-[#00f0ff] font-medium">{tokensRemaining.toFixed(2)} left</span>
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-200 dark:bg-[rgba(0,240,255,0.1)] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${usagePct >= 90 ? 'bg-red-500' : usagePct >= 60 ? 'bg-amber-400' : 'bg-[#00f0ff]'}`}
                    style={{ width: `${usagePct}%` }}
                  />
                </div>
              </div>
            )}

            {/* Reactivate form */}
            {showReactivate && (
              <div className="flex gap-2 items-center" onClick={e => e.stopPropagation()}>
                <Input
                  type="number"
                  min={1}
                  placeholder="Token limit"
                  value={newTokenLimit}
                  onChange={e => setNewTokenLimit(e.target.value === '' ? '' : Number(e.target.value))}
                  className="h-8 text-xs bg-slate-50 dark:bg-[rgba(15,15,26,0.6)] border-[rgba(0,240,255,0.3)] text-slate-800 dark:text-[#e0e7ff]"
                />
                <Button
                  size="sm"
                  disabled={actionLoading}
                  onClick={handleReactivate}
                  className="h-8 text-xs bg-gradient-to-r from-[#00f0ff] to-[#0891b2] text-[#0a0a0f] font-semibold shrink-0"
                >
                  {actionLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Confirm'}
                </Button>
                <button
                  onClick={e => { e.stopPropagation(); setShowReactivate(false); setActionError(null); }}
                  className="text-slate-400 hover:text-slate-600 shrink-0"
                >
                  <XCircle className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Action error */}
            {actionError && (
              <p className="text-xs text-red-500">{actionError}</p>
            )}

            {/* Cancel / Reactivate buttons */}
            <div className="flex gap-2" onClick={e => e.stopPropagation()}>
              {isCancelable && !showReactivate && (
                <Button
                  size="sm"
                  variant="outline"
                  disabled={actionLoading}
                  onClick={handleCancel}
                  className="h-7 text-xs border-red-300 dark:border-red-800 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 gap-1"
                >
                  {actionLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <XCircle className="w-3 h-3" />}
                  Cancel Monitor
                </Button>
              )}
              {isReactivatable && !showReactivate && (
                <Button
                  size="sm"
                  disabled={actionLoading}
                  onClick={e => { e.stopPropagation(); setShowReactivate(true); setActionError(null); }}
                  className="h-7 text-xs bg-gradient-to-r from-[#00f0ff] to-[#0891b2] text-[#0a0a0f] font-semibold gap-1"
                >
                  <RotateCcw className="w-3 h-3" /> Reactivate
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Footer: timestamps */}
        <div className="mt-auto pt-2 border-t border-slate-100 dark:border-[rgba(0,240,255,0.08)] text-xs text-slate-400 dark:text-[#6b7280] flex flex-col gap-0.5">
          <span>Created: {fmt(task.created_at)}</span>
          {task.completed_at && <span>Completed: {fmt(task.completed_at)}</span>}
          {task.last_run && <span>Last run: {fmt(task.last_run)}</span>}
        </div>
        {onOpen && !isAutomated && (
          <div className={`pt-2 border-t border-slate-100 dark:border-[rgba(0,240,255,0.08)] text-xs flex items-center justify-between gap-2`}>
            <span className={`flex items-center gap-1 ${config.textColor}`}>View results →</span>
            {onGenerateReport && (
              <button
                onClick={e => { e.stopPropagation(); onGenerateReport(); }}
                className="flex items-center gap-1 text-[#a855f7] hover:text-[#7c3aed] font-semibold transition-colors"
              >
                <FileText className="w-3 h-3" /> Generate Report
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
