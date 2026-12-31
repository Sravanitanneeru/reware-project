import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  ShieldAlert,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCurrency, formatPct } from '../../engine/validationEngine';
import type { DisplayPreferences, NavSectionId, ValidationReport } from '../../types/filing';
import { ReWearLogo } from '../ReWearLogo';
import { ComplianceMatrix } from '../ComplianceMatrix';

interface OverviewViewProps {
  report: ValidationReport;
  prefs: DisplayPreferences;
  darkMode: boolean;
  onNavigate: (section: NavSectionId) => void;
}

const CIRCULAR_HERO_PATH = '/src/assets/images/rewear_circular_hero_1798558497544.jpg';

export function OverviewView({ report, prefs, darkMode, onNavigate }: OverviewViewProps) {
  const [heroError, setHeroError] = useState(false);
  const [briefStep, setBriefStep] = useState(0);
  const { totals, qualityScore, annualMetrics, complianceMatrix } = report;

  const yearRangeLabel =
    totals.yearsCovered.length > 0
      ? `${totals.yearsCovered[0]}–${totals.yearsCovered[totals.yearsCovered.length - 1]}`
      : 'No data';

  const briefSlides = useMemo(() => {
    const first = annualMetrics[0];
    const latest = annualMetrics[annualMetrics.length - 1];
    const lowest = totals.lowestProfitYear;
    const peak = totals.highestRevenueYear;
    return [
      {
        label: '01 · Growth',
        headline:
          first && latest && first.year !== latest.year
            ? `${first.year} → ${latest.year} Scale-Up`
            : 'Company Turnover',
        body:
          first && latest
            ? `Annual revenue moved from ${formatCurrency(first.revenueLakhs, prefs.unit, { decimals: prefs.decimals })} (${first.year}) to ${formatCurrency(latest.revenueLakhs, prefs.unit, { decimals: prefs.decimals })} (${latest.year}), a verified ${yearRangeLabel} sum of ${formatCurrency(totals.cleanRevenueSumLakhs, prefs.unit, { decimals: prefs.decimals })}.`
            : 'Upload filings to generate a verified revenue summary.',
        cta: 'View Financial Analysis',
        target: 'financials' as NavSectionId,
      },
      {
        label: '02 · Stress Year',
        headline: lowest ? `Lowest Profit in ${lowest.year}` : 'Profitability Check',
        body: lowest
          ? `${lowest.year} (${lowest.financialYear}) recorded ${formatCurrency(lowest.profitLakhs, prefs.unit, { signed: true, decimals: prefs.decimals })} net P&L (${formatPct(lowest.netMarginPct)} margin) as implied costs rose faster than turnover.`
          : 'Insufficient annual records to evaluate profitability dips.',
        cta: 'Inspect Profit Bridge',
        target: 'financials' as NavSectionId,
      },
      {
        label: '03 · Peak & Recovery',
        headline: peak ? `Peak Revenue in ${peak.year}` : 'Recovery Status',
        body: peak
          ? `${peak.year} delivered ${formatCurrency(peak.revenueLakhs, prefs.unit, { decimals: prefs.decimals })} revenue and ${formatCurrency(peak.profitLakhs, prefs.unit, { signed: true, decimals: prefs.decimals })} net profit (${formatPct(peak.netMarginPct)} margin).`
          : 'Peak performance will appear once valid records are loaded.',
        cta: 'Read Our Story',
        target: 'story' as NavSectionId,
      },
      {
        label: '04 · Audit Findings',
        headline: `${totals.confirmedErrorCount} Errors & ${totals.warningCount} Warnings`,
        body: `Engine preserved all ${totals.rawRecordCount} raw filings and flagged ${totals.duplicateCount} duplicate, ${totals.conflictCount} value conflict, and ${totals.missingFilingCount} missing mandatory filing without deleting source records.`,
        cta: 'Open Risk & Alerts',
        target: 'risks' as NavSectionId,
      },
      {
        label: '05 · Bottom Line',
        headline: `Data Quality Score: ${qualityScore.score}/100`,
        body: `Cumulative verified net P&L stands at ${formatCurrency(totals.cleanProfitSumLakhs, prefs.unit, { signed: totals.cleanProfitSumLakhs > 0, decimals: prefs.decimals })} (${formatPct(totals.cumulativeMarginPct)} margin). Export JSON, CSV, or A4 PDF anytime.`,
        cta: 'Open Downloads',
        target: 'downloads' as NavSectionId,
      },
    ];
  }, [annualMetrics, totals, qualityScore.score, prefs.unit, prefs.decimals, yearRangeLabel]);

  const activeBrief = briefSlides[briefStep] ?? briefSlides[0];

  const divisor = prefs.unit === 'crores' ? 100 : 1;
  const suffix = prefs.unit === 'crores' ? ' Cr' : ' L';

  const miniChartData = useMemo(
    () =>
      annualMetrics.map((m) => ({
        year: String(m.year),
        revenue: Number((m.revenueLakhs / divisor).toFixed(2)),
        profit: Number((m.profitLakhs / divisor).toFixed(2)),
        revenueLakhs: m.revenueLakhs,
        profitLakhs: m.profitLakhs,
        netMarginPct: m.netMarginPct,
      })),
    [annualMetrics, divisor]
  );

  const axisColor = darkMode ? '#A4B2A8' : '#525D55';
  const gridColor = darkMode ? '#26312A' : '#E7F0E7';

  return (
    <div className="space-y-7">
      {/* Hero Section */}
      <section className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl overflow-hidden shadow-xs">
        <div className="grid grid-cols-1 xl:grid-cols-12 items-stretch">
          <div className="xl:col-span-6 p-6 sm:p-9 lg:p-10 flex flex-col justify-center">
            <p className="text-xs font-semibold text-[#3B8B5A] dark:text-[#6EC28E]">
              Company Intelligence Dossier · Simulated Sample Data
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] leading-[1.12] font-medium text-[#174D35] dark:text-[#F2F7F3] tracking-tight text-balance mt-3">
              Every Company Has a Story. Discover What the Numbers Reveal.
            </h1>
            <p className="text-[15px] sm:text-base leading-relaxed text-[#465149] dark:text-[#B9C5BC] mt-4 max-w-[58ch]">
              Explore ReWear’s journey from a small sustainable fashion startup to a growing business transforming textile waste into new opportunities.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('story')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#174D35] text-[#FFFFFF] rounded-xl hover:bg-[#103827] dark:bg-[#3B8B5A] dark:hover:bg-[#2E7449] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Explore Company Story
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('financials')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#E7F0E7] dark:bg-[#24322A] text-[#174D35] dark:text-[#DDEAE0] rounded-xl hover:bg-[#D7E6D7] dark:hover:bg-[#2E3F35] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                View Financial Performance
              </button>
            </div>
          </div>

          <div className="xl:col-span-6 bg-[#F8F6EF] border-t xl:border-t-0 xl:border-l border-[#E7F0E7] dark:border-[#26312A] flex items-center justify-center p-4 sm:p-6 min-h-[250px]">
            {!heroError ? (
              <img
                src={CIRCULAR_HERO_PATH}
                alt="Old unused garments on the left transforming through forest-green circular recycling arrows and botanical leaves into a canvas handbag, upcycled denim jacket, woven scarf, and cushion cover on the right"
                referrerPolicy="no-referrer"
                onError={() => setHeroError(true)}
                className="w-full h-full max-h-[320px] object-contain rounded-xl"
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-center p-8">
                <ReWearLogo variant="full" className="h-28 w-auto mb-3" />
                <p className="text-sm text-[#465149]">Old Clothes → Circular Recycling → New Stories</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 5 Summary Cards */}
      <section aria-label="Key summary metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <div className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-5 shadow-xs">
          <p className="text-xs font-medium text-[#525D55] dark:text-[#A4B2A8]">Total Revenue</p>
          <p className="font-mono text-2xl font-semibold text-[#174D35] dark:text-[#F2F7F3] mt-2 tabular-nums">
            {formatCurrency(totals.cleanRevenueSumLakhs, prefs.unit, { decimals: prefs.decimals })}
          </p>
          <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-2 tabular-nums">
            {yearRangeLabel} · Verified total
          </p>
        </div>

        <div className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-5 shadow-xs">
          <p className="text-xs font-medium text-[#525D55] dark:text-[#A4B2A8]">Total Profit</p>
          <p
            className={`font-mono text-2xl font-semibold mt-2 tabular-nums ${
              totals.cleanProfitSumLakhs >= 0
                ? 'text-[#174D35] dark:text-[#6EC28E]'
                : 'text-[#B91C1C] dark:text-[#F87171]'
            }`}
          >
            {formatCurrency(totals.cleanProfitSumLakhs, prefs.unit, {
              signed: totals.cleanProfitSumLakhs > 0,
              decimals: prefs.decimals,
            })}
          </p>
          <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-2 tabular-nums">
            Net margin: {formatPct(totals.cumulativeMarginPct)}
          </p>
        </div>

        <div className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-5 shadow-xs">
          <p className="text-xs font-medium text-[#525D55] dark:text-[#A4B2A8]">Revenue Growth</p>
          <p className="font-mono text-2xl font-semibold text-[#174D35] dark:text-[#F2F7F3] mt-2 tabular-nums">
            {formatPct(totals.latestYoYRevenuePct, { signed: true })}
          </p>
          <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-2 tabular-nums">
            {totals.yearsCovered.length >= 2
              ? `Latest YoY (${totals.yearsCovered[totals.yearsCovered.length - 1]})`
              : 'Insufficient years'}
          </p>
        </div>

        <div className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-5 shadow-xs">
          <p className="text-xs font-medium text-[#525D55] dark:text-[#A4B2A8]">Number of Filings</p>
          <p className="font-mono text-2xl font-semibold text-[#252A26] dark:text-[#F2F7F3] mt-2 tabular-nums">
            {totals.uniqueRecordCount}
          </p>
          <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-2 tabular-nums">
            {totals.rawRecordCount} raw ({totals.duplicateCount} duplicate)
          </p>
        </div>

        <div className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-5 shadow-xs sm:col-span-2 lg:col-span-1">
          <p className="text-xs font-medium text-[#525D55] dark:text-[#A4B2A8]">Data Quality Score</p>
          <p
            className={`font-mono text-2xl font-semibold mt-2 tabular-nums ${
              qualityScore.score >= 85
                ? 'text-[#174D35] dark:text-[#6EC28E]'
                : qualityScore.score >= 60
                  ? 'text-[#92400E] dark:text-[#FBBF24]'
                  : 'text-[#B91C1C] dark:text-[#F87171]'
            }`}
          >
            {qualityScore.score}/100
          </p>
          <div className="h-1.5 bg-[#E7F0E7] dark:bg-[#232F28] rounded-full overflow-hidden mt-2.5">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                qualityScore.score >= 85
                  ? 'bg-[#3B8B5A]'
                  : qualityScore.score >= 60
                    ? 'bg-[#D97706]'
                    : 'bg-[#DC2626]'
              }`}
              style={{ width: `${qualityScore.score}%` }}
            />
          </div>
        </div>
      </section>

      {/* 60-Second Executive Brief Strip */}
      <section
        aria-label="60-second executive brief"
        className="bg-[#174D35] dark:bg-[#162920] text-[#F8F6EF] rounded-2xl p-5 sm:p-6 border border-[#174D35] dark:border-[#2C4537] shadow-xs"
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#C8E0CC]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#FFFFFF]">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                60-Second Executive Brief
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{activeBrief.label}</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-medium text-[#FFFFFF] mt-1.5">
              {activeBrief.headline}
            </h2>
            <p className="text-xs sm:text-sm text-[#DCEADC] mt-1.5 max-w-3xl leading-relaxed">
              {activeBrief.body}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate(activeBrief.target)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#FFFFFF] text-[#174D35] rounded-lg hover:bg-[#E7F0E7] transition-colors whitespace-nowrap cursor-pointer"
            >
              {activeBrief.cta}
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <div className="inline-flex items-center gap-1 pl-1">
              <button
                type="button"
                aria-label="Previous brief slide"
                onClick={() => setBriefStep((s) => (s - 1 + briefSlides.length) % briefSlides.length)}
                className="p-2 rounded-lg bg-[#FFFFFF]/10 hover:bg-[#FFFFFF]/20 text-[#FFFFFF] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Next brief slide"
                onClick={() => setBriefStep((s) => (s + 1) % briefSlides.length)}
                className="p-2 rounded-lg bg-[#FFFFFF]/10 hover:bg-[#FFFFFF]/20 text-[#FFFFFF] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Step dots / tabs */}
        <div className="mt-4 pt-3.5 border-t border-[#FFFFFF]/15 flex items-center gap-2 overflow-x-auto">
          {briefSlides.map((slide, idx) => (
            <button
              key={slide.label}
              type="button"
              onClick={() => setBriefStep(idx)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-mono whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                idx === briefStep
                  ? 'bg-[#FFFFFF] text-[#174D35] font-semibold'
                  : 'text-[#C8E0CC] hover:bg-[#FFFFFF]/10'
              }`}
            >
              {slide.label}
            </button>
          ))}
        </div>
      </section>

      {/* Executive Cockpit Row: Live Mini Revenue vs Profit Chart + Compliance Health Strip */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <div className="xl:col-span-7 bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
            <div>
              <h2 className="font-display text-lg font-medium text-[#252A26] dark:text-[#F2F7F3]">
                {annualMetrics.length}-Year Revenue &amp; Profit Snapshot
              </h2>
              <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-0.5">
                Cleaned, deduplicated figures ({yearRangeLabel}).
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('financials')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#174D35] dark:text-[#6EC28E] hover:underline cursor-pointer whitespace-nowrap"
            >
              Raw vs Clean &amp; Waterfall
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="w-full h-[230px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={miniChartData} margin={{ top: 6, right: 8, left: 0, bottom: 2 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="year" tick={{ fill: axisColor, fontSize: 12, fontFamily: 'IBM Plex Mono' }} axisLine={{ stroke: gridColor }} tickLine={false} />
                <YAxis tick={{ fill: axisColor, fontSize: 11, fontFamily: 'IBM Plex Mono' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}${suffix}`} width={64} />
                <ReferenceLine y={0} stroke={darkMode ? '#4A574E' : '#B8C4BA'} />
                <Tooltip
                  cursor={{ fill: darkMode ? '#222D26' : '#F8F6EF' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const row = payload[0].payload;
                    return (
                      <div className="bg-[#252A26] dark:bg-[#111613] text-[#F8F6EF] rounded-lg px-3 py-2 text-xs shadow-lg border border-[#3B8B5A]/40">
                        <p className="font-mono font-semibold mb-1">{row.year}</p>
                        <p className="font-mono tabular-nums">Rev: {formatCurrency(row.revenueLakhs, prefs.unit, { decimals: prefs.decimals })}</p>
                        <p className="font-mono tabular-nums">P&amp;L: {formatCurrency(row.profitLakhs, prefs.unit, { signed: true, decimals: prefs.decimals })}</p>
                        <p className="font-mono tabular-nums text-[#C9D8CC]">Margin: {formatPct(row.netMarginPct)}</p>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="revenue" name="Revenue" fill="#174D35" radius={[5, 5, 0, 0]} maxBarSize={36} />
                <Bar dataKey="profit" name="Net P&L" radius={[5, 5, 0, 0]} maxBarSize={36}>
                  {miniChartData.map((entry) => (
                    <Cell key={`mini-${entry.year}`} fill={entry.profit < 0 ? '#DC2626' : '#3B8B5A'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 pt-3.5 border-t border-[#E7F0E7] dark:border-[#26312A] flex flex-wrap items-center justify-between gap-2 text-xs text-[#525D55] dark:text-[#A4B2A8]">
            <span>
              Raw dirty total: <strong className="font-mono text-[#92400E] dark:text-[#FBBF24] tabular-nums">{formatCurrency(totals.rawModeTotalRevenueLakhs, prefs.unit, { decimals: prefs.decimals })}</strong>
            </span>
            <span>
              Cleaned total: <strong className="font-mono text-[#174D35] dark:text-[#6EC28E] tabular-nums">{formatCurrency(totals.cleanRevenueSumLakhs, prefs.unit, { decimals: prefs.decimals })}</strong>
            </span>
          </div>
        </div>

        {/* Compact Annual Compliance Health Strip */}
        <div className="xl:col-span-5 bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <h2 className="font-display text-lg font-medium text-[#252A26] dark:text-[#F2F7F3]">
                  Annual Compliance Health
                </h2>
                <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-0.5">
                  Mandatory AOC-4 &amp; MGT-7 status by year.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('risks')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#92400E] dark:text-[#FBBF24] hover:underline cursor-pointer whitespace-nowrap"
              >
                Full Matrix
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
            <ComplianceMatrix rows={complianceMatrix} compact onSelectYear={() => onNavigate('risks')} />
          </div>

          <div className="mt-4 pt-3.5 border-t border-[#E7F0E7] dark:border-[#26312A] flex items-center justify-between text-xs">
            <span className="text-[#525D55] dark:text-[#A4B2A8]">Latest Paid-Up Capital</span>
            <span className="font-mono font-semibold text-[#174D35] dark:text-[#6EC28E] tabular-nums">
              {formatCurrency(totals.latestPaidUpCapitalLakhs, prefs.unit, { decimals: prefs.decimals })}
            </span>
          </div>
        </div>
      </section>

      {/* Quick Navigation Action Cards */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('risks')}
          className="text-left bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] hover:border-[#B45309] rounded-2xl p-5 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs font-medium text-[#92400E] dark:text-[#FBBF24]">
            <span className="inline-flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
              Risk &amp; Alerts
            </span>
            <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
          </div>
          <p className="font-display text-lg font-medium text-[#252A26] dark:text-[#F2F7F3] mt-1.5">
            {totals.confirmedErrorCount} errors &amp; {totals.warningCount} warnings
          </p>
          <p className="text-xs text-[#525D55] dark:text-[#A4B2A8] mt-1">
            Inspect duplicates, conflicts, missing filings, and cost swings.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('filings')}
          className="text-left bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] hover:border-[#3B8B5A] rounded-2xl p-5 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs font-medium text-[#174D35] dark:text-[#6EC28E]">
            <span className="inline-flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              Filing Register
            </span>
            <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
          </div>
          <p className="font-display text-lg font-medium text-[#252A26] dark:text-[#F2F7F3] mt-1.5">
            {totals.rawRecordCount} preserved records
          </p>
          <p className="text-xs text-[#525D55] dark:text-[#A4B2A8] mt-1">
            Search, sort, inspect raw JSON, or upload custom filings.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('downloads')}
          className="text-left bg-[#E7F0E7] dark:bg-[#1B2720] border border-[#CFE0D0] dark:border-[#2C3E33] hover:border-[#3B8B5A] rounded-2xl p-5 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs font-medium text-[#174D35] dark:text-[#6EC28E]">
            <span className="inline-flex items-center gap-1.5">
              {qualityScore.score >= 85 ? (
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              Export Ready
            </span>
            <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
          </div>
          <p className="font-display text-lg font-medium text-[#252A26] dark:text-[#F2F7F3] mt-1.5">
            Download JSON &amp; CSV
          </p>
          <p className="text-xs text-[#465149] dark:text-[#B9C5BC] mt-1">
            Export original data, cleaned audit report, or Excel summary.
          </p>
        </button>
      </section>

      {/* Editorial Circular Fashion Visual Strip */}
      <section aria-label="Inside ReWear circular operations">
        <div className="flex items-end justify-between gap-4 mb-3.5">
          <div>
            <h2 className="font-display text-lg font-medium text-[#174D35] dark:text-[#F2F7F3]">
              Inside the Circular Business Model
            </h2>
            <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-0.5">
              Illustrative studio imagery depicting how collected garments become retail products.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              src: '/src/assets/images/rewear_collection_centre_1798559684244.jpg',
              alt: 'Sunlit Indian sustainable clothing collection centre with sorted garments in woven baskets',
              step: '01. Collect & Sort',
              caption: 'Community drop-off centres & retail partners',
              target: 'story' as const,
            },
            {
              src: '/src/assets/images/rewear_workshop_craft_1798559682108.jpg',
              alt: 'Artisan hands tailoring reclaimed indigo denim and organic cotton in a bright workshop',
              step: '02. Repair & Upcycle',
              caption: 'Skilled tailoring gives discarded fabrics new life',
              target: 'sustainability' as const,
            },
            {
              src: '/src/assets/images/rewear_upcycled_products_1798559682244.jpg',
              alt: 'Forest-green recycled canvas handbag, reclaimed denim jacket, woven scarf, and embroidered cushion',
              step: '03. ReWear Collection',
              caption: 'Handbags, jackets, accessories & home décor',
              target: 'profile' as const,
            },
          ].map((card) => (
            <button
              key={card.step}
              type="button"
              onClick={() => onNavigate(card.target)}
              className="group relative rounded-2xl overflow-hidden border border-[#DCE4DC] dark:border-[#26312A] bg-[#E7F0E7] dark:bg-[#19211C] text-left aspect-[16/10] cursor-pointer"
            >
              <img
                src={card.src}
                alt={card.alt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#10261D]/85 via-[#10261D]/45 to-transparent p-4">
                <p className="text-xs font-semibold text-[#E7F0E7]">{card.step}</p>
                <p className="text-xs text-[#FFFFFF]/90 mt-0.5">{card.caption}</p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
