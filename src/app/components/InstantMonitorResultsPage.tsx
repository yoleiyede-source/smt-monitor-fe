import { useState, useMemo } from 'react';
import * as XLSX from 'xlsx';
import {
  ArrowLeft, ExternalLink, Zap, Newspaper, TrendingUp,
  ThumbsUp, ThumbsDown, Minus, Filter, Globe, Calendar, BarChart2, Download, FileText,
} from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { InstantMonitorResult, InstantMentionResult } from '../../services/monitoring.service';

interface InstantMonitorResultsPageProps {
  result: InstantMonitorResult;
  monitoringType: 'instant' | 'press-coverage';
  onBack: () => void;
  onGenerateReport?: (result: InstantMonitorResult) => void;
}

// ---------- helpers ----------
function domainOf(url: string): string {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return url; }
}

function dateOf(m: InstantMentionResult): string | null {
  const raw = m.discovered_at ?? m.published_at;
  if (!raw) return null;
  try { return new Date(raw).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
  catch { return raw; }
}

function sourceOf(m: InstantMentionResult): string {
  return m.source_domain ?? m.source ?? domainOf(m.url);
}

// Confidence as 0-100 regardless of whether the API returns 0-1 or 0-100
function normalizeConfidence(c: number | undefined): number {
  if (c === undefined) return 0;
  return c <= 1 ? Math.round(c * 100) : Math.round(c);
}

// Identify known social platforms from domain
const PLATFORMS: { label: string; icon: string; color: string; match: (d: string) => boolean }[] = [
  { label: 'Twitter / X', icon: '𝕏', color: '#000000', match: d => /twitter|x\.com/.test(d) },
  { label: 'Facebook',    icon: 'f', color: '#1877f2', match: d => /facebook/.test(d) },
  { label: 'Instagram',   icon: '▷', color: '#e1306c', match: d => /instagram/.test(d) },
  { label: 'LinkedIn',    icon: 'in', color: '#0a66c2', match: d => /linkedin/.test(d) },
  { label: 'Reddit',      icon: 'r/', color: '#ff4500', match: d => /reddit/.test(d) },
  { label: 'YouTube',     icon: '▶', color: '#ff0000', match: d => /youtube/.test(d) },
];

function platformOf(m: InstantMentionResult): typeof PLATFORMS[0] | null {
  const domain = sourceOf(m).toLowerCase();
  return PLATFORMS.find(p => p.match(domain)) ?? null;
}

// ---------- sub-components ----------
function SentimentBadge({ sentiment }: { sentiment?: string }) {
  if (!sentiment) return null;
  const map: Record<string, { cls: string; label: string }> = {
    positive: { cls: 'bg-emerald-100 text-emerald-800 border border-emerald-300 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-700', label: 'Positive' },
    negative: { cls: 'bg-red-100 text-red-800 border border-red-300 dark:bg-red-900/30 dark:text-red-300 dark:border-red-700', label: 'Negative' },
    neutral:  { cls: 'bg-amber-100 text-amber-800 border border-amber-300 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-700', label: 'Neutral' },
  };
  const cfg = map[sentiment] ?? map.neutral;
  return <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wide ${cfg.cls}`}>{cfg.label}</span>;
}

function ConfidenceBadge({ confidence }: { confidence?: number }) {
  const pct = normalizeConfidence(confidence);
  if (!pct) return null;
  return (
    <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wide bg-blue-100 text-blue-800 border border-blue-300 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-700">
      {pct}% match
    </span>
  );
}

function MentionCard({ mention }: { mention: InstantMentionResult }) {
  const platform = platformOf(mention);
  const date = dateOf(mention);
  const domain = sourceOf(mention);

  return (
    <div className="group relative bg-white dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.12)] rounded-xl p-5 hover:border-blue-300 dark:hover:border-[rgba(0,240,255,0.35)] hover:-translate-y-0.5 hover:shadow-lg transition-all overflow-hidden">
      {/* top accent bar on hover */}
      <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 opacity-0 group-hover:opacity-100 transition-opacity rounded-t-xl" />

      {/* Title */}
      <div className="mb-2">
        <a
          href={mention.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[0.95rem] font-bold text-slate-800 dark:text-[#e0e7ff] hover:text-blue-600 dark:hover:text-[#00f0ff] transition-colors line-clamp-2 leading-snug"
        >
          {mention.title || mention.url}
        </a>
      </div>

      {/* Badges */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        <SentimentBadge sentiment={mention.sentiment} />
        <ConfidenceBadge confidence={mention.confidence} />
        {domain && (
          <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200 dark:bg-[rgba(100,100,140,0.2)] dark:text-[#9ca3af] dark:border-[rgba(100,100,140,0.3)]">
            {domain}
          </span>
        )}
      </div>

      {/* Snippet */}
      {mention.snippet && (
        <blockquote className="relative bg-slate-50 dark:bg-[rgba(15,15,26,0.4)] border-l-[3px] border-blue-400 rounded-r-lg px-4 py-3 mb-4 text-sm text-slate-700 dark:text-[#cbd5e1] italic leading-relaxed line-clamp-3">
          <span className="absolute -top-1 left-2 text-3xl text-blue-300 dark:text-blue-700 opacity-40 font-serif leading-none">"</span>
          {mention.snippet}
        </blockquote>
      )}

      {/* Meta row */}
      <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100 dark:border-[rgba(0,240,255,0.08)] text-xs text-slate-500 dark:text-[#6b7280]">
        {date && (
          <span className="flex items-center gap-1 bg-slate-50 dark:bg-[rgba(100,100,140,0.15)] px-2 py-1 rounded-md">
            <Calendar className="w-3 h-3 text-blue-400" />
            {date}
          </span>
        )}
        {mention.sentiment_score !== undefined && (
          <span className="flex items-center gap-1 bg-slate-50 dark:bg-[rgba(100,100,140,0.15)] px-2 py-1 rounded-md">
            <BarChart2 className="w-3 h-3 text-purple-400" />
            Score: {mention.sentiment_score.toFixed(2)}
          </span>
        )}
        {platform && (
          <span className="flex items-center gap-1.5 bg-slate-50 dark:bg-[rgba(100,100,140,0.15)] px-2 py-1 rounded-md font-semibold" style={{ color: platform.color }}>
            <span className="text-[0.8rem]">{platform.icon}</span>
            {platform.label}
          </span>
        )}
        <a
          href={mention.url}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto flex items-center gap-1 px-2 py-1 rounded-md text-blue-500 hover:text-blue-700 dark:text-[#00f0ff] dark:hover:text-white hover:bg-blue-50 dark:hover:bg-[rgba(0,240,255,0.08)] transition-colors font-medium"
        >
          Visit <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
}

// ---------- main page ----------
export default function InstantMonitorResultsPage({ result, monitoringType, onBack, onGenerateReport }: InstantMonitorResultsPageProps) {
  const [sentimentFilter, setSentimentFilter] = useState<'' | 'positive' | 'negative' | 'neutral'>('');
  const [minConfidence, setMinConfidence] = useState<number>(0);
  const [platformFilter, setPlatformFilter] = useState<string | null>(null);

  const mentions: InstantMentionResult[] = Array.isArray(result.mentions) ? result.mentions : [];
  // The GET serializer returns `error_message` not `message`; normalise both
  const resultMessage = (result as unknown as Record<string, string>).message
    ?? (result as unknown as Record<string, string>).error_message
    ?? '';
  const totalMentions = result.total_mentions ?? mentions.length;

  // Sentiment counts (always from full list)
  const counts = useMemo(() => {
    const c = { positive: 0, negative: 0, neutral: 0 };
    mentions.forEach(m => { if (m.sentiment && m.sentiment in c) c[m.sentiment as keyof typeof c]++; });
    return c;
  }, [mentions]);

  // Platform counts (social only)
  const platformCounts = useMemo(() => {
    const map: Record<string, number> = {};
    mentions.forEach(m => {
      const p = platformOf(m);
      if (p) map[p.label] = (map[p.label] ?? 0) + 1;
    });
    return map;
  }, [mentions]);

  // Filtered list
  const filtered = useMemo(() => {
    return mentions.filter(m => {
      if (sentimentFilter && m.sentiment !== sentimentFilter) return false;
      if (minConfidence > 0 && normalizeConfidence(m.confidence) < minConfidence) return false;
      if (platformFilter) {
        const p = platformOf(m);
        if (!p || p.label !== platformFilter) return false;
      }
      return true;
    });
  }, [mentions, sentimentFilter, minConfidence, platformFilter]);

  const isPress = monitoringType === 'press-coverage';
  const accentColor = isPress ? 'from-[#a855f7] to-[#7c3aed]' : 'from-[#f59e0b] to-[#d97706]';
  const accentText = isPress ? 'text-[#a855f7]' : 'text-[#f59e0b]';

  const downloadExcel = () => {
    const rows = filtered.map((m, idx) => ({
      '#': idx + 1,
      Title: m.title || '',
      URL: m.url || '',
      Source: sourceOf(m),
      Sentiment: m.sentiment ?? '',
      'Confidence (%)': normalizeConfidence(m.confidence) || '',
      'Sentiment Score': m.sentiment_score !== undefined ? m.sentiment_score.toFixed(2) : '',
      Date: dateOf(m) ?? '',
      Snippet: m.snippet ?? '',
    }));

    const ws = XLSX.utils.json_to_sheet(rows);
    // Set column widths
    ws['!cols'] = [
      { wch: 4 },  // #
      { wch: 50 }, // Title
      { wch: 60 }, // URL
      { wch: 25 }, // Source
      { wch: 12 }, // Sentiment
      { wch: 16 }, // Confidence
      { wch: 16 }, // Sentiment Score
      { wch: 18 }, // Date
      { wch: 80 }, // Snippet
    ];

    const wb = XLSX.utils.book_new();
    const sheetName = isPress ? 'Press Coverage' : 'Instant Monitor';
    XLSX.utils.book_append_sheet(wb, ws, sheetName);

    const context = result.primary_context
      ? result.primary_context.replace(/[^a-z0-9]/gi, '_').slice(0, 30)
      : 'results';
    const date = new Date().toISOString().slice(0, 10);
    const filename = `${isPress ? 'press_coverage' : 'instant_monitor'}_${context}_${date}.xlsx`;

    XLSX.writeFile(wb, filename);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0a0a0f] text-slate-800 dark:text-[#e0e7ff]">
      {/* Ambient background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(0,240,255,0.06),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(168,85,247,0.06),transparent_50%)]" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-5">

        {/* ── Header ── */}
        <div className="bg-white dark:bg-[rgba(15,15,26,0.7)] border border-slate-200 dark:border-[rgba(0,240,255,0.18)] rounded-2xl p-5 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${accentColor} flex items-center justify-center shrink-0 mt-0.5`}>
                {isPress ? <Newspaper className="w-5 h-5 text-white" /> : <Zap className="w-5 h-5 text-white" />}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <h1 className="text-xl font-bold text-slate-900 dark:text-[#e0e7ff]">
                    {isPress ? 'Press Coverage Results' : 'Monitoring Results'}
                  </h1>
                  <Badge className={`${accentText} border-current bg-transparent text-[10px] uppercase tracking-wider`}>
                    {isPress ? 'Press' : 'Instant'}
                  </Badge>
                </div>
                <p className="text-sm text-slate-500 dark:text-[#9ca3af]">
                  <strong className="text-slate-700 dark:text-[#e0e7ff]">{result.primary_context}</strong>
                  {result.secondary_context && (
                    <span className="opacity-70"> + {result.secondary_context}</span>
                  )}
                </p>
                {resultMessage && (
                  <p className="text-xs text-slate-400 dark:text-[#6b7280] mt-0.5">{resultMessage}</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
              {onGenerateReport && (
                <Button
                  onClick={() => onGenerateReport(result)}
                  className={`bg-gradient-to-r ${isPress ? 'from-[#a855f7] to-[#7c3aed]' : 'from-[#f59e0b] to-[#d97706]'} text-white hover:opacity-90 gap-2 font-medium`}
                >
                  <FileText className="w-4 h-4" />
                  <span className="hidden sm:inline">Generate Report</span>
                  <span className="sm:hidden">Report</span>
                </Button>
              )}
              {filtered.length > 0 && (
                <Button
                  onClick={downloadExcel}
                  className="bg-[#0cd4aa] text-[#0a1628] hover:bg-[#0be4ba] gap-2 font-medium"
                >
                  <Download className="w-4 h-4" />
                  <span className="hidden sm:inline">Download Excel</span>
                  <span className="sm:hidden">Excel</span>
                </Button>
              )}
              <Button
                variant="outline"
                onClick={onBack}
                className="border-slate-300 dark:border-[rgba(0,240,255,0.2)] text-slate-600 dark:text-[#9ca3af] hover:text-[#00f0ff] hover:border-[rgba(0,240,255,0.4)] gap-2"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </Button>
            </div>
          </div>
        </div>

        {/* ── Stats bar ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Total Mentions', value: totalMentions, icon: <TrendingUp className="w-5 h-5" />, filter: '' as const, color: 'from-[#00f0ff] to-[#0891b2]', text: 'text-[#00f0ff]' },
            { label: 'Positive',       value: counts.positive,      icon: <ThumbsUp className="w-5 h-5" />,  filter: 'positive' as const, color: 'from-[#10b981] to-[#059669]', text: 'text-[#10b981]' },
            { label: 'Negative',       value: counts.negative,      icon: <ThumbsDown className="w-5 h-5" />,filter: 'negative' as const, color: 'from-[#ef4444] to-[#dc2626]', text: 'text-[#ef4444]' },
            { label: 'Neutral',        value: counts.neutral,        icon: <Minus className="w-5 h-5" />,    filter: 'neutral' as const, color: 'from-[#f59e0b] to-[#d97706]', text: 'text-[#f59e0b]' },
          ].map(stat => (
            <button
              key={stat.label}
              onClick={() => setSentimentFilter(s => s === stat.filter ? '' : stat.filter)}
              className={`relative group text-left rounded-xl p-4 border transition-all cursor-pointer ${
                sentimentFilter === stat.filter
                  ? `bg-gradient-to-br ${stat.color} border-transparent shadow-lg`
                  : 'bg-white dark:bg-[rgba(15,15,26,0.6)] border-slate-200 dark:border-[rgba(0,240,255,0.12)] hover:border-slate-300 dark:hover:border-[rgba(0,240,255,0.3)] hover:-translate-y-0.5 hover:shadow-md'
              }`}
            >
              <div className={`mb-2 ${sentimentFilter === stat.filter ? 'text-white' : stat.text}`}>{stat.icon}</div>
              <div className={`text-2xl font-bold ${sentimentFilter === stat.filter ? 'text-white' : 'text-slate-800 dark:text-[#e0e7ff]'}`}>{stat.value}</div>
              <div className={`text-xs font-semibold mt-0.5 ${sentimentFilter === stat.filter ? 'text-white/80' : 'text-slate-500 dark:text-[#9ca3af]'}`}>{stat.label}</div>
              {stat.filter !== '' && (
                <p className={`text-[10px] mt-1 ${sentimentFilter === stat.filter ? 'text-white/60' : 'text-slate-400 dark:text-[#6b7280]'}`}>Click to filter</p>
              )}
            </button>
          ))}
        </div>

        {/* ── Social platform pills ── */}
        {Object.keys(platformCounts).length > 0 && (
          <div className="bg-white dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.12)] rounded-xl p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-[#6b7280] mb-3 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5" /> Social Media Mentions
            </h3>
            <div className="flex flex-wrap gap-2">
              {Object.entries(platformCounts).map(([label, count]) => {
                const p = PLATFORMS.find(x => x.label === label)!;
                const active = platformFilter === label;
                return (
                  <button
                    key={label}
                    onClick={() => setPlatformFilter(f => f === label ? null : label)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm font-semibold transition-all ${
                      active
                        ? 'text-white border-transparent shadow-md'
                        : 'bg-slate-50 dark:bg-[rgba(100,100,140,0.15)] border-slate-200 dark:border-[rgba(100,100,140,0.3)] text-slate-700 dark:text-[#9ca3af] hover:-translate-y-0.5 hover:shadow-sm'
                    }`}
                    style={active ? { background: p.color } : undefined}
                  >
                    <span className="text-[0.85rem]">{p.icon}</span>
                    <span>{label}</span>
                    <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${active ? 'bg-white/25 text-white' : 'bg-white dark:bg-[rgba(15,15,26,0.6)] text-slate-700 dark:text-[#e0e7ff]'}`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Filters ── */}
        <div className="bg-white dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.12)] rounded-xl p-4">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-[#cbd5e1] flex items-center gap-1">
                <Filter className="w-3 h-3" /> Sentiment
              </label>
              <select
                value={sentimentFilter}
                onChange={e => setSentimentFilter(e.target.value as typeof sentimentFilter)}
                className="px-3 py-2 rounded-lg border border-slate-300 dark:border-[rgba(0,240,255,0.2)] bg-white dark:bg-[rgba(15,15,26,0.6)] text-slate-700 dark:text-[#e0e7ff] text-sm focus:outline-none focus:border-[#00f0ff] cursor-pointer"
              >
                <option value="">All Sentiments</option>
                <option value="positive">Positive</option>
                <option value="negative">Negative</option>
                <option value="neutral">Neutral</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-[#cbd5e1] flex items-center gap-1">
                <BarChart2 className="w-3 h-3" /> Min. Confidence
              </label>
              <select
                value={minConfidence}
                onChange={e => setMinConfidence(Number(e.target.value))}
                className="px-3 py-2 rounded-lg border border-slate-300 dark:border-[rgba(0,240,255,0.2)] bg-white dark:bg-[rgba(15,15,26,0.6)] text-slate-700 dark:text-[#e0e7ff] text-sm focus:outline-none focus:border-[#00f0ff] cursor-pointer"
              >
                <option value={0}>All (0%+)</option>
                <option value={50}>Medium (50%+)</option>
                <option value={70}>High (70%+)</option>
                <option value={85}>Very High (85%+)</option>
              </select>
            </div>
            {(sentimentFilter || minConfidence > 0 || platformFilter) && (
              <button
                onClick={() => { setSentimentFilter(''); setMinConfidence(0); setPlatformFilter(null); }}
                className="text-xs text-[#00f0ff] hover:underline self-end pb-2"
              >
                Clear filters
              </button>
            )}
            <div className="ml-auto flex items-center gap-3 self-end pb-2">
              <span className="text-xs text-slate-400 dark:text-[#6b7280]">
                Showing {filtered.length} of {mentions.length}
              </span>
              {filtered.length > 0 && (
                <button
                  onClick={downloadExcel}
                  className="flex items-center gap-1.5 text-xs font-semibold text-[#0cd4aa] hover:text-[#0be4ba] transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download Excel
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ── Results list ── */}
        {filtered.length > 0 ? (
          <div className="space-y-3">
            {filtered.map((mention, idx) => (
              <MentionCard key={mention.id ?? idx} mention={mention} />
            ))}
          </div>
        ) : mentions.length === 0 ? (
          <div className="bg-white dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.12)] rounded-2xl p-12 text-center">
            <div className="text-5xl mb-4 opacity-30">📭</div>
            <h3 className="text-xl font-bold text-slate-700 dark:text-[#e0e7ff] mb-2">No mentions found</h3>
            <p className="text-slate-500 dark:text-[#9ca3af]">Try adjusting your search terms or check back later.</p>
          </div>
        ) : (
          <div className="bg-white dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.12)] rounded-2xl p-12 text-center">
            <div className="text-5xl mb-4 opacity-30">🔍</div>
            <h3 className="text-xl font-bold text-slate-700 dark:text-[#e0e7ff] mb-2">No results match your filters</h3>
            <button onClick={() => { setSentimentFilter(''); setMinConfidence(0); setPlatformFilter(null); }} className="text-[#00f0ff] hover:underline text-sm mt-2">
              Clear filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
