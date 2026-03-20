import { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft, Download, FileText, RefreshCw,
  Loader2, AlertCircle, Search, ChevronLeft, ChevronRight,
  Receipt
} from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { billingService, BillingRecord } from '../../services/billing.service';
import { useCurrentUser } from '../../hooks/useMonitoring';
import * as XLSX from 'xlsx';

interface BillingRecordsPageProps {
  onBack: () => void;
}

const SERVICE_TYPE_LABELS: Record<string, string> = {
  instant: 'Instant Monitor',
  automated: 'Automated Monitor',
  press_coverage: 'Press Coverage',
};

const SERVICE_TYPE_COLORS: Record<string, string> = {
  instant: 'bg-blue-100 text-blue-700 dark:bg-[rgba(59,130,246,0.15)] dark:text-blue-400',
  automated: 'bg-purple-100 text-purple-700 dark:bg-[rgba(168,85,247,0.15)] dark:text-purple-400',
  press_coverage: 'bg-emerald-100 text-emerald-700 dark:bg-[rgba(16,185,129,0.15)] dark:text-emerald-400',
};

export default function BillingRecordsPage({ onBack }: BillingRecordsPageProps) {
  const { user } = useCurrentUser();

  const [records, setRecords] = useState<BillingRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const PAGE_SIZE = 20;

  // Filters
  const [serviceTypeFilter, setServiceTypeFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [search, setSearch] = useState('');

  // Applied filters (only applied when user clicks Apply)
  const [appliedFilters, setAppliedFilters] = useState({
    serviceType: '',
    dateFrom: '',
    dateTo: '',
    search: '',
  });

  const fetchRecords = useCallback(async (targetPage: number, filters: typeof appliedFilters) => {
    if (!user?.id) return;
    setLoading(true);
    setError(null);
    try {
      const resp = await billingService.getBillingRecords(user.id, {
        page: targetPage,
        page_size: PAGE_SIZE,
        ...(filters.serviceType && { service_type: filters.serviceType }),
      });
      setRecords(resp.results);
      setTotal(resp.total);
      setTotalPages(resp.total_pages);
    } catch (err) {
      setError((err as Error).message || 'Failed to load billing records');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (user?.id) {
      fetchRecords(page, appliedFilters);
    }
  }, [user?.id, page, appliedFilters, fetchRecords]);

  const handleApplyFilters = () => {
    setPage(1);
    setAppliedFilters({ serviceType: serviceTypeFilter, dateFrom, dateTo, search });
  };

  const handleClearFilters = () => {
    setServiceTypeFilter('');
    setDateFrom('');
    setDateTo('');
    setSearch('');
    setPage(1);
    setAppliedFilters({ serviceType: '', dateFrom: '', dateTo: '', search: '' });
  };

  // Client-side filtering for search and date (server only filters by service_type)
  const filteredRecords = records.filter(r => {
    if (appliedFilters.search) {
      const q = appliedFilters.search.toLowerCase();
      if (
        !r.service_name.toLowerCase().includes(q) &&
        !r.description.toLowerCase().includes(q) &&
        !(r.organization_name ?? '').toLowerCase().includes(q)
      ) return false;
    }
    if (appliedFilters.dateFrom) {
      if (new Date(r.created_at) < new Date(appliedFilters.dateFrom)) return false;
    }
    if (appliedFilters.dateTo) {
      const to = new Date(appliedFilters.dateTo);
      to.setHours(23, 59, 59, 999);
      if (new Date(r.created_at) > to) return false;
    }
    return true;
  });

  // ── Export ────────────────────────────────────────────────────────────────

  const exportExcel = () => {
    const rows = filteredRecords.map(r => ({
      ID: r.id,
      'Service Type': SERVICE_TYPE_LABELS[r.service_type] ?? r.service_type,
      'Service Name': r.service_name,
      'Amount': `${r.currency} ${r.amount}`,
      'Tokens Used': r.tokens_used,
      'Organization': r.organization_name ?? '—',
      'Description': r.description,
      'Date': new Date(r.created_at).toLocaleString(),
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Billing Records');
    XLSX.writeFile(wb, `billing-records-${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  const exportPDF = () => {
    window.print();
  };

  // ── Render ────────────────────────────────────────────────────────────────

  const hasActiveFilters = appliedFilters.serviceType || appliedFilters.dateFrom || appliedFilters.dateTo || appliedFilters.search;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0a0a0f] text-slate-800 dark:text-[#e0e7ff] print:bg-white print:text-black">
      {/* Background */}
      <div className="fixed inset-0 z-0 pointer-events-none print:hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(0,240,255,0.07),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_70%,rgba(168,85,247,0.07),transparent_50%)]" />
      </div>

      <div className="relative z-10">
        {/* Sticky Header */}
        <div className="backdrop-blur-xl bg-white/90 dark:bg-[rgba(15,15,26,0.8)] border-b border-slate-200 dark:border-[rgba(0,240,255,0.2)] sticky top-0 z-20 print:hidden">
          <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={onBack}
                className="text-slate-500 dark:text-[#9ca3af] hover:text-[#00f0ff] hover:bg-[rgba(0,240,255,0.1)]"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#00f0ff] to-[#a855f7] flex items-center justify-center shrink-0">
                <Receipt className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-[#e0e7ff]">Billing Records</h1>
                <p className="text-sm text-slate-500 dark:text-[#9ca3af]">
                  {total > 0 ? `${total} transaction${total !== 1 ? 's' : ''}` : 'Your billing history'}
                </p>
              </div>
            </div>

            {/* Export Buttons */}
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={exportExcel}
                disabled={filteredRecords.length === 0}
                className="border-slate-300 dark:border-[rgba(0,240,255,0.2)] text-slate-600 dark:text-[#9ca3af] hover:border-[#00f0ff] hover:text-[#00f0ff] text-xs"
              >
                <Download className="w-3.5 h-3.5 mr-1.5" />
                Excel
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={exportPDF}
                disabled={filteredRecords.length === 0}
                className="border-slate-300 dark:border-[rgba(168,85,247,0.3)] text-slate-600 dark:text-[#9ca3af] hover:border-[#a855f7] hover:text-[#a855f7] text-xs"
              >
                <FileText className="w-3.5 h-3.5 mr-1.5" />
                PDF
              </Button>
            </div>
          </div>
        </div>

        {/* Print header (only visible when printing) */}
        <div className="hidden print:block px-8 py-6 border-b">
          <h1 className="text-2xl font-bold">Billing Records</h1>
          <p className="text-sm text-gray-500 mt-1">Exported on {new Date().toLocaleDateString()}</p>
        </div>

        <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">

          {/* Filter Bar */}
          <div className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.1)] rounded-2xl p-5 print:hidden">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <Input
                  placeholder="Search service, description…"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleApplyFilters()}
                  className="pl-9 bg-slate-50 dark:bg-[rgba(15,15,26,0.6)] border-slate-300 dark:border-[rgba(0,240,255,0.2)] text-slate-800 dark:text-[#e0e7ff] placeholder:text-slate-400 focus:border-[#00f0ff]"
                />
              </div>

              {/* Service Type */}
              <select
                value={serviceTypeFilter}
                onChange={e => setServiceTypeFilter(e.target.value)}
                className="w-full h-10 rounded-md border border-slate-300 dark:border-[rgba(0,240,255,0.2)] bg-slate-50 dark:bg-[rgba(15,15,26,0.6)] text-slate-800 dark:text-[#e0e7ff] px-3 text-sm focus:outline-none focus:border-[#00f0ff]"
              >
                <option value="">All service types</option>
                <option value="instant">Instant Monitor</option>
                <option value="automated">Automated Monitor</option>
                <option value="press_coverage">Press Coverage</option>
              </select>

              {/* Date From */}
              <Input
                type="date"
                placeholder="From date"
                value={dateFrom}
                onChange={e => setDateFrom(e.target.value)}
                className="bg-slate-50 dark:bg-[rgba(15,15,26,0.6)] border-slate-300 dark:border-[rgba(0,240,255,0.2)] text-slate-800 dark:text-[#e0e7ff] focus:border-[#00f0ff]"
              />

              {/* Date To */}
              <Input
                type="date"
                placeholder="To date"
                value={dateTo}
                onChange={e => setDateTo(e.target.value)}
                className="bg-slate-50 dark:bg-[rgba(15,15,26,0.6)] border-slate-300 dark:border-[rgba(0,240,255,0.2)] text-slate-800 dark:text-[#e0e7ff] focus:border-[#00f0ff]"
              />
            </div>

            <div className="flex items-center gap-2 mt-3">
              <Button
                size="sm"
                onClick={handleApplyFilters}
                className="bg-gradient-to-r from-[#00f0ff] to-[#a855f7] text-[#0a0a0f] font-semibold text-xs"
              >
                Apply Filters
              </Button>
              {hasActiveFilters && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleClearFilters}
                  className="text-slate-500 dark:text-[#9ca3af] text-xs hover:text-slate-700 dark:hover:text-[#e0e7ff]"
                >
                  Clear
                </Button>
              )}
            </div>
          </div>

          {/* Content */}
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-[#00f0ff]" />
            </div>
          ) : error ? (
            <div className="flex flex-col items-center gap-4 py-20 text-center">
              <AlertCircle className="w-10 h-10 text-red-400" />
              <p className="text-red-400">{error}</p>
              <Button
                onClick={() => fetchRecords(page, appliedFilters)}
                className="bg-gradient-to-r from-[#00f0ff] to-[#a855f7] text-[#0a0a0f]"
              >
                <RefreshCw className="w-4 h-4 mr-2" /> Retry
              </Button>
            </div>
          ) : filteredRecords.length === 0 ? (
            <div className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-dashed border-slate-300 dark:border-[rgba(0,240,255,0.2)] rounded-2xl p-16 text-center">
              <Receipt className="w-10 h-10 text-slate-400 dark:text-[#6b7280] mx-auto mb-3" />
              <p className="text-slate-600 dark:text-[#9ca3af] font-medium">
                {hasActiveFilters ? 'No records match your filters' : 'No billing records yet'}
              </p>
              {hasActiveFilters && (
                <button
                  onClick={handleClearFilters}
                  className="mt-3 text-sm text-[#00f0ff] hover:underline"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Table */}
              <div className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.1)] rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-[rgba(0,240,255,0.08)]">
                        <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 dark:text-[#6b7280] uppercase tracking-wide">Service</th>
                        <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 dark:text-[#6b7280] uppercase tracking-wide">Type</th>
                        <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 dark:text-[#6b7280] uppercase tracking-wide hidden md:table-cell">Description</th>
                        <th className="text-right px-5 py-3.5 text-xs font-semibold text-slate-500 dark:text-[#6b7280] uppercase tracking-wide">Amount</th>
                        <th className="text-right px-5 py-3.5 text-xs font-semibold text-slate-500 dark:text-[#6b7280] uppercase tracking-wide hidden sm:table-cell">Tokens</th>
                        <th className="text-right px-5 py-3.5 text-xs font-semibold text-slate-500 dark:text-[#6b7280] uppercase tracking-wide">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-[rgba(0,240,255,0.05)]">
                      {filteredRecords.map(record => (
                        <tr
                          key={record.id}
                          className="hover:bg-slate-50 dark:hover:bg-[rgba(0,240,255,0.03)] transition-colors"
                        >
                          <td className="px-5 py-4">
                            <div className="font-medium text-slate-900 dark:text-[#e0e7ff]">{record.service_name}</div>
                            {record.organization_name && (
                              <div className="text-xs text-slate-400 dark:text-[#6b7280] mt-0.5">{record.organization_name}</div>
                            )}
                          </td>
                          <td className="px-5 py-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${SERVICE_TYPE_COLORS[record.service_type] ?? 'bg-slate-100 text-slate-600 dark:bg-[rgba(255,255,255,0.08)] dark:text-[#9ca3af]'}`}>
                              {SERVICE_TYPE_LABELS[record.service_type] ?? record.service_type}
                            </span>
                          </td>
                          <td className="px-5 py-4 hidden md:table-cell">
                            <span className="text-slate-500 dark:text-[#9ca3af] text-xs">{record.description || '—'}</span>
                          </td>
                          <td className="px-5 py-4 text-right">
                            <span className="font-semibold text-slate-900 dark:text-[#e0e7ff]">
                              {record.currency} {Number(record.amount).toFixed(2)}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-right hidden sm:table-cell">
                            <span className="text-amber-600 dark:text-[#f59e0b] font-medium">{record.tokens_used}</span>
                          </td>
                          <td className="px-5 py-4 text-right">
                            <div className="text-slate-600 dark:text-[#9ca3af] text-xs">
                              {new Date(record.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                            </div>
                            <div className="text-slate-400 dark:text-[#6b7280] text-xs">
                              {new Date(record.created_at).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between print:hidden">
                  <p className="text-sm text-slate-500 dark:text-[#9ca3af]">
                    Page {page} of {totalPages} &middot; {total} total
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="border-slate-300 dark:border-[rgba(0,240,255,0.2)] text-slate-600 dark:text-[#9ca3af] hover:border-[#00f0ff]"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      className="border-slate-300 dark:border-[rgba(0,240,255,0.2)] text-slate-600 dark:text-[#9ca3af] hover:border-[#00f0ff]"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Print styles */}
      <style>{`
        @media print {
          .print\\:hidden { display: none !important; }
          .print\\:block { display: block !important; }
          body { background: white !important; color: black !important; }
          table { border-collapse: collapse; width: 100%; }
          th, td { border: 1px solid #e2e8f0; padding: 8px 12px; }
          th { background: #f8fafc; font-weight: 600; }
        }
      `}</style>
    </div>
  );
}
