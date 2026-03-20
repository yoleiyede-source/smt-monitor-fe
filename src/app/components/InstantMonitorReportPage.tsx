import { useState, useEffect, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend,
} from 'recharts';
import {
  ArrowLeft, Zap, TrendingUp, Minus, AlertTriangle,
  CheckCircle, Info, Globe, Lightbulb, History,
  FileText, Star, Target, Share2, Printer, Mail, Loader2,
  Image as ImageIcon, FileSpreadsheet,
  BarChart2, Award, ArrowUpRight, ArrowDownRight, Users, Activity,
} from 'lucide-react';
import { Button } from './ui/button';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
  DropdownMenuSeparator, DropdownMenuLabel,
} from './ui/dropdown-menu';
import {
  InstantMonitorResult, InstantMentionResult, monitoringService,
} from '../../services/monitoring.service';
import * as XLSX from 'xlsx';
import { toPng } from 'html-to-image';

// ── Types ─────────────────────────────────────────────────────────────────────

interface InstantMonitorReportPageProps {
  result: InstantMonitorResult;
  onBack: () => void;
}

type HistoricalItem = {
  id: number;
  primary_context: string;
  total_mentions: number;
  created_at: string;
  status: string;
};

type SwotItem = { text: string };
type Swot = {
  strengths: SwotItem[];
  weaknesses: SwotItem[];
  opportunities: SwotItem[];
  threats: SwotItem[];
};

type Rec = { icon: React.ReactNode; title: string; body: string; color: string };

// ── Helpers ───────────────────────────────────────────────────────────────────

function normalizeConfidence(c: number | undefined): number {
  if (c === undefined) return 0;
  return c <= 1 ? Math.round(c * 100) : Math.round(c);
}

function domainOf(url: string): string {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return url; }
}

function sourceOf(m: InstantMentionResult): string {
  return m.source_domain ?? m.source ?? domainOf(m.url);
}

function shortDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: '2-digit' });
  } catch { return iso; }
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// ── Computed report data ──────────────────────────────────────────────────────

function computeReport(mentions: InstantMentionResult[]) {
  const total = mentions.length;
  const sentimentCounts = { positive: 0, negative: 0, neutral: 0 };
  mentions.forEach(m => {
    if (m.sentiment && m.sentiment in sentimentCounts)
      sentimentCounts[m.sentiment as keyof typeof sentimentCounts]++;
  });

  const scoresWithValue = mentions.filter(m => m.sentiment_score !== undefined);
  const avgSentimentScore = scoresWithValue.length > 0
    ? scoresWithValue.reduce((s, m) => s + (m.sentiment_score ?? 0), 0) / scoresWithValue.length
    : null;

  const confValues = mentions.map(m => normalizeConfidence(m.confidence)).filter(c => c > 0);
  const avgConfidence = confValues.length > 0
    ? Math.round(confValues.reduce((s, c) => s + c, 0) / confValues.length)
    : null;

  const sourceCounts: Record<string, number> = {};
  mentions.forEach(m => {
    const s = sourceOf(m);
    if (s) sourceCounts[s] = (sourceCounts[s] ?? 0) + 1;
  });
  const topSources = Object.entries(sourceCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([name, count]) => ({ name, count }));

  const confBuckets = { 'Low (0–50%)': 0, 'Medium (50–70%)': 0, 'High (70–85%)': 0, 'Very High (85%+)': 0 };
  mentions.forEach(m => {
    const c = normalizeConfidence(m.confidence);
    if (c === 0) return;
    if (c < 50) confBuckets['Low (0–50%)']++;
    else if (c < 70) confBuckets['Medium (50–70%)']++;
    else if (c < 85) confBuckets['High (70–85%)']++;
    else confBuckets['Very High (85%+)']++;
  });
  const confidenceData = Object.entries(confBuckets).map(([name, count]) => ({ name, count }));

  const dominant = Object.entries(sentimentCounts).sort((a, b) => b[1] - a[1])[0];
  const dominantSentiment = dominant ? dominant[0] : 'neutral';
  const dominantPct = total > 0 ? Math.round((dominant?.[1] ?? 0) / total * 100) : 0;
  const topSource = topSources[0]?.name ?? null;
  const uniqueSources = Object.keys(sourceCounts).length;

  return {
    total, sentimentCounts, avgSentimentScore, avgConfidence,
    topSources, confidenceData, dominantSentiment, dominantPct,
    topSource, uniqueSources,
  };
}

// ── Gender Analysis ───────────────────────────────────────────────────────────

const MALE_RE    = /\b(he|his|him|himself|mr\.?|sir|gentleman|gentlemen|men|man|male|boy|boys|king|prince|father|brother|son|husband)\b/gi;
const FEMALE_RE  = /\b(she|her|hers|herself|ms\.?|mrs\.?|miss|madam|ma'am|women|woman|female|girl|girls|queen|princess|mother|sister|daughter|wife|lady|ladies)\b/gi;

function computeGenderAnalysis(mentions: InstantMentionResult[]) {
  const counts   = { male: 0, female: 0, undetermined: 0 };
  const sentiment = {
    male:   { positive: 0, negative: 0, neutral: 0 },
    female: { positive: 0, negative: 0, neutral: 0 },
  };

  mentions.forEach(m => {
    const text = `${m.title ?? ''} ${m.snippet ?? ''}`;
    const maleHits   = (text.match(MALE_RE)   || []).length;
    const femaleHits = (text.match(FEMALE_RE) || []).length;

    if (maleHits > femaleHits) {
      counts.male++;
      const s = m.sentiment as keyof typeof sentiment.male | undefined;
      if (s && s in sentiment.male) sentiment.male[s]++;
    } else if (femaleHits > maleHits) {
      counts.female++;
      const s = m.sentiment as keyof typeof sentiment.female | undefined;
      if (s && s in sentiment.female) sentiment.female[s]++;
    } else {
      counts.undetermined++;
    }
  });

  const detected = counts.male + counts.female;
  const total    = mentions.length;

  const malePct   = detected > 0 ? Math.round(counts.male   / detected * 100) : 0;
  const femalePct = detected > 0 ? Math.round(counts.female / detected * 100) : 0;

  const malePosPct   = counts.male   > 0 ? Math.round(sentiment.male.positive   / counts.male   * 100) : 0;
  const femalePosPct = counts.female > 0 ? Math.round(sentiment.female.positive / counts.female * 100) : 0;
  const maleNegPct   = counts.male   > 0 ? Math.round(sentiment.male.negative   / counts.male   * 100) : 0;
  const femaleNegPct = counts.female > 0 ? Math.round(sentiment.female.negative / counts.female * 100) : 0;

  return {
    counts, sentiment, detected, total,
    malePct, femalePct,
    malePosPct, femalePosPct,
    maleNegPct, femaleNegPct,
  };
}

// ── Social Media Analysis ─────────────────────────────────────────────────────

const SOCIAL_PLATFORMS = [
  { label: 'Twitter / X', color: '#111827', match: (d: string) => /twitter|x\.com/.test(d) },
  { label: 'Facebook',    color: '#1877f2', match: (d: string) => /facebook/.test(d) },
  { label: 'Instagram',   color: '#e1306c', match: (d: string) => /instagram/.test(d) },
  { label: 'LinkedIn',    color: '#0a66c2', match: (d: string) => /linkedin/.test(d) },
  { label: 'Reddit',      color: '#ff4500', match: (d: string) => /reddit/.test(d) },
  { label: 'YouTube',     color: '#ff0000', match: (d: string) => /youtube/.test(d) },
];

function computeSocialAnalysis(mentions: InstantMentionResult[]) {
  type PlatformStats = { count: number; positive: number; negative: number; neutral: number; color: string };
  const stats: Record<string, PlatformStats> = {};

  mentions.forEach(m => {
    const domain = sourceOf(m).toLowerCase();
    const platform = SOCIAL_PLATFORMS.find(p => p.match(domain));
    if (!platform) return;
    if (!stats[platform.label]) stats[platform.label] = { count: 0, positive: 0, negative: 0, neutral: 0, color: platform.color };
    stats[platform.label].count++;
    const s = m.sentiment as keyof Pick<PlatformStats, 'positive' | 'negative' | 'neutral'> | undefined;
    if (s && s in stats[platform.label]) stats[platform.label][s]++;
  });

  const platforms = Object.entries(stats)
    .sort((a, b) => b[1].count - a[1].count)
    .map(([label, p]) => ({
      label, ...p,
      posPct: p.count > 0 ? Math.round(p.positive / p.count * 100) : 0,
      negPct: p.count > 0 ? Math.round(p.negative / p.count * 100) : 0,
      neuPct: p.count > 0 ? Math.round(p.neutral  / p.count * 100) : 0,
    }));

  const totalSocial    = platforms.reduce((s, p) => s + p.count, 0);
  const totalNonSocial = mentions.length - totalSocial;
  const socialPct      = mentions.length > 0 ? Math.round(totalSocial / mentions.length * 100) : 0;
  const topByVolume    = platforms[0] ?? null;
  const topBySentiment = [...platforms].sort((a, b) => b.posPct - a.posPct)[0] ?? null;

  return { platforms, totalSocial, totalNonSocial, socialPct, topByVolume, topBySentiment };
}

// ── Media Health Score ────────────────────────────────────────────────────────

function computeHealthScore(rpt: ReturnType<typeof computeReport>) {
  const { total, sentimentCounts, avgConfidence, uniqueSources } = rpt;
  const posPct = total > 0 ? Math.round(sentimentCounts.positive / total * 100) : 0;
  const negPct = total > 0 ? Math.round(sentimentCounts.negative / total * 100) : 0;

  let score = 50;
  if (total >= 30) score += 12;
  else if (total >= 20) score += 10;
  else if (total >= 10) score += 5;
  else if (total < 5) score -= 10;

  if (posPct >= 60) score += 18;
  else if (posPct >= 40) score += 10;
  else if (posPct >= 20) score += 4;

  if (negPct >= 40) score -= 20;
  else if (negPct >= 25) score -= 10;
  else if (negPct >= 15) score -= 5;

  if (uniqueSources >= 15) score += 10;
  else if (uniqueSources >= 10) score += 8;
  else if (uniqueSources >= 5) score += 4;
  else if (uniqueSources < 2 && total > 0) score -= 5;

  if (avgConfidence !== null) {
    if (avgConfidence >= 80) score += 8;
    else if (avgConfidence >= 65) score += 4;
    else if (avgConfidence < 40) score -= 8;
    else if (avgConfidence < 50) score -= 4;
  }

  score = Math.max(0, Math.min(100, score));

  const label = score >= 80 ? 'Excellent' : score >= 65 ? 'Good' : score >= 45 ? 'Fair' : score >= 25 ? 'Poor' : 'Critical';

  const color = score >= 80 ? 'text-emerald-500 dark:text-emerald-400'
    : score >= 65 ? 'text-teal-500 dark:text-teal-400'
    : score >= 45 ? 'text-amber-500 dark:text-amber-400'
    : score >= 25 ? 'text-orange-500 dark:text-orange-400'
    : 'text-red-500 dark:text-red-400';

  const bgColor = score >= 80 ? 'bg-emerald-50 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-800/40'
    : score >= 65 ? 'bg-teal-50 dark:bg-teal-950/25 border-teal-200 dark:border-teal-800/40'
    : score >= 45 ? 'bg-amber-50 dark:bg-amber-950/25 border-amber-200 dark:border-amber-800/40'
    : score >= 25 ? 'bg-orange-50 dark:bg-orange-950/25 border-orange-200 dark:border-orange-800/40'
    : 'bg-red-50 dark:bg-red-950/25 border-red-200 dark:border-red-800/40';

  const ringColor = score >= 80 ? '#10b981' : score >= 65 ? '#14b8a6'
    : score >= 45 ? '#f59e0b' : score >= 25 ? '#f97316' : '#ef4444';

  return { score, label, color, bgColor, ringColor };
}

// ── SWOT Builder ──────────────────────────────────────────────────────────────

function buildSwot(
  rpt: ReturnType<typeof computeReport>,
  result: InstantMonitorResult,
  history: HistoricalItem[],
): Swot {
  const { total, sentimentCounts, avgConfidence, uniqueSources, topSources } = rpt;
  const posPct = total > 0 ? Math.round(sentimentCounts.positive / total * 100) : 0;
  const negPct = total > 0 ? Math.round(sentimentCounts.negative / total * 100) : 0;
  const neuPct = total > 0 ? Math.round(sentimentCounts.neutral / total * 100) : 0;

  const strengths: SwotItem[]     = [];
  const weaknesses: SwotItem[]    = [];
  const opportunities: SwotItem[] = [];
  const threats: SwotItem[]       = [];

  if (posPct >= 50) strengths.push({ text: `${posPct}% positive sentiment — web conversation is actively favorable` });
  else if (posPct >= 30) strengths.push({ text: `${posPct}% positive sentiment indicates a meaningful online endorsement baseline` });
  if (total >= 20) strengths.push({ text: `High online visibility — ${total} mentions demonstrates strong topic resonance` });
  else if (total >= 10) strengths.push({ text: `${total} mentions provide a solid web presence foundation to build upon` });
  if (uniqueSources >= 10) strengths.push({ text: `Coverage spans ${uniqueSources} unique sources, indicating broad digital interest` });
  else if (uniqueSources >= 5) strengths.push({ text: `${uniqueSources} distinct sources reduce single-platform dependency` });
  if (avgConfidence !== null && avgConfidence >= 75) strengths.push({ text: `High match accuracy (${avgConfidence}%) confirms strong relevance of retrieved results` });
  if (topSources.length > 0 && topSources[0].count >= 3) strengths.push({ text: `"${topSources[0].name}" is a repeat source — an active community or publisher relationship` });
  if (strengths.length === 0) strengths.push({ text: 'Online mention recorded — baseline web presence is established' });

  if (negPct >= 30) weaknesses.push({ text: `${negPct}% negative mentions presents a reputation management challenge` });
  if (total < 5 && total > 0) weaknesses.push({ text: `Low volume (${total} mention${total !== 1 ? 's' : ''}) — insufficient data for reliable trend analysis` });
  if (total === 0) weaknesses.push({ text: 'Zero mentions — no current web traction for this topic' });
  if (uniqueSources < 3 && total > 0) weaknesses.push({ text: `Mentions concentrated in ${uniqueSources < 2 ? 'a single source' : `only ${uniqueSources} sources`} — fragile web presence` });
  if (avgConfidence !== null && avgConfidence < 50) weaknesses.push({ text: `Low confidence score (${avgConfidence}%) — search terms need refinement` });
  if (neuPct >= 60) weaknesses.push({ text: `${neuPct}% neutral mentions suggest the narrative lacks emotional engagement` });
  if (weaknesses.length === 0) weaknesses.push({ text: 'No critical weaknesses identified in this monitoring run' });

  if (neuPct >= 30) opportunities.push({ text: `${neuPct}% neutral mentions are convertible — stronger story angles can shift tone positive` });
  const socialRegex = /twitter|x\.com|facebook|instagram|linkedin|reddit|youtube/;
  if (topSources[0] && socialRegex.test(topSources[0].name.toLowerCase())) {
    opportunities.push({ text: 'Active social conversation detected — real-time engagement can amplify reach' });
  }
  if (result.secondary_context) opportunities.push({ text: 'Cross-topic coverage opens additional narrative angles beyond the primary context' });
  if (total < 10 && total > 0) opportunities.push({ text: 'Low market saturation — proactive content publishing can rapidly increase share of voice' });
  if (uniqueSources < 5 && uniqueSources > 0) opportunities.push({ text: `Expand to ${Math.max(5 - uniqueSources, 2)} more platforms to meaningfully diversify web exposure` });
  if (history.length >= 1) {
    const prev = history[0]?.total_mentions ?? 0;
    const curr = result.total_mentions ?? total;
    if (curr > prev) opportunities.push({ text: `Mentions trending upward (+${curr - prev} vs. previous run) — capitalize on momentum now` });
  }
  if (posPct >= 40) opportunities.push({ text: 'Positive mentions can be repurposed as social proof and testimonials' });
  if (opportunities.length === 0) opportunities.push({ text: 'Broaden search terms to uncover adjacent coverage and expand narrative surface area' });

  if (negPct >= 30) threats.push({ text: `${negPct}% negative sentiment could escalate — unmanaged online narratives compound quickly` });
  if (topSources.length > 0 && topSources[0].count / Math.max(total, 1) > 0.5) {
    threats.push({ text: 'Over 50% of mentions from a single source — risk of skewed narrative if that platform shifts tone' });
  }
  if (history.length >= 1) {
    const prev = history[0]?.total_mentions ?? 0;
    const curr = result.total_mentions ?? total;
    if (curr < prev) threats.push({ text: `Mention volume declining (${curr} vs. ${prev} in previous run) — fading online interest` });
  }
  if (total === 0) threats.push({ text: 'Complete absence of mentions leaves the brand story open for competitors to define' });
  if (avgConfidence !== null && avgConfidence < 35) threats.push({ text: 'Very low confidence scores suggest off-topic results may be inflating negative metrics' });
  if (uniqueSources < 2 && total > 2) threats.push({ text: 'Near-total dependence on one source — any change there eliminates monitoring coverage' });
  if (threats.length === 0) threats.push({ text: 'No immediate threats identified — sustain current content cadence to maintain web presence' });

  return { strengths, weaknesses, opportunities, threats };
}

// ── Executive Summary ─────────────────────────────────────────────────────────

function buildExecutiveSummary(
  result: InstantMonitorResult,
  rpt: ReturnType<typeof computeReport>,
  health: ReturnType<typeof computeHealthScore>,
): string {
  const total = result.total_mentions ?? rpt.total;
  const posPct = rpt.total > 0 ? Math.round(rpt.sentimentCounts.positive / rpt.total * 100) : 0;
  const negPct = rpt.total > 0 ? Math.round(rpt.sentimentCounts.negative / rpt.total * 100) : 0;
  const sentimentVerb = rpt.dominantSentiment === 'positive' ? 'predominantly favorable'
    : rpt.dominantSentiment === 'negative' ? 'predominantly unfavorable' : 'largely neutral';
  const volumeWord = total >= 20 ? 'strong' : total >= 10 ? 'moderate' : total >= 5 ? 'limited' : 'minimal';

  const s1 = `Instant monitoring for "${result.primary_context}" shows ${volumeWord} web presence with ${total} mention${total !== 1 ? 's' : ''} across ${rpt.uniqueSources} unique source${rpt.uniqueSources !== 1 ? 's' : ''}.`;
  const s2 = `Overall tone is ${sentimentVerb} — ${posPct}% positive${negPct > 0 ? `, ${negPct}% negative` : ''}.`;
  const s3 = negPct >= 40
    ? 'Immediate narrative intervention is recommended to address elevated negative content before it compounds.'
    : posPct >= 60
    ? 'This is a strong online coverage window — prioritise amplification across owned and social channels.'
    : total < 5
    ? 'Proactive content creation and outreach is advised to build web presence and establish a stronger digital footprint.'
    : `The ${health.label.toLowerCase()} health score (${health.score}/100) indicates ${health.score >= 65 ? 'coverage is on track — maintain current activity' : 'meaningful room for improvement in reach and sentiment quality'}.`;

  return `${s1} ${s2} ${s3}`;
}

// ── Recommendations Engine ────────────────────────────────────────────────────

function buildRecommendations(rpt: ReturnType<typeof computeReport>, result: InstantMonitorResult): Rec[] {
  const recs: Rec[] = [];
  const { total, sentimentCounts, avgConfidence, topSource, dominantSentiment, dominantPct, uniqueSources } = rpt;
  const negPct = total > 0 ? Math.round(sentimentCounts.negative / total * 100) : 0;
  const posPct = total > 0 ? Math.round(sentimentCounts.positive / total * 100) : 0;

  if (negPct >= 40) recs.push({ icon: <AlertTriangle className="w-4 h-4" />, title: 'High Negative Mentions — Act Now', body: `${negPct}% of mentions are negative. Respond proactively, correct misinformation, and engage directly with negative content to manage the narrative.`, color: 'border-l-red-500 bg-red-50 dark:bg-red-950/20' });
  if (posPct >= 60) recs.push({ icon: <Star className="w-4 h-4 text-amber-500" />, title: 'Strong Positive Mentions — Amplify Them', body: `${posPct}% of mentions are positive. Reshare top results on social channels, feature them in newsletters, and engage supporters directly.`, color: 'border-l-amber-400 bg-amber-50 dark:bg-amber-950/20' });
  if (total < 5) recs.push({ icon: <Target className="w-4 h-4 text-blue-500" />, title: 'Low Volume — Expand Digital Presence', body: 'Fewer than 5 mentions found. Publish original content, engage on social platforms, or broaden search terms to capture more coverage.', color: 'border-l-blue-500 bg-blue-50 dark:bg-blue-950/20' });
  if (total >= 20) recs.push({ icon: <TrendingUp className="w-4 h-4 text-emerald-500" />, title: 'Strong Web Presence', body: `${total} mentions found. Track follow-up activity regularly and identify the highest-performing sources for future engagement.`, color: 'border-l-emerald-500 bg-emerald-50 dark:bg-emerald-950/20' });
  if (avgConfidence !== null && avgConfidence < 50) recs.push({ icon: <BarChart2 className="w-4 h-4 text-purple-500" />, title: 'Low Confidence Scores — Refine Search Terms', body: `Avg. confidence is ${avgConfidence}%. Narrow the primary context to your exact brand/topic name and add a secondary context to improve match precision.`, color: 'border-l-purple-500 bg-purple-50 dark:bg-purple-950/20' });
  const socialDomains = /twitter|x\.com|facebook|instagram|linkedin|reddit|youtube/;
  if (topSource && socialDomains.test(topSource.toLowerCase())) recs.push({ icon: <Globe className="w-4 h-4 text-sky-500" />, title: 'Social Media is Your Top Channel', body: `Most mentions are from ${topSource}. Engage directly — respond to posts, amplify positive mentions, address negative ones.`, color: 'border-l-sky-500 bg-sky-50 dark:bg-sky-950/20' });
  if (uniqueSources >= 10) recs.push({ icon: <CheckCircle className="w-4 h-4 text-teal-500" />, title: 'Broad Source Diversity', body: `Coverage spans ${uniqueSources} unique sources. Build a contact/engagement database from these sources for future outreach.`, color: 'border-l-teal-500 bg-teal-50 dark:bg-teal-950/20' });
  if (dominantSentiment === 'neutral' && dominantPct >= 50) recs.push({ icon: <Info className="w-4 h-4 text-slate-500" />, title: 'Neutral-Heavy Coverage — Drive Positive Narrative', body: `${dominantPct}% neutral coverage. Provide stronger story angles — case studies, success stories, or data-driven content.`, color: 'border-l-slate-400 bg-slate-50 dark:bg-slate-800/30' });
  if (result.secondary_context) recs.push({ icon: <FileText className="w-4 h-4 text-indigo-500" />, title: 'Multi-Context Coverage Detected', body: `Run separate searches for "${result.primary_context}" and "${result.secondary_context}" to isolate each term's performance.`, color: 'border-l-indigo-500 bg-indigo-50 dark:bg-indigo-950/20' });
  if (recs.length < 2) recs.push({ icon: <Lightbulb className="w-4 h-4 text-yellow-500" />, title: 'Schedule Regular Monitoring Checks', body: 'Run instant monitoring searches weekly to track your web presence and spot emerging narratives before they gain momentum.', color: 'border-l-yellow-400 bg-yellow-50 dark:bg-yellow-950/20' });
  return recs;
}

// ── Text Summary Builder ──────────────────────────────────────────────────────

function buildTextSummary(
  result: InstantMonitorResult,
  rpt: ReturnType<typeof computeReport>,
  health: ReturnType<typeof computeHealthScore>,
  swot: Swot,
  recommendations: Rec[],
  executiveSummary: string,
  gender: ReturnType<typeof computeGenderAnalysis>,
): string {
  const total  = result.total_mentions ?? rpt.total;
  const negPct = rpt.total > 0 ? Math.round(rpt.sentimentCounts.negative / rpt.total * 100) : 0;
  const posPct = rpt.total > 0 ? Math.round(rpt.sentimentCounts.positive / rpt.total * 100) : 0;
  const neuPct = rpt.total > 0 ? Math.round(rpt.sentimentCounts.neutral  / rpt.total * 100) : 0;

  const lines: string[] = [
    '═══════════════════════════════════════════════',
    '        INSTANT MONITOR REPORT',
    '        Web Intelligence Brief',
    '═══════════════════════════════════════════════',
    `Context   : ${result.primary_context}`,
    result.secondary_context ? `Secondary : ${result.secondary_context}` : '',
    `Generated : ${shortDate(result.completed_at ?? result.created_at)}`,
    '',
    '── EXECUTIVE SUMMARY ───────────────────────────',
    executiveSummary,
    '',
    `Health Score : ${health.score}/100 — ${health.label}`,
    '',
    '── KEY METRICS ─────────────────────────────────',
    `Total Mentions    : ${total}`,
    `Dominant Sentiment: ${rpt.dominantPct}% ${capitalize(rpt.dominantSentiment)}`,
    `Avg. Confidence   : ${rpt.avgConfidence !== null ? `${rpt.avgConfidence}%` : 'N/A'}`,
    `Unique Sources    : ${rpt.uniqueSources}`,
    rpt.topSource ? `Top Source        : ${rpt.topSource}` : '',
    '',
    '── SENTIMENT BREAKDOWN ─────────────────────────',
    `Positive : ${rpt.sentimentCounts.positive} (${posPct}%)`,
    `Neutral  : ${rpt.sentimentCounts.neutral}  (${neuPct}%)`,
    `Negative : ${rpt.sentimentCounts.negative} (${negPct}%)`,
    '',
    '── GENDER ANALYSIS ──────────────────────────────',
    `Mentions with detectable gender: ${gender.detected} of ${gender.total}`,
    gender.detected > 0 ? `Male references   : ${gender.counts.male} (${gender.malePct}%) — pos: ${gender.malePosPct}%, neg: ${gender.maleNegPct}%` : '',
    gender.detected > 0 ? `Female references : ${gender.counts.female} (${gender.femalePct}%) — pos: ${gender.femalePosPct}%, neg: ${gender.femaleNegPct}%` : '',
    '',
    '── TOP SOURCES ──────────────────────────────────',
    ...rpt.topSources.slice(0, 5).map((s, i) => `${i + 1}. ${s.name} — ${s.count} mention${s.count !== 1 ? 's' : ''}`),
    '',
    '── SWOT ANALYSIS ────────────────────────────────',
    'STRENGTHS:',
    ...swot.strengths.map(s => `  + ${s.text}`),
    '',
    'WEAKNESSES:',
    ...swot.weaknesses.map(s => `  - ${s.text}`),
    '',
    'OPPORTUNITIES:',
    ...swot.opportunities.map(s => `  → ${s.text}`),
    '',
    'THREATS:',
    ...swot.threats.map(s => `  ! ${s.text}`),
    '',
    '── RECOMMENDATIONS ──────────────────────────────',
    ...recommendations.map((r, i) => `${i + 1}. ${r.title}\n   ${r.body}`),
    '',
    '═══════════════════════════════════════════════',
    'Generated by SMT Monitor',
  ];

  return lines.filter(l => l !== null).join('\n');
}

// ── Chart Tooltip ─────────────────────────────────────────────────────────────

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-[#1a1a2e] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] rounded-lg px-3 py-2 shadow-lg text-xs">
      <p className="font-semibold text-slate-700 dark:text-[#e0e7ff] mb-1">{label}</p>
      <p className="text-[#f59e0b]">{payload[0].value} mention{payload[0].value !== 1 ? 's' : ''}</p>
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function Section({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="bg-white dark:bg-[rgba(15,15,26,0.7)] border border-slate-200 dark:border-[rgba(245,158,11,0.15)] rounded-2xl p-5 shadow-sm print-page">
      <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#f59e0b] mb-4">
        {icon}{title}
      </h2>
      {children}
    </div>
  );
}

function KpiPill({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="bg-slate-50 dark:bg-[rgba(15,15,26,0.4)] border border-slate-200 dark:border-[rgba(245,158,11,0.1)] rounded-xl p-3 text-center">
      <p className={`text-xl font-extrabold ${color}`}>{value}</p>
      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-[#6b7280] mt-0.5">{label}</p>
    </div>
  );
}

function InsightCard({ label, value, sub, color }: { label: string; value: string | number; sub?: string; color: string }) {
  return (
    <div className="bg-slate-50 dark:bg-[rgba(15,15,26,0.4)] border border-slate-100 dark:border-[rgba(245,158,11,0.08)] rounded-xl p-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-[#6b7280] mb-1">{label}</p>
      <p className={`text-2xl font-extrabold ${color}`}>{value}</p>
      {sub && <p className="text-xs text-slate-400 dark:text-[#6b7280] mt-1">{sub}</p>}
    </div>
  );
}

function SwotQuadrant({ title, items, border, bg, text }: {
  title: string; items: SwotItem[]; border: string; bg: string; text: string;
}) {
  return (
    <div className={`rounded-xl border ${border} ${bg} p-4`}>
      <h4 className={`text-xs font-bold uppercase tracking-wider ${text} mb-3`}>{title}</h4>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-2 text-xs text-slate-700 dark:text-[#cbd5e1] leading-relaxed">
            <span className={`shrink-0 mt-0.5 font-bold ${text}`}>
              {title === 'Strengths' ? '+' : title === 'Weaknesses' ? '−' : title === 'Opportunities' ? '→' : '!'}
            </span>
            {item.text}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-slate-50 dark:bg-[rgba(15,15,26,0.4)] border border-slate-100 dark:border-[rgba(245,158,11,0.08)] rounded-xl p-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-[#6b7280] mb-3">{title}</p>
      {children}
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function InstantMonitorReportPage({ result, onBack }: InstantMonitorReportPageProps) {
  const [history, setHistory] = useState<HistoricalItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [shareError, setShareError] = useState<string | null>(null);

  const mentions: InstantMentionResult[] = Array.isArray(result.mentions) ? result.mentions : [];
  const rpt             = useMemo(() => computeReport(mentions), [mentions]);
  const health          = useMemo(() => computeHealthScore(rpt), [rpt]);
  const gender          = useMemo(() => computeGenderAnalysis(mentions), [mentions]);
  const social          = useMemo(() => computeSocialAnalysis(mentions), [mentions]);
  const swot            = useMemo(() => buildSwot(rpt, result, history), [rpt, result, history]);
  const recommendations = useMemo(() => buildRecommendations(rpt, result), [rpt, result]);
  const executiveSummary = useMemo(() => buildExecutiveSummary(result, rpt, health), [result, rpt, health]);
  const summary = useMemo(
    () => buildTextSummary(result, rpt, health, swot, recommendations, executiveSummary, gender),
    [result, rpt, health, swot, recommendations, executiveSummary, gender],
  );

  const handlePrint = () => window.print();

  const handleEmail = () => {
    const recipient = window.prompt('Enter recipient email address:');
    if (!recipient?.trim()) return;
    const subject = encodeURIComponent(`Instant Monitor Report: ${result.primary_context}`);
    const body    = summary.length > 1800 ? summary.slice(0, 1800) + '\n\n[Report truncated]' : summary;
    const a = document.createElement('a');
    a.href = `mailto:${encodeURIComponent(recipient.trim())}?subject=${subject}&body=${encodeURIComponent(body)}`;
    a.click();
  };

  const handleImageExport = async () => {
    setExporting(true);
    setShareError(null);
    try {
      const el = document.getElementById('report-content');
      if (!el) throw new Error('Report element not found');
      const dataUrl = await toPng(el, { pixelRatio: 2, skipFonts: false });
      const link = document.createElement('a');
      link.download = `${result.primary_context.replace(/\s+/g, '_')}_report.png`;
      link.href = dataUrl;
      link.click();
    } catch (e) {
      setShareError((e as Error).message || 'Image export failed');
    } finally {
      setExporting(false);
    }
  };

  const handleExcelExport = () => {
    const rows = mentions.map(m => ({
      Title:     m.title || '',
      URL:       m.url || '',
      Source:    m.source_domain || m.source || '',
      Sentiment: m.sentiment || '',
      Published: m.published_at || m.discovered_at || '',
      Snippet:   (m.snippet || '').slice(0, 500),
    }));
    const ws = XLSX.utils.json_to_sheet(rows.length ? rows : [{ Title: 'No mentions', URL: '', Source: '', Sentiment: '', Published: '', Snippet: '' }]);
    const wsSummary = XLSX.utils.aoa_to_sheet([
      ['Field', 'Value'],
      ['Entity', result.primary_context],
      ['Secondary Context', result.secondary_context || ''],
      ['Total Mentions', rpt.total],
      ['Positive', rpt.sentimentCounts.positive],
      ['Neutral',  rpt.sentimentCounts.neutral],
      ['Negative', rpt.sentimentCounts.negative],
      ['Health Score', health.score],
      ['Generated', result.completed_at ?? result.created_at ?? ''],
    ]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary');
    XLSX.utils.book_append_sheet(wb, ws, 'Mentions');
    XLSX.writeFile(wb, `${result.primary_context.replace(/\s+/g, '_')}_instant_report.xlsx`);
  };

  useEffect(() => {
    monitoringService.getIndividualServices('instant', 1, 6)
      .then(data => {
        const items = (data.results as HistoricalItem[]).filter(r => r.id !== result.id).slice(0, 5);
        setHistory(items);
      })
      .catch(() => setHistory([]))
      .finally(() => setHistoryLoading(false));
  }, [result.id]);


  const historicalData = [
    ...history.slice().reverse(),
    { id: result.id, primary_context: result.primary_context, total_mentions: result.total_mentions ?? mentions.length, created_at: result.created_at, status: result.status },
  ].map((r, i, arr) => ({
    label:     i === arr.length - 1 ? 'This Run' : shortDate(r.created_at),
    mentions:  r.total_mentions ?? 0,
    isCurrent: i === arr.length - 1,
  }));

  const negPct = rpt.total > 0 ? Math.round(rpt.sentimentCounts.negative / rpt.total * 100) : 0;
  const posPct = rpt.total > 0 ? Math.round(rpt.sentimentCounts.positive / rpt.total * 100) : 0;
  const neuPct = rpt.total > 0 ? Math.round(rpt.sentimentCounts.neutral  / rpt.total * 100) : 0;

  const prevMentions = history[0]?.total_mentions ?? null;
  const currMentions = result.total_mentions ?? rpt.total;
  const momentum     = prevMentions !== null ? currMentions - prevMentions : null;

  const genderChartData = [
    { name: 'Male',   value: gender.counts.male,   color: '#3b82f6' },
    { name: 'Female', value: gender.counts.female, color: '#ec4899' },
  ].filter(d => d.value > 0);

  const ACCENT = '#f59e0b';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0a0a0f] text-slate-800 dark:text-[#e0e7ff]">
      <style>{`
        @media print {
          body { background: white !important; color: black !important; }
          .no-print { display: none !important; }
          .print-page { box-shadow: none !important; border: 1px solid #e2e8f0 !important; break-inside: avoid; }
          .recharts-responsive-container { break-inside: avoid; }
          button, [role="button"] { display: none !important; }
        }
      `}</style>

      <div className="fixed inset-0 z-0 pointer-events-none print:hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(245,158,11,0.07),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_85%,rgba(0,240,255,0.05),transparent_50%)]" />
      </div>

      <div id="report-content" className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-5">

        {/* ── Header ── */}
        <div className="bg-white dark:bg-[rgba(15,15,26,0.7)] border border-slate-200 dark:border-[rgba(245,158,11,0.25)] rounded-2xl p-5 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#f59e0b] to-[#d97706] flex items-center justify-center shrink-0 mt-0.5">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <h1 className="text-xl font-bold text-slate-900 dark:text-[#e0e7ff]">Instant Monitor Report</h1>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[rgba(245,158,11,0.1)] text-[#f59e0b] border border-[rgba(245,158,11,0.3)]">
                    Web Intelligence
                  </span>
                </div>
                <p className="text-sm text-slate-500 dark:text-[#9ca3af]">
                  <strong className="text-slate-700 dark:text-[#e0e7ff]">{result.primary_context}</strong>
                  {result.secondary_context && <span className="opacity-70"> · {result.secondary_context}</span>}
                </p>
                <p className="text-xs text-slate-400 dark:text-[#6b7280] mt-0.5">
                  Generated {shortDate(result.completed_at ?? result.created_at)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0 no-print">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="inline-flex items-center gap-2 bg-gradient-to-r from-[#f59e0b] to-[#d97706] text-white hover:opacity-90 font-medium px-3 h-9 rounded-md text-sm cursor-pointer shrink-0">
                    <Share2 className="w-4 h-4" />
                    <span className="hidden sm:inline">Share</span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52 bg-white dark:bg-[#1a1a2e] border border-slate-200 dark:border-[rgba(245,158,11,0.25)] shadow-xl rounded-xl">
                  <DropdownMenuLabel className="text-xs text-slate-400 dark:text-[#6b7280] uppercase tracking-wider px-3 py-2">
                    Share Report
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-slate-100 dark:bg-[rgba(245,158,11,0.1)]" />
                  <DropdownMenuItem onClick={handleEmail} className="gap-3 cursor-pointer px-3 py-2.5 text-sm text-slate-700 dark:text-[#e0e7ff] hover:bg-slate-50 dark:hover:bg-[rgba(245,158,11,0.08)] rounded-lg mx-1">
                    <Mail className="w-4 h-4 text-[#f59e0b] shrink-0" /> Via Email
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handlePrint} className="gap-3 cursor-pointer px-3 py-2.5 text-sm text-slate-700 dark:text-[#e0e7ff] hover:bg-slate-50 dark:hover:bg-[rgba(245,158,11,0.08)] rounded-lg mx-1">
                    <Printer className="w-4 h-4 text-[#f59e0b] shrink-0" /> As PDF
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleImageExport} disabled={exporting} className="gap-3 cursor-pointer px-3 py-2.5 text-sm text-slate-700 dark:text-[#e0e7ff] hover:bg-slate-50 dark:hover:bg-[rgba(245,158,11,0.08)] rounded-lg mx-1">
                    {exporting ? <Loader2 className="w-4 h-4 text-[#f59e0b] shrink-0 animate-spin" /> : <ImageIcon className="w-4 h-4 text-[#f59e0b] shrink-0" />}
                    {exporting ? 'Capturing…' : 'As Image'}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleExcelExport} className="gap-3 cursor-pointer px-3 py-2.5 text-sm text-slate-700 dark:text-[#e0e7ff] hover:bg-slate-50 dark:hover:bg-[rgba(245,158,11,0.08)] rounded-lg mx-1">
                    <FileSpreadsheet className="w-4 h-4 text-[#f59e0b] shrink-0" /> As Excel
                  </DropdownMenuItem>
                  {shareError && (
                    <>
                      <DropdownMenuSeparator className="bg-slate-100 dark:bg-[rgba(245,158,11,0.1)]" />
                      <p className="px-3 py-2 text-xs text-red-400">{shareError}</p>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
              <Button variant="outline" onClick={onBack} className="border-slate-300 dark:border-[rgba(245,158,11,0.3)] text-slate-600 dark:text-[#9ca3af] hover:text-[#f59e0b] hover:border-[rgba(245,158,11,0.5)] gap-2">
                <ArrowLeft className="w-4 h-4" /> Back
              </Button>
            </div>
          </div>
        </div>

        {/* ── 1. Executive Summary ── */}
        <Section title="Executive Summary" icon={<Award className="w-4 h-4" />}>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="md:col-span-2 space-y-3">
              <p className="text-sm text-slate-700 dark:text-[#cbd5e1] leading-relaxed">{executiveSummary}</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                <KpiPill label="Mentions" value={String(result.total_mentions ?? rpt.total)} color="text-[#f59e0b]" />
                <KpiPill label="Sources"  value={String(rpt.uniqueSources)} color="text-[#f59e0b]" />
                <KpiPill label="Positive" value={`${posPct}%`} color="text-emerald-500" />
                <KpiPill label="Negative" value={`${negPct}%`} color={negPct >= 30 ? 'text-red-500' : 'text-slate-500 dark:text-[#9ca3af]'} />
              </div>
              {momentum !== null && (
                <div className={`flex items-center gap-2 text-sm font-medium px-3 py-2 rounded-lg border ${
                  momentum > 0
                    ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/40 text-emerald-700 dark:text-emerald-400'
                    : momentum < 0
                    ? 'bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800/40 text-red-700 dark:text-red-400'
                    : 'bg-slate-50 dark:bg-[rgba(15,15,26,0.4)] border-slate-200 dark:border-[rgba(245,158,11,0.1)] text-slate-600 dark:text-[#9ca3af]'
                }`}>
                  {momentum > 0 ? <ArrowUpRight className="w-4 h-4 shrink-0" /> : momentum < 0 ? <ArrowDownRight className="w-4 h-4 shrink-0" /> : <Minus className="w-4 h-4 shrink-0" />}
                  <span>
                    Momentum vs. previous run:&nbsp;
                    <strong>{momentum > 0 ? `+${momentum}` : momentum === 0 ? 'unchanged' : momentum} mention{Math.abs(momentum) !== 1 ? 's' : ''}</strong>
                  </span>
                </div>
              )}
            </div>

            {/* Health Score gauge */}
            <div className={`flex flex-col items-center justify-center rounded-xl border p-5 ${health.bgColor}`}>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-[#6b7280] mb-3">Health Score</p>
              <div className="relative w-28 h-28">
                <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="8" className="text-slate-200 dark:text-[rgba(255,255,255,0.06)]" />
                  <circle
                    cx="50" cy="50" r="42" fill="none"
                    stroke={health.ringColor}
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 42 * health.score / 100} ${2 * Math.PI * 42 * (1 - health.score / 100)}`}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className={`text-2xl font-extrabold leading-none ${health.color}`}>{health.score}</span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mt-0.5">/ 100</span>
                </div>
              </div>
              <p className={`text-sm font-bold mt-2 ${health.color}`}>{health.label}</p>
            </div>
          </div>
        </Section>

        {/* ── 2. Key Metrics ── */}
        <Section title="Coverage Analysis" icon={<BarChart2 className="w-4 h-4" />}>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
            <InsightCard label="Total Mentions"  value={result.total_mentions ?? rpt.total} color="text-[#f59e0b]" />
            <InsightCard label="Unique Sources"  value={rpt.uniqueSources} color="text-sky-500" />
            <InsightCard label="Avg. Confidence" value={rpt.avgConfidence !== null ? `${rpt.avgConfidence}%` : 'N/A'} color="text-purple-500" />
            <InsightCard label="Dominant Tone"   value={`${rpt.dominantPct}%`} sub={capitalize(rpt.dominantSentiment)}
              color={rpt.dominantSentiment === 'positive' ? 'text-emerald-500' : rpt.dominantSentiment === 'negative' ? 'text-red-500' : 'text-amber-500'} />
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Sentiment bar */}
            <ChartCard title="Sentiment Distribution">
              <div className="space-y-2.5">
                {[
                  { label: 'Positive', count: rpt.sentimentCounts.positive, pct: posPct, color: 'bg-emerald-500' },
                  { label: 'Neutral',  count: rpt.sentimentCounts.neutral,  pct: neuPct, color: 'bg-amber-400' },
                  { label: 'Negative', count: rpt.sentimentCounts.negative, pct: negPct, color: 'bg-red-500' },
                ].map(row => (
                  <div key={row.label}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-600 dark:text-[#9ca3af] font-medium">{row.label}</span>
                      <span className="text-slate-500 dark:text-[#6b7280]">{row.count} ({row.pct}%)</span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-[rgba(100,100,140,0.2)] rounded-full h-1.5">
                      <div className={`h-1.5 rounded-full ${row.color}`} style={{ width: `${row.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </ChartCard>

            {/* Top sources */}
            <ChartCard title="Top Sources">
              <ResponsiveContainer width="100%" height={120}>
                <BarChart data={rpt.topSources.slice(0, 5)} layout="vertical" margin={{ left: 8 }}>
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="name" width={80} tick={{ fontSize: 9, fill: '#9ca3af' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                    {rpt.topSources.slice(0, 5).map((_, i) => <Cell key={i} fill={ACCENT} fillOpacity={1 - i * 0.12} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            {/* Confidence */}
            <ChartCard title="Confidence Distribution">
              <ResponsiveContainer width="100%" height={120}>
                <BarChart data={rpt.confidenceData}>
                  <XAxis dataKey="name" tick={{ fontSize: 8, fill: '#9ca3af' }} />
                  <YAxis hide />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {rpt.confidenceData.map((_, i) => <Cell key={i} fill={['#ef4444', '#f59e0b', '#10b981', '#3b82f6'][i]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </Section>

        {/* ── 3. Gender Analysis ── */}
        <Section title="Gender Analysis" icon={<Users className="w-4 h-4" />}>
          {gender.detected === 0 ? (
            <p className="text-sm text-slate-500 dark:text-[#9ca3af]">
              No gendered language detected in the retrieved mentions. This may indicate topic-focused or institution-focused coverage without specific individual references.
            </p>
          ) : (
            <div className="space-y-4">
              <p className="text-xs text-slate-500 dark:text-[#9ca3af]">
                Gender is inferred from pronouns and titles in mention titles and snippets.
                {gender.counts.undetermined > 0 && ` ${gender.counts.undetermined} mention${gender.counts.undetermined !== 1 ? 's' : ''} had no detectable gender signal.`}
              </p>

              <div className="grid sm:grid-cols-2 gap-4">
                {/* Male card */}
                <div className="rounded-xl border border-blue-200 dark:border-blue-800/40 bg-blue-50 dark:bg-blue-950/20 p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-7 h-7 rounded-lg bg-blue-500 flex items-center justify-center">
                      <Users className="w-3.5 h-3.5 text-white" />
                    </div>
                    <p className="font-bold text-blue-700 dark:text-blue-400">Male References</p>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div>
                      <p className="text-xl font-extrabold text-blue-600 dark:text-blue-400">{gender.counts.male}</p>
                      <p className="text-[10px] uppercase tracking-wider text-slate-400">Mentions</p>
                    </div>
                    <div>
                      <p className="text-xl font-extrabold text-blue-600 dark:text-blue-400">{gender.malePct}%</p>
                      <p className="text-[10px] uppercase tracking-wider text-slate-400">of Detected</p>
                    </div>
                    <div>
                      <p className="text-xl font-extrabold text-emerald-500">{gender.malePosPct}%</p>
                      <p className="text-[10px] uppercase tracking-wider text-slate-400">Positive</p>
                    </div>
                  </div>
                  <div className="mt-3 space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500 dark:text-[#9ca3af]">Positive</span>
                      <span className="font-medium">{gender.sentiment.male.positive}</span>
                    </div>
                    <div className="w-full bg-blue-200 dark:bg-blue-900/30 rounded-full h-1.5">
                      <div className="h-1.5 rounded-full bg-emerald-500" style={{ width: `${gender.malePosPct}%` }} />
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500 dark:text-[#9ca3af]">Negative</span>
                      <span className="font-medium">{gender.sentiment.male.negative}</span>
                    </div>
                    <div className="w-full bg-blue-200 dark:bg-blue-900/30 rounded-full h-1.5">
                      <div className="h-1.5 rounded-full bg-red-500" style={{ width: `${gender.maleNegPct}%` }} />
                    </div>
                  </div>
                </div>

                {/* Female card */}
                <div className="rounded-xl border border-pink-200 dark:border-pink-800/40 bg-pink-50 dark:bg-pink-950/20 p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-7 h-7 rounded-lg bg-pink-500 flex items-center justify-center">
                      <Users className="w-3.5 h-3.5 text-white" />
                    </div>
                    <p className="font-bold text-pink-700 dark:text-pink-400">Female References</p>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div>
                      <p className="text-xl font-extrabold text-pink-600 dark:text-pink-400">{gender.counts.female}</p>
                      <p className="text-[10px] uppercase tracking-wider text-slate-400">Mentions</p>
                    </div>
                    <div>
                      <p className="text-xl font-extrabold text-pink-600 dark:text-pink-400">{gender.femalePct}%</p>
                      <p className="text-[10px] uppercase tracking-wider text-slate-400">of Detected</p>
                    </div>
                    <div>
                      <p className="text-xl font-extrabold text-emerald-500">{gender.femalePosPct}%</p>
                      <p className="text-[10px] uppercase tracking-wider text-slate-400">Positive</p>
                    </div>
                  </div>
                  <div className="mt-3 space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500 dark:text-[#9ca3af]">Positive</span>
                      <span className="font-medium">{gender.sentiment.female.positive}</span>
                    </div>
                    <div className="w-full bg-pink-200 dark:bg-pink-900/30 rounded-full h-1.5">
                      <div className="h-1.5 rounded-full bg-emerald-500" style={{ width: `${gender.femalePosPct}%` }} />
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500 dark:text-[#9ca3af]">Negative</span>
                      <span className="font-medium">{gender.sentiment.female.negative}</span>
                    </div>
                    <div className="w-full bg-pink-200 dark:bg-pink-900/30 rounded-full h-1.5">
                      <div className="h-1.5 rounded-full bg-red-500" style={{ width: `${gender.femaleNegPct}%` }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Gender pie + insight */}
              {genderChartData.length > 0 && (
                <div className="grid sm:grid-cols-2 gap-4">
                  <ChartCard title="Gender Distribution">
                    <ResponsiveContainer width="100%" height={130}>
                      <PieChart>
                        <Pie data={genderChartData} dataKey="value" cx="50%" cy="50%" outerRadius={50} innerRadius={28}>
                          {genderChartData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                        </Pie>
                        <Legend iconSize={8} wrapperStyle={{ fontSize: '10px' }} />
                        <Tooltip formatter={(v: number) => [`${v} mentions`, '']} />
                      </PieChart>
                    </ResponsiveContainer>
                  </ChartCard>

                  <div className="rounded-xl border border-slate-200 dark:border-[rgba(245,158,11,0.1)] bg-slate-50 dark:bg-[rgba(15,15,26,0.4)] p-4 flex flex-col justify-center gap-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-[#6b7280]">Gender Insight</p>
                    {gender.malePct > gender.femalePct + 20 && (
                      <p className="text-sm text-slate-700 dark:text-[#cbd5e1]">Coverage is <strong>male-dominated</strong> ({gender.malePct}% male vs {gender.femalePct}% female). Consider whether the topic warrants broader gender representation.</p>
                    )}
                    {gender.femalePct > gender.malePct + 20 && (
                      <p className="text-sm text-slate-700 dark:text-[#cbd5e1]">Coverage is <strong>female-dominant</strong> ({gender.femalePct}% female vs {gender.malePct}% male). This may reflect topic-specific focus or audience demographics.</p>
                    )}
                    {Math.abs(gender.malePct - gender.femalePct) <= 20 && gender.detected > 0 && (
                      <p className="text-sm text-slate-700 dark:text-[#cbd5e1]">Coverage shows <strong>relatively balanced</strong> gender representation ({gender.malePct}% male, {gender.femalePct}% female).</p>
                    )}
                    {gender.maleNegPct > gender.femaleNegPct + 15 && gender.counts.female > 0 && (
                      <p className="text-sm text-slate-700 dark:text-[#cbd5e1] mt-1">Male-referenced coverage carries more negative sentiment ({gender.maleNegPct}% vs {gender.femaleNegPct}%).</p>
                    )}
                    {gender.femaleNegPct > gender.maleNegPct + 15 && gender.counts.male > 0 && (
                      <p className="text-sm text-slate-700 dark:text-[#cbd5e1] mt-1">Female-referenced coverage carries more negative sentiment ({gender.femaleNegPct}% vs {gender.maleNegPct}%).</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </Section>

        {/* ── 4. Social Media Analysis ── */}
        <Section title="Social Media Analysis" icon={<Activity className="w-4 h-4" />}>
          {social.totalSocial === 0 ? (
            <p className="text-sm text-slate-500 dark:text-[#9ca3af]">No social media mentions detected in this run. Coverage is drawn entirely from traditional web and news sources.</p>
          ) : (
            <div className="space-y-4">
              {/* Summary stats */}
              <div className="flex flex-wrap gap-3">
                <div className="flex-1 min-w-[140px] bg-slate-50 dark:bg-[rgba(15,15,26,0.4)] border border-slate-200 dark:border-[rgba(245,158,11,0.1)] rounded-xl p-3 text-center">
                  <p className="text-2xl font-extrabold text-[#f59e0b]">{social.totalSocial}</p>
                  <p className="text-[10px] uppercase tracking-wider text-slate-400 mt-0.5">Social Mentions</p>
                </div>
                <div className="flex-1 min-w-[140px] bg-slate-50 dark:bg-[rgba(15,15,26,0.4)] border border-slate-200 dark:border-[rgba(245,158,11,0.1)] rounded-xl p-3 text-center">
                  <p className="text-2xl font-extrabold text-[#f59e0b]">{social.socialPct}%</p>
                  <p className="text-[10px] uppercase tracking-wider text-slate-400 mt-0.5">of Total Coverage</p>
                </div>
                <div className="flex-1 min-w-[140px] bg-slate-50 dark:bg-[rgba(15,15,26,0.4)] border border-slate-200 dark:border-[rgba(245,158,11,0.1)] rounded-xl p-3 text-center">
                  <p className="text-2xl font-extrabold text-slate-700 dark:text-[#e0e7ff]">{social.totalNonSocial}</p>
                  <p className="text-[10px] uppercase tracking-wider text-slate-400 mt-0.5">Non-Social Sources</p>
                </div>
                {social.topByVolume && (
                  <div className="flex-1 min-w-[140px] bg-slate-50 dark:bg-[rgba(15,15,26,0.4)] border border-slate-200 dark:border-[rgba(245,158,11,0.1)] rounded-xl p-3 text-center">
                    <p className="text-2xl font-extrabold" style={{ color: social.topByVolume.color }}>{social.topByVolume.count}</p>
                    <p className="text-[10px] uppercase tracking-wider text-slate-400 mt-0.5">Top: {social.topByVolume.label}</p>
                  </div>
                )}
              </div>

              {/* Per-platform cards */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {social.platforms.map(p => (
                  <div key={p.label} className="rounded-xl border border-slate-200 dark:border-[rgba(245,158,11,0.1)] bg-slate-50 dark:bg-[rgba(15,15,26,0.4)] p-4">
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-bold text-sm text-slate-800 dark:text-[#e0e7ff]">{p.label}</span>
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full text-white" style={{ background: p.color }}>{p.count}</span>
                    </div>
                    <div className="space-y-1.5">
                      {[
                        { label: 'Positive', pct: p.posPct, bar: 'bg-emerald-500' },
                        { label: 'Neutral',  pct: p.neuPct, bar: 'bg-amber-400'  },
                        { label: 'Negative', pct: p.negPct, bar: 'bg-red-500'    },
                      ].map(row => (
                        <div key={row.label}>
                          <div className="flex justify-between text-[10px] text-slate-500 dark:text-[#6b7280] mb-0.5">
                            <span>{row.label}</span><span>{row.pct}%</span>
                          </div>
                          <div className="w-full bg-slate-200 dark:bg-[rgba(100,100,140,0.2)] rounded-full h-1.5">
                            <div className={`h-1.5 rounded-full ${row.bar}`} style={{ width: `${row.pct}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Volume chart */}
              <ChartCard title="Mentions by Platform">
                <ResponsiveContainer width="100%" height={Math.max(100, social.platforms.length * 36)}>
                  <BarChart layout="vertical" data={social.platforms} margin={{ left: 8, right: 16 }} barCategoryGap="25%">
                    <XAxis type="number" hide />
                    <YAxis type="category" dataKey="label" width={100} tick={{ fontSize: 11, fill: 'currentColor' }} axisLine={false} tickLine={false} />
                    <Tooltip formatter={(v: number) => [`${v} mentions`, '']} />
                    <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                      {social.platforms.map((p, i) => <Cell key={i} fill={p.color} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>

              {/* Insight */}
              {social.topBySentiment && social.topBySentiment.posPct > 0 && (
                <div className="flex items-start gap-2 p-3 rounded-xl bg-[rgba(245,158,11,0.06)] border border-[rgba(245,158,11,0.2)] text-sm text-slate-700 dark:text-[#cbd5e1]">
                  <Info className="w-4 h-4 text-[#f59e0b] shrink-0 mt-0.5" />
                  <span><strong>{social.topBySentiment.label}</strong> has the most positive social sentiment at {social.topBySentiment.posPct}% — prioritise engagement there for maximum impact.</span>
                </div>
              )}
            </div>
          )}
        </Section>

        {/* ── 5. SWOT ── */}
        <Section title="SWOT Analysis" icon={<Target className="w-4 h-4" />}>
          <div className="grid sm:grid-cols-2 gap-3">
            <SwotQuadrant title="Strengths"     items={swot.strengths}     border="border-emerald-200 dark:border-emerald-800/30" bg="bg-emerald-50/60 dark:bg-emerald-950/15" text="text-emerald-600 dark:text-emerald-400" />
            <SwotQuadrant title="Weaknesses"    items={swot.weaknesses}    border="border-red-200 dark:border-red-800/30"     bg="bg-red-50/60 dark:bg-red-950/15"     text="text-red-600 dark:text-red-400" />
            <SwotQuadrant title="Opportunities" items={swot.opportunities} border="border-blue-200 dark:border-blue-800/30"   bg="bg-blue-50/60 dark:bg-blue-950/15"   text="text-blue-600 dark:text-blue-400" />
            <SwotQuadrant title="Threats"       items={swot.threats}       border="border-orange-200 dark:border-orange-800/30" bg="bg-orange-50/60 dark:bg-orange-950/15" text="text-orange-600 dark:text-orange-400" />
          </div>
        </Section>

        {/* ── 5. Recommendations ── */}
        <Section title="Recommendations" icon={<Lightbulb className="w-4 h-4" />}>
          <div className="space-y-3">
            {recommendations.map((rec, i) => (
              <div key={i} className={`border-l-4 rounded-r-xl p-4 ${rec.color}`}>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-slate-600 dark:text-[#9ca3af]">{rec.icon}</span>
                  <p className="text-sm font-bold text-slate-800 dark:text-[#e0e7ff]">{rec.title}</p>
                </div>
                <p className="text-xs text-slate-600 dark:text-[#9ca3af] leading-relaxed">{rec.body}</p>
              </div>
            ))}
          </div>
        </Section>

        {/* ── 6. Historical Comparison ── */}
        <Section title="Historical Comparison" icon={<History className="w-4 h-4" />}>
          {historyLoading ? (
            <p className="text-sm text-slate-400 dark:text-[#6b7280]">Loading historical data…</p>
          ) : historicalData.length <= 1 ? (
            <p className="text-sm text-slate-500 dark:text-[#9ca3af]">No previous instant monitor runs found for comparison.</p>
          ) : (
            <div className="space-y-4">
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={historicalData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#9ca3af' }} />
                  <YAxis hide />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="mentions" radius={[4, 4, 0, 0]}>
                    {historicalData.map((entry, i) => (
                      <Cell key={i} fill={entry.isCurrent ? ACCENT : '#e2e8f0'} className="dark:[fill:#334155]" />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>

              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-[rgba(245,158,11,0.1)]">
                      <th className="text-left py-2 pr-4 font-semibold text-slate-500 dark:text-[#6b7280]">Run</th>
                      <th className="text-right py-2 pr-4 font-semibold text-slate-500 dark:text-[#6b7280]">Date</th>
                      <th className="text-right py-2 font-semibold text-slate-500 dark:text-[#6b7280]">Mentions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {historicalData.map((row, i) => (
                      <tr key={i} className={`border-b border-slate-100 dark:border-[rgba(245,158,11,0.06)] ${row.isCurrent ? 'font-semibold' : ''}`}>
                        <td className="py-2 pr-4 text-slate-700 dark:text-[#e0e7ff]">
                          {row.isCurrent ? <span className="text-[#f59e0b]">▶ This Run</span> : row.label}
                        </td>
                        <td className="py-2 pr-4 text-right text-slate-400 dark:text-[#6b7280]">
                          {row.isCurrent ? shortDate(result.created_at) : row.label}
                        </td>
                        <td className={`py-2 text-right ${row.isCurrent ? 'text-[#f59e0b]' : 'text-slate-700 dark:text-[#e0e7ff]'}`}>
                          {row.mentions}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </Section>

      </div>
    </div>
  );
}
