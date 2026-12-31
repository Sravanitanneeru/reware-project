import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, RotateCcw, SlidersHorizontal } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCurrency, formatPct } from '../../engine/validationEngine';
import type { CurrencyUnit, DisplayPreferences, ValidationReport } from '../../types/filing';

interface FinancialAnalysisViewProps {
  report: ValidationReport;
  prefs: DisplayPreferences;
  onUnitChange: (unit: CurrencyUnit) => void;
  darkMode: boolean;
}

export function FinancialAnalysisView({ report, prefs, onUnitChange, darkMode }: FinancialAnalysisViewProps) {
  const [selectedFy, setSelectedFy] = useState<string>('all');
  const [dataMode, setDataMode] = useState<'clean' | 'raw'>('clean');

  const years = report.annualMetrics.map((m) => m.year);
  const [yearA, setYearA] = useState<number>(() => (years.includes(2023) ? 2023 : years[0] ?? 2021));
  const [yearB, setYearB] = useState<number>(() => (years.includes(2024) ? 2024 : years[years.length - 1] ?? 2025));

  // Illustrative What-If projection sliders (anchored to latest validated year)
  const latestMetric = report.annualMetrics[report.annualMetrics.length - 1] ?? null;
  const [simGrowthPct, setSimGrowthPct] = useState<number>(20);
  const [simMarginPct, setSimMarginPct] = useState<number>(() => {
    if (latestMetric?.netMarginPct !== null && latestMetric?.netMarginPct !== undefined) {
      return Math.max(-10, Math.min(25, Math.round(latestMetric.netMarginPct)));
    }
    return 12;
  });

  const { annualMetrics, rawAnnualMetrics, complianceMatrix, totals } = report;
  const divisor = prefs.unit === 'crores' ? 100 : 1;
  const suffix = prefs.unit === 'crores' ? ' Cr' : ' L';

  const activeSource = useMemo(() => {
    if (dataMode === 'raw') {
      return rawAnnualMetrics.map((r) => ({
        year: r.year,
        financialYear: r.financialYear,
        revenueLakhs: r.revenueLakhs,
        profitLakhs: r.profitLakhs,
        expensesLakhs: r.expensesLakhs,
        netMarginPct: r.netMarginPct,
        yoyRevenuePct: r.yoyRevenuePct,
        note: r.distortionNote ?? 'Matches audited filing.',
        isDistorted: r.distortionNote !== null,
      }));
    }
    return annualMetrics.map((m) => ({
      year: m.year,
      financialYear: m.financialYear,
      revenueLakhs: m.revenueLakhs,
      profitLakhs: m.profitLakhs,
      expensesLakhs: m.expensesLakhs,
      netMarginPct: m.netMarginPct,
      yoyRevenuePct: m.yoyRevenuePct,
      note: m.plainExplanation,
      isDistorted: false,
    }));
  }, [dataMode, annualMetrics, rawAnnualMetrics]);

  const visibleMetrics = useMemo(
    () => (selectedFy === 'all' ? activeSource : activeSource.filter((m) => String(m.year) === selectedFy)),
    [activeSource, selectedFy]
  );

  const chartData = useMemo(
    () =>
      visibleMetrics.map((m) => ({
        year: String(m.year),
        financialYear: m.financialYear,
        revenue: Number((m.revenueLakhs / divisor).toFixed(2)),
        profit: Number((m.profitLakhs / divisor).toFixed(2)),
        expenses: Number((m.expensesLakhs / divisor).toFixed(2)),
        yoyRevenuePct: m.yoyRevenuePct,
        netMarginPct: m.netMarginPct,
        revenueLakhs: m.revenueLakhs,
        profitLakhs: m.profitLakhs,
        isDistorted: m.isDistorted,
      })),
    [visibleMetrics, divisor]
  );

  const highestRevRow = activeSource.length
    ? activeSource.reduce((best, cur) => (cur.revenueLakhs > best.revenueLakhs ? cur : best), activeSource[0])
    : null;
  const lowestProfRow = activeSource.length
    ? activeSource.reduce((worst, cur) => (cur.profitLakhs < worst.profitLakhs ? cur : worst), activeSource[0])
    : null;

  const totalRevActive = dataMode === 'raw' ? totals.rawModeTotalRevenueLakhs : totals.cleanRevenueSumLakhs;
  const revDistortion = Number((totals.rawModeTotalRevenueLakhs - totals.cleanRevenueSumLakhs).toFixed(2));

  // Year-vs-Year Profit Bridge (Waterfall) using cleaned validated metrics
  const metricA = annualMetrics.find((m) => m.year === yearA) ?? annualMetrics[0];
  const metricB = annualMetrics.find((m) => m.year === yearB) ?? annualMetrics[annualMetrics.length - 1];

  const bridgeData = useMemo(() => {
    if (!metricA || !metricB) return [];
    const revDelta = Number((metricB.revenueLakhs - metricA.revenueLakhs).toFixed(2));
    const costDelta = Number((metricB.expensesLakhs - metricA.expensesLakhs).toFixed(2));
    const costImpact = Number((-costDelta).toFixed(2)); // Cost increase lowers profit
    const afterRev = Number((metricA.profitLakhs + revDelta).toFixed(2));

    const toDisplay = (v: number) => Number((v / divisor).toFixed(2));
    const range = (start: number, end: number): [number, number] => [
      toDisplay(Math.min(start, end)),
      toDisplay(Math.max(start, end)),
    ];

    return [
      {
        label: `${metricA.year} P&L`,
        range: range(0, metricA.profitLakhs),
        rawDelta: metricA.profitLakhs,
        fill: metricA.profitLakhs >= 0 ? '#174D35' : '#DC2626',
        description: `Starting net result in ${metricA.year}`,
      },
      {
        label: 'Revenue Δ',
        range: range(metricA.profitLakhs, afterRev),
        rawDelta: revDelta,
        fill: revDelta >= 0 ? '#3B8B5A' : '#DC2626',
        description: `Revenue moved from ${formatCurrency(metricA.revenueLakhs, prefs.unit)} to ${formatCurrency(metricB.revenueLakhs, prefs.unit)}`,
      },
      {
        label: 'Cost Impact',
        range: range(afterRev, metricB.profitLakhs),
        rawDelta: costImpact,
        fill: costImpact >= 0 ? '#3B8B5A' : '#D97706',
        description: `Implied total costs moved from ${formatCurrency(metricA.expensesLakhs, prefs.unit)} to ${formatCurrency(metricB.expensesLakhs, prefs.unit)}`,
      },
      {
        label: `${metricB.year} P&L`,
        range: range(0, metricB.profitLakhs),
        rawDelta: metricB.profitLakhs,
        fill: metricB.profitLakhs >= 0 ? '#174D35' : '#DC2626',
        description: `Ending net result in ${metricB.year}`,
      },
    ];
  }, [metricA, metricB, divisor, prefs.unit]);

  // Investor View: Paid-up Capital & Total Assets Growth
  const balanceSheetData = useMemo(
    () =>
      annualMetrics.map((m) => ({
        year: String(m.year),
        paidUpCapital: m.paidUpCapitalLakhs !== null ? Number((m.paidUpCapitalLakhs / divisor).toFixed(2)) : null,
        totalAssets: m.totalAssetsLakhs !== null ? Number((m.totalAssetsLakhs / divisor).toFixed(2)) : null,
        rawCapital: m.paidUpCapitalLakhs,
        rawAssets: m.totalAssetsLakhs,
      })),
    [annualMetrics, divisor]
  );

  // Cumulative Revenue & Profit Curve
  const cumulativeData = useMemo(() => {
    let runningRev = 0;
    let runningProfit = 0;
    return activeSource.map((m) => {
      runningRev += m.revenueLakhs;
      runningProfit += m.profitLakhs;
      return {
        year: String(m.year),
        cumRevenue: Number((runningRev / divisor).toFixed(2)),
        cumProfit: Number((runningProfit / divisor).toFixed(2)),
        rawCumRevenue: Number(runningRev.toFixed(2)),
        rawCumProfit: Number(runningProfit.toFixed(2)),
      };
    });
  }, [activeSource, divisor]);

  // Normalized 0–100 FY Comparison Radar Scorecard
  const radarData = useMemo(() => {
    if (!metricA || !metricB || annualMetrics.length === 0) return [];
    const maxRev = Math.max(...annualMetrics.map((m) => m.revenueLakhs), 1);
    const minProf = Math.min(...annualMetrics.map((m) => m.profitLakhs), 0);
    const maxProf = Math.max(...annualMetrics.map((m) => m.profitLakhs), 1);
    const profSpan = Math.max(maxProf - minProf, 1);

    const margins = annualMetrics.map((m) => m.netMarginPct ?? 0);
    const minMargin = Math.min(...margins, 0);
    const maxMargin = Math.max(...margins, 1);
    const marginSpan = Math.max(maxMargin - minMargin, 1);

    const maxAssets = Math.max(...annualMetrics.map((m) => m.totalAssetsLakhs ?? 0), 1);

    const complianceScoreForYear = (yr: number) => {
      const row = complianceMatrix.find((r) => r.year === yr);
      if (!row || row.cells.length === 0) return 50;
      const applicable = row.cells.filter((c) => c.status !== 'Event-Based');
      if (applicable.length === 0) return 100;
      const ok = applicable.filter((c) => c.status === 'Verified').length;
      return Math.round((ok / applicable.length) * 100);
    };

    const norm = (val: number, min: number, span: number) =>
      Math.max(0, Math.min(100, Math.round(((val - min) / span) * 100)));

    return [
      {
        axis: 'Revenue',
        yearA: Math.round((metricA.revenueLakhs / maxRev) * 100),
        yearB: Math.round((metricB.revenueLakhs / maxRev) * 100),
        rawA: formatCurrency(metricA.revenueLakhs, prefs.unit, { decimals: prefs.decimals }),
        rawB: formatCurrency(metricB.revenueLakhs, prefs.unit, { decimals: prefs.decimals }),
      },
      {
        axis: 'Net Profit',
        yearA: norm(metricA.profitLakhs, minProf, profSpan),
        yearB: norm(metricB.profitLakhs, minProf, profSpan),
        rawA: formatCurrency(metricA.profitLakhs, prefs.unit, { signed: true, decimals: prefs.decimals }),
        rawB: formatCurrency(metricB.profitLakhs, prefs.unit, { signed: true, decimals: prefs.decimals }),
      },
      {
        axis: 'Margin %',
        yearA: norm(metricA.netMarginPct ?? 0, minMargin, marginSpan),
        yearB: norm(metricB.netMarginPct ?? 0, minMargin, marginSpan),
        rawA: formatPct(metricA.netMarginPct),
        rawB: formatPct(metricB.netMarginPct),
      },
      {
        axis: 'Asset Base',
        yearA: metricA.totalAssetsLakhs !== null ? Math.round((metricA.totalAssetsLakhs / maxAssets) * 100) : 0,
        yearB: metricB.totalAssetsLakhs !== null ? Math.round((metricB.totalAssetsLakhs / maxAssets) * 100) : 0,
        rawA: metricA.totalAssetsLakhs !== null ? formatCurrency(metricA.totalAssetsLakhs, prefs.unit, { decimals: prefs.decimals }) : 'Missing',
        rawB: metricB.totalAssetsLakhs !== null ? formatCurrency(metricB.totalAssetsLakhs, prefs.unit, { decimals: prefs.decimals }) : 'Missing',
      },
      {
        axis: 'Filing Health',
        yearA: complianceScoreForYear(metricA.year),
        yearB: complianceScoreForYear(metricB.year),
        rawA: `${complianceScoreForYear(metricA.year)}%`,
        rawB: `${complianceScoreForYear(metricB.year)}%`,
      },
    ];
  }, [metricA, metricB, annualMetrics, complianceMatrix, prefs.unit, prefs.decimals]);

  // Projected next-year values for illustrative What-If simulator
  const projectedYear = latestMetric ? latestMetric.year + 1 : 2026;
  const simRevenueLakhs = latestMetric ? Number((latestMetric.revenueLakhs * (1 + simGrowthPct / 100)).toFixed(2)) : 0;
  const simProfitLakhs = Number((simRevenueLakhs * (simMarginPct / 100)).toFixed(2));
  const simExpensesLakhs = Number((simRevenueLakhs - simProfitLakhs).toFixed(2));
  const simProfitDelta = latestMetric ? Number((simProfitLakhs - latestMetric.profitLakhs).toFixed(2)) : 0;

  const axisText = darkMode ? '#A4B2A8' : '#465149';
  const gridColor = darkMode ? '#26312A' : '#E7F0E7';
  const tooltipBg = darkMode ? '#111613' : '#252A26';

  return (
    <div className="space-y-6">
      <header className="flex flex-col xl:flex-row xl:items-end xl:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#3B8B5A] dark:text-[#6EC28E]">Verified Annual Statements</p>
          <h1 className="font-display text-3xl font-medium text-[#174D35] dark:text-[#F2F7F3] mt-1 tracking-tight">
            Financial Analysis
          </h1>
          <p className="text-sm text-[#525D55] dark:text-[#A4B2A8] mt-1">
            Compare raw uncleaned filings against validated figures, inspect profit bridges, and track capital growth.
          </p>
        </div>

        {/* Controls: Data Mode Toggle + FY Filter + Currency Unit */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Raw vs Cleaned Toggle */}
          <div className="inline-flex items-center p-1 bg-[#E7F0E7] dark:bg-[#222D26] rounded-xl" role="group" aria-label="Data integrity mode">
            <button
              type="button"
              onClick={() => setDataMode('clean')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                dataMode === 'clean'
                  ? 'bg-[#174D35] text-[#FFFFFF]'
                  : 'text-[#39423B] dark:text-[#B9C5BC] hover:text-[#174D35]'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              Cleaned Data
            </button>
            <button
              type="button"
              onClick={() => setDataMode('raw')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                dataMode === 'raw'
                  ? 'bg-[#B45309] text-[#FFFFFF]'
                  : 'text-[#39423B] dark:text-[#B9C5BC] hover:text-[#92400E]'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
              Raw (Uncleaned)
            </button>
          </div>

          <select
            aria-label="Filter by financial year"
            value={selectedFy}
            onChange={(e) => setSelectedFy(e.target.value)}
            className="px-3 py-1.5 text-xs font-medium bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#2C3830] rounded-lg text-[#252A26] dark:text-[#F2F7F3]"
          >
            <option value="all">All Years ({activeSource.length})</option>
            {activeSource.map((m) => (
              <option key={m.year} value={String(m.year)}>
                {m.year} ({m.financialYear})
              </option>
            ))}
          </select>

          <div className="inline-flex items-center p-1 bg-[#E7F0E7] dark:bg-[#222D26] rounded-lg" role="group" aria-label="Currency unit">
            <button
              type="button"
              onClick={() => onUnitChange('lakhs')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                prefs.unit === 'lakhs' ? 'bg-[#174D35] text-[#FFFFFF]' : 'text-[#39423B] dark:text-[#B9C5BC]'
              }`}
            >
              ₹ Lakhs
            </button>
            <button
              type="button"
              onClick={() => onUnitChange('crores')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                prefs.unit === 'crores' ? 'bg-[#174D35] text-[#FFFFFF]' : 'text-[#39423B] dark:text-[#B9C5BC]'
              }`}
            >
              ₹ Crore
            </button>
          </div>
        </div>
      </header>

      {/* Diagnostic Banner when Raw Mode is active */}
      {(() => {
        const distortedYears = rawAnnualMetrics.filter((r) => r.distortionNote);
        if (dataMode === 'raw') {
          return (
            <div className="bg-[#FEF7E8] dark:bg-[#2E2514] border border-[#F3D59B] dark:border-[#5E4B23] rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-5 h-5 text-[#B45309] dark:text-[#FBBF24] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-[#92400E] dark:text-[#FBBF24]">
                    {revDistortion !== 0
                      ? `Viewing Raw Uncleaned Data — Errors Distorting Totals by ${revDistortion > 0 ? '+' : ''}${formatCurrency(revDistortion, prefs.unit, { decimals: prefs.decimals })}`
                      : 'Viewing Raw Uncleaned Data — No Revenue Distortion Detected'}
                  </p>
                  <p className="text-xs text-[#594726] dark:text-[#E7D8B6] mt-0.5">
                    {distortedYears.length > 0 ? (
                      <>
                        Cumulative revenue appears as <span className="font-mono font-semibold">{formatCurrency(totalRevActive, prefs.unit, { decimals: prefs.decimals })}</span> (vs. verified <span className="font-mono font-semibold">{formatCurrency(totals.cleanRevenueSumLakhs, prefs.unit, { decimals: prefs.decimals })}</span>). Affected years:{' '}
                        {distortedYears.map((d) => `${d.year} (${d.distortionNote})`).join(' ')}
                      </>
                    ) : (
                      'All uploaded filings are free from duplicate double-counting or cross-filing revenue conflicts.'
                    )}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDataMode('clean')}
                className="px-3.5 py-2 text-xs font-medium bg-[#174D35] text-[#FFFFFF] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                Switch to Cleaned Data
              </button>
            </div>
          );
        }
        return (
          <div className="bg-[#E7F0E7] dark:bg-[#1B2A21] border border-[#C6DCC8] dark:border-[#2E4636] rounded-xl px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#252A26] dark:text-[#DCE6DF]">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#174D35] dark:text-[#6EC28E] shrink-0" aria-hidden="true" />
              Viewing validated, deduplicated figures ({formatCurrency(totals.cleanRevenueSumLakhs, prefs.unit, { decimals: prefs.decimals })} total).
            </span>
            {revDistortion !== 0 && (
              <button
                type="button"
                onClick={() => setDataMode('raw')}
                className="font-semibold text-[#92400E] dark:text-[#FBBF24] hover:underline cursor-pointer"
              >
                Preview Raw Errors ({revDistortion > 0 ? '+' : ''}{formatCurrency(revDistortion, prefs.unit, { decimals: prefs.decimals })})
              </button>
            )}
          </div>
        );
      })()}

      {/* Highlight Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#174D35] dark:text-[#6EC28E]">
              Highest Revenue Year ({dataMode === 'raw' ? 'Raw' : 'Cleaned'})
            </p>
            <p className="text-sm text-[#39423B] dark:text-[#C5CFC7] mt-1">
              {highestRevRow
                ? dataMode === 'raw' && highestRevRow.isDistorted
                  ? `${highestRevRow.year} falsely spikes to peak due to uncleaned duplicate filing!`
                  : `${highestRevRow.year} (${highestRevRow.financialYear}) achieved peak annual revenue.`
                : 'No annual records loaded.'}
            </p>
          </div>
          <p
            className={`font-mono text-2xl font-semibold whitespace-nowrap shrink-0 tabular-nums ${
              dataMode === 'raw' && highestRevRow?.isDistorted
                ? 'text-[#B45309] dark:text-[#FBBF24]'
                : 'text-[#174D35] dark:text-[#6EC28E]'
            }`}
          >
            {highestRevRow ? formatCurrency(highestRevRow.revenueLakhs, prefs.unit, { decimals: prefs.decimals }) : '—'}
          </p>
        </div>

        <div className="bg-[#FDF4F3] dark:bg-[#2B1B1B] border border-[#EBCBC7] dark:border-[#4D2E2E] rounded-2xl p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#991B1B] dark:text-[#FCA5A5]">
              Lowest Profit Year ({dataMode === 'raw' ? 'Raw' : 'Cleaned'})
            </p>
            <p className="text-sm text-[#39423B] dark:text-[#E7ECE8] mt-1">
              {lowestProfRow
                ? `${lowestProfRow.year} (${lowestProfRow.financialYear}) recorded the steepest net loss.`
                : 'No annual records loaded.'}
            </p>
          </div>
          <p className="font-mono text-2xl font-semibold text-[#991B1B] dark:text-[#F87171] whitespace-nowrap shrink-0 tabular-nums">
            {lowestProfRow ? formatCurrency(lowestProfRow.profitLakhs, prefs.unit, { signed: true, decimals: prefs.decimals }) : '—'}
          </p>
        </div>
      </div>

      {/* Row 1: Revenue Bar Chart + Profit Line Chart */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-5 sm:p-6">
          <h2 className="font-display text-lg font-medium text-[#252A26] dark:text-[#F2F7F3]">
            Annual Revenue Bar Chart
          </h2>
          <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-0.5 mb-4">
            {dataMode === 'raw' ? 'Distorted bars highlighted in amber.' : 'Verified audited turnover.'}
          </p>
          <div className="w-full h-[270px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="year" tick={{ fill: axisText, fontSize: 12, fontFamily: 'IBM Plex Mono' }} axisLine={{ stroke: gridColor }} tickLine={false} />
                <YAxis tick={{ fill: axisText, fontSize: 11, fontFamily: 'IBM Plex Mono' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}${suffix}`} width={68} />
                <Tooltip
                  cursor={{ fill: darkMode ? '#222D26' : '#F8F6EF' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const row = payload[0].payload;
                    return (
                      <div style={{ backgroundColor: tooltipBg }} className="text-[#F8F6EF] rounded-lg px-3.5 py-2.5 text-xs shadow-lg border border-[#3B8B5A]/40">
                        <p className="font-mono font-semibold mb-1">
                          {row.year} · {row.financialYear} {row.isDistorted ? '(Distorted)' : ''}
                        </p>
                        <p className="font-mono tabular-nums">Revenue: {formatCurrency(row.revenueLakhs, prefs.unit, { decimals: prefs.decimals })}</p>
                        <p className="font-mono tabular-nums text-[#C9D8CC]">YoY: {row.yoyRevenuePct !== null ? formatPct(row.yoyRevenuePct, { signed: true }) : 'Base year'}</p>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="revenue" name={`Revenue (₹${suffix.trim()})`} radius={[6, 6, 0, 0]} maxBarSize={52}>
                  {chartData.map((entry) => (
                    <Cell
                      key={`rev-${entry.year}`}
                      fill={entry.isDistorted ? '#D97706' : highestRevRow && String(highestRevRow.year) === entry.year ? '#3B8B5A' : '#174D35'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-5 sm:p-6">
          <h2 className="font-display text-lg font-medium text-[#252A26] dark:text-[#F2F7F3]">
            Annual Profit Line Chart
          </h2>
          <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-0.5 mb-4">
            Net profit or loss trajectory relative to break-even (₹0).
          </p>
          <div className="w-full h-[270px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="year" tick={{ fill: axisText, fontSize: 12, fontFamily: 'IBM Plex Mono' }} axisLine={{ stroke: gridColor }} tickLine={false} />
                <YAxis tick={{ fill: axisText, fontSize: 11, fontFamily: 'IBM Plex Mono' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}${suffix}`} width={68} />
                <ReferenceLine y={0} stroke="#B45309" strokeDasharray="4 4" />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const row = payload[0].payload;
                    return (
                      <div style={{ backgroundColor: tooltipBg }} className="text-[#F8F6EF] rounded-lg px-3.5 py-2.5 text-xs shadow-lg border border-[#3B8B5A]/40">
                        <p className="font-mono font-semibold mb-1">{row.year} · {row.financialYear}</p>
                        <p className="font-mono tabular-nums">Net P&amp;L: {formatCurrency(row.profitLakhs, prefs.unit, { signed: true, decimals: prefs.decimals })}</p>
                        <p className="font-mono tabular-nums text-[#C9D8CC]">Net Margin: {formatPct(row.netMarginPct)}</p>
                      </div>
                    );
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="profit"
                  name={`Net Profit / Loss (₹${suffix.trim()})`}
                  stroke={dataMode === 'raw' ? '#D97706' : '#3B8B5A'}
                  strokeWidth={2.5}
                  dot={(props) => {
                    const { cx, cy, payload } = props;
                    if (cx === undefined || cy === undefined) return <g key="empty" />;
                    const fill = payload.isDistorted ? '#D97706' : payload.profit < 0 ? '#DC2626' : '#174D35';
                    return (
                      <circle key={`p-dot-${payload.year}`} cx={cx} cy={cy} r={5.5} fill={fill} stroke="#FFFFFF" strokeWidth={2} />
                    );
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 1b: Dual-Axis Combo (Revenue vs Net Margin %) + Revenue vs Derived Cost Area */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-5 sm:p-6">
          <h2 className="font-display text-lg font-medium text-[#252A26] dark:text-[#F2F7F3]">
            Revenue vs. Net Margin % (Dual-Axis)
          </h2>
          <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-0.5 mb-4">
            Spot instantly whether higher turnover actually translated into healthier profit margins.
          </p>
          <div className="w-full h-[270px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 8, right: 6, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="year" tick={{ fill: axisText, fontSize: 12, fontFamily: 'IBM Plex Mono' }} axisLine={{ stroke: gridColor }} tickLine={false} />
                <YAxis yAxisId="left" tick={{ fill: axisText, fontSize: 11, fontFamily: 'IBM Plex Mono' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}${suffix}`} width={64} />
                <YAxis yAxisId="right" orientation="right" tick={{ fill: axisText, fontSize: 11, fontFamily: 'IBM Plex Mono' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} width={48} />
                <ReferenceLine yAxisId="right" y={0} stroke="#B45309" strokeDasharray="4 4" />
                <Tooltip
                  cursor={{ fill: darkMode ? '#222D26' : '#F8F6EF' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const row = payload[0].payload;
                    return (
                      <div style={{ backgroundColor: tooltipBg }} className="text-[#F8F6EF] rounded-lg px-3.5 py-2.5 text-xs shadow-lg border border-[#3B8B5A]/40">
                        <p className="font-mono font-semibold mb-1">{row.year} · {row.financialYear}</p>
                        <p className="font-mono tabular-nums">Revenue: {formatCurrency(row.revenueLakhs, prefs.unit, { decimals: prefs.decimals })}</p>
                        <p className="font-mono tabular-nums text-[#6EC28E]">Net Margin: {formatPct(row.netMarginPct)}</p>
                      </div>
                    );
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                <Bar yAxisId="left" dataKey="revenue" name={`Revenue (₹${suffix.trim()})`} fill="#174D35" radius={[6, 6, 0, 0]} maxBarSize={44} />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="netMarginPct"
                  name="Net Margin (%)"
                  stroke="#D97706"
                  strokeWidth={2.5}
                  dot={{ r: 4.5, fill: '#D97706', stroke: '#FFFFFF', strokeWidth: 1.5 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-5 sm:p-6">
          <h2 className="font-display text-lg font-medium text-[#252A26] dark:text-[#F2F7F3]">
            Revenue vs. Implied Operating Costs
          </h2>
          <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-0.5 mb-4">
            Derived costs (<span className="font-mono">Revenue − Profit</span>) highlight margin squeezes visually.
          </p>
          <div className="w-full h-[270px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                <defs>
                  <linearGradient id="revAreaFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B8B5A" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#3B8B5A" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="costAreaFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D97706" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#D97706" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="year" tick={{ fill: axisText, fontSize: 12, fontFamily: 'IBM Plex Mono' }} axisLine={{ stroke: gridColor }} tickLine={false} />
                <YAxis tick={{ fill: axisText, fontSize: 11, fontFamily: 'IBM Plex Mono' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}${suffix}`} width={68} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const row = payload[0].payload;
                    return (
                      <div style={{ backgroundColor: tooltipBg }} className="text-[#F8F6EF] rounded-lg px-3.5 py-2.5 text-xs shadow-lg border border-[#3B8B5A]/40">
                        <p className="font-mono font-semibold mb-1">{row.year} · Derived Cost Spread</p>
                        <p className="font-mono tabular-nums text-[#6EC28E]">Revenue: {formatCurrency(row.revenueLakhs, prefs.unit, { decimals: prefs.decimals })}</p>
                        <p className="font-mono tabular-nums text-[#FBBF24]">Implied Costs: {formatCurrency(row.expenses * divisor, prefs.unit, { decimals: prefs.decimals })}</p>
                        <p className="font-mono tabular-nums">Net P&amp;L: {formatCurrency(row.profitLakhs, prefs.unit, { signed: true, decimals: prefs.decimals })}</p>
                      </div>
                    );
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                <Area type="monotone" dataKey="revenue" name={`Revenue (₹${suffix.trim()})`} stroke="#174D35" strokeWidth={2.2} fill="url(#revAreaFill)" />
                <Area type="monotone" dataKey="expenses" name={`Implied Costs (₹${suffix.trim()})`} stroke="#D97706" strokeWidth={2} strokeDasharray="4 3" fill="url(#costAreaFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 2: Year-vs-Year Comparison & Profit Bridge (Waterfall Chart) */}
      {annualMetrics.length >= 2 && metricA && metricB && (
        <div className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-5 sm:p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-5">
            <div>
              <h2 className="font-display text-lg font-medium text-[#252A26] dark:text-[#F2F7F3]">
                Year-vs-Year Profit Bridge (Waterfall)
              </h2>
              <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-0.5">
                Compare any two validated years to see exactly how revenue and implied cost shifts moved net profit.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <label htmlFor="cmp-a" className="text-[#525D55] dark:text-[#A4B2A8]">From:</label>
              <select
                id="cmp-a"
                value={yearA}
                onChange={(e) => setYearA(Number(e.target.value))}
                className="px-2.5 py-1.5 font-mono bg-[#F8F6EF] dark:bg-[#141A16] border border-[#DCE4DC] dark:border-[#2C3830] rounded-lg text-[#252A26] dark:text-[#F2F7F3]"
              >
                {years.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
              <span className="text-[#647067]">→</span>
              <label htmlFor="cmp-b" className="text-[#525D55] dark:text-[#A4B2A8]">To:</label>
              <select
                id="cmp-b"
                value={yearB}
                onChange={(e) => setYearB(Number(e.target.value))}
                className="px-2.5 py-1.5 font-mono bg-[#F8F6EF] dark:bg-[#141A16] border border-[#DCE4DC] dark:border-[#2C3830] rounded-lg text-[#252A26] dark:text-[#F2F7F3]"
              >
                {years.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 h-[270px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={bridgeData} margin={{ top: 10, right: 12, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: axisText, fontSize: 11, fontFamily: 'IBM Plex Mono' }} axisLine={{ stroke: gridColor }} tickLine={false} />
                  <YAxis tick={{ fill: axisText, fontSize: 11, fontFamily: 'IBM Plex Mono' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}${suffix}`} width={68} />
                  <ReferenceLine y={0} stroke={darkMode ? '#4A574E' : '#B8C4BA'} />
                  <Tooltip
                    cursor={{ fill: darkMode ? '#222D26' : '#F8F6EF' }}
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const row = payload[0].payload;
                      return (
                        <div style={{ backgroundColor: tooltipBg }} className="text-[#F8F6EF] rounded-lg px-3.5 py-2.5 text-xs shadow-lg border border-[#3B8B5A]/40">
                          <p className="font-mono font-semibold mb-1">{row.label}</p>
                          <p className="font-mono tabular-nums">
                            {formatCurrency(row.rawDelta, prefs.unit, { signed: true, decimals: prefs.decimals })}
                          </p>
                          <p className="text-[#C9D8CC] mt-1 max-w-[200px]">{row.description}</p>
                        </div>
                      );
                    }}
                  />
                  <Bar dataKey="range" radius={[6, 6, 6, 6]} maxBarSize={64}>
                    {bridgeData.map((entry) => (
                      <Cell key={entry.label} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="lg:col-span-5 space-y-3 text-xs">
              <div className="p-3.5 rounded-xl bg-[#F8F6EF] dark:bg-[#141A16] border border-[#E7F0E7] dark:border-[#26312A] flex items-center justify-between">
                <span className="text-[#525D55] dark:text-[#A4B2A8]">Revenue Change</span>
                <span className="font-mono font-semibold text-[#174D35] dark:text-[#6EC28E] tabular-nums">
                  {formatCurrency(metricB.revenueLakhs - metricA.revenueLakhs, prefs.unit, { signed: true, decimals: prefs.decimals })}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8F6EF] dark:bg-[#141A16] border border-[#E7F0E7] dark:border-[#26312A] flex items-center justify-between">
                <span className="text-[#525D55] dark:text-[#A4B2A8]">Implied Cost Change</span>
                <span className="font-mono font-semibold text-[#92400E] dark:text-[#FBBF24] tabular-nums">
                  {formatCurrency(metricB.expensesLakhs - metricA.expensesLakhs, prefs.unit, { signed: true, decimals: prefs.decimals })}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8F6EF] dark:bg-[#141A16] border border-[#E7F0E7] dark:border-[#26312A] flex items-center justify-between">
                <span className="text-[#525D55] dark:text-[#A4B2A8]">Net Profit / Loss Change</span>
                <span
                  className={`font-mono font-semibold tabular-nums ${
                    metricB.profitLakhs - metricA.profitLakhs >= 0
                      ? 'text-[#174D35] dark:text-[#6EC28E]'
                      : 'text-[#991B1B] dark:text-[#F87171]'
                  }`}
                >
                  {formatCurrency(metricB.profitLakhs - metricA.profitLakhs, prefs.unit, { signed: true, decimals: prefs.decimals })}
                </span>
              </div>
              <p className="text-[#647067] dark:text-[#8E9C92] leading-relaxed pt-1">
                Formula: Starting Profit + Revenue Change − Implied Cost Change = Ending Profit. Always uses validated audited AOC-4 figures.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Row 3: Investor View — Paid-Up Capital & Total Assets Growth */}
      <div className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <div>
            <h2 className="font-display text-lg font-medium text-[#252A26] dark:text-[#F2F7F3]">
              Paid-Up Capital &amp; Total Assets (Investor View)
            </h2>
            <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-0.5">
              Tracks reported paid-up capital alongside total assets.
              {(() => {
                const missingAssets = annualMetrics.filter((m) => m.totalAssetsLakhs === null).map((m) => m.year);
                return missingAssets.length > 0
                  ? ` Total assets intentionally left blank for ${missingAssets.join(', ')} where missing in the source JSON.`
                  : ' All reported years include total assets.';
              })()}
            </p>
          </div>
        </div>
        <div className="w-full h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={balanceSheetData} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis dataKey="year" tick={{ fill: axisText, fontSize: 12, fontFamily: 'IBM Plex Mono' }} axisLine={{ stroke: gridColor }} tickLine={false} />
              <YAxis tick={{ fill: axisText, fontSize: 11, fontFamily: 'IBM Plex Mono' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}${suffix}`} width={68} />
              <Tooltip
                cursor={{ fill: darkMode ? '#222D26' : '#F8F6EF' }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const row = payload[0].payload;
                  return (
                    <div style={{ backgroundColor: tooltipBg }} className="text-[#F8F6EF] rounded-lg px-3.5 py-2.5 text-xs shadow-lg border border-[#3B8B5A]/40">
                      <p className="font-mono font-semibold mb-1">{row.year}</p>
                      <p className="font-mono tabular-nums">Paid-Up Capital: {formatCurrency(row.rawCapital, prefs.unit, { decimals: prefs.decimals })}</p>
                      <p className="font-mono tabular-nums">
                        Total Assets: {row.rawAssets !== null ? formatCurrency(row.rawAssets, prefs.unit, { decimals: prefs.decimals }) : 'Missing in filing'}
                      </p>
                    </div>
                  );
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
              <Bar dataKey="paidUpCapital" name={`Paid-Up Capital (₹${suffix.trim()})`} fill="#3B8B5A" radius={[6, 6, 0, 0]} maxBarSize={42} />
              <Bar dataKey="totalAssets" name={`Total Assets (₹${suffix.trim()})`} fill="#174D35" radius={[6, 6, 0, 0]} maxBarSize={42} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 3b: Cumulative Curve + FY Comparison Radar Scorecard */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-5 sm:p-6">
          <h2 className="font-display text-lg font-medium text-[#252A26] dark:text-[#F2F7F3]">
            Cumulative Revenue &amp; Net Profit Trajectory
          </h2>
          <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-0.5 mb-4">
            Running total built across {activeSource.length} reporting {activeSource.length === 1 ? 'year' : 'years'} ({dataMode === 'raw' ? 'Raw Uncleaned' : 'Validated'}).
          </p>
          <div className="w-full h-[270px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={cumulativeData} margin={{ top: 8, right: 14, left: 0, bottom: 4 }}>
                <defs>
                  <linearGradient id="cumRevFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#174D35" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#174D35" stopOpacity={0.03} />
                  </linearGradient>
                  <linearGradient id="cumProfFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B8B5A" stopOpacity={0.42} />
                    <stop offset="95%" stopColor="#3B8B5A" stopOpacity={0.04} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="year" tick={{ fill: axisText, fontSize: 12, fontFamily: 'IBM Plex Mono' }} axisLine={{ stroke: gridColor }} tickLine={false} />
                <YAxis tick={{ fill: axisText, fontSize: 11, fontFamily: 'IBM Plex Mono' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}${suffix}`} width={70} />
                <ReferenceLine y={0} stroke={darkMode ? '#4A574E' : '#B8C4BA'} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const row = payload[0].payload;
                    return (
                      <div style={{ backgroundColor: tooltipBg }} className="text-[#F8F6EF] rounded-lg px-3.5 py-2.5 text-xs shadow-lg border border-[#3B8B5A]/40">
                        <p className="font-mono font-semibold mb-1">Through FY {row.year}</p>
                        <p className="font-mono tabular-nums">Cumulative Rev: {formatCurrency(row.rawCumRevenue, prefs.unit, { decimals: prefs.decimals })}</p>
                        <p className="font-mono tabular-nums text-[#6EC28E]">Cumulative P&amp;L: {formatCurrency(row.rawCumProfit, prefs.unit, { signed: true, decimals: prefs.decimals })}</p>
                      </div>
                    );
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                <Area type="monotone" dataKey="cumRevenue" name={`Cumulative Revenue (₹${suffix.trim()})`} stroke="#174D35" strokeWidth={2.3} fill="url(#cumRevFill)" />
                <Area type="monotone" dataKey="cumProfit" name={`Cumulative Profit (₹${suffix.trim()})`} stroke="#3B8B5A" strokeWidth={2.2} fill="url(#cumProfFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {annualMetrics.length >= 2 && metricA && metricB && (
          <div className="xl:col-span-5 bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div>
                <h2 className="font-display text-lg font-medium text-[#252A26] dark:text-[#F2F7F3]">
                  FY Comparison Scorecard
                </h2>
                <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-0.5">
                  Normalized 0–100 index ({metricA.year} vs. {metricB.year}).
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] font-mono">
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#3B8B5A]" />
                <span>{metricA.year}</span>
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#D97706] ml-2" />
                <span>{metricB.year}</span>
              </div>
            </div>
            <div className="w-full h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData} outerRadius="72%">
                  <PolarGrid stroke={gridColor} />
                  <PolarAngleAxis dataKey="axis" tick={{ fill: axisText, fontSize: 11, fontFamily: 'Plus Jakarta Sans' }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar name={String(metricA.year)} dataKey="yearA" stroke="#3B8B5A" fill="#3B8B5A" fillOpacity={0.28} strokeWidth={2} />
                  <Radar name={String(metricB.year)} dataKey="yearB" stroke="#D97706" fill="#D97706" fillOpacity={0.22} strokeWidth={2} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const row = payload[0].payload;
                      return (
                        <div style={{ backgroundColor: tooltipBg }} className="text-[#F8F6EF] rounded-lg px-3 py-2 text-xs shadow-lg border border-[#3B8B5A]/40">
                          <p className="font-semibold mb-1">{row.axis}</p>
                          <p className="font-mono tabular-nums text-[#6EC28E]">{metricA.year}: {row.rawA} ({row.yearA}/100)</p>
                          <p className="font-mono tabular-nums text-[#FBBF24]">{metricB.year}: {row.rawB} ({row.yearB}/100)</p>
                        </div>
                      );
                    }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[11px] text-[#647067] dark:text-[#8E9C92] text-center">
              Linked to the From/To year selectors in the Profit Bridge above.
            </p>
          </div>
        )}
      </div>

      {/* Row 3c: Interactive What-If Margin Simulator */}
      {latestMetric && (
        <div className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-5">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B8B5A] dark:text-[#6EC28E]">
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                Illustrative Forward Scenario
              </p>
              <h2 className="font-display text-lg font-medium text-[#252A26] dark:text-[#F2F7F3] mt-0.5">
                {projectedYear} “What-If” Revenue &amp; Margin Simulator
              </h2>
              <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-0.5">
                Anchored to validated FY {latestMetric.year} revenue ({formatCurrency(latestMetric.revenueLakhs, prefs.unit, { decimals: prefs.decimals })}). Adjust sliders to model recovery outcomes.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSimGrowthPct(20);
                setSimMarginPct(
                  latestMetric.netMarginPct !== null
                    ? Math.max(-10, Math.min(25, Math.round(latestMetric.netMarginPct)))
                    : 12
                );
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#F8F6EF] dark:bg-[#141A16] border border-[#DCE4DC] dark:border-[#2C3830] rounded-lg text-[#39423B] dark:text-[#C5CFC7] hover:bg-[#E7F0E7] dark:hover:bg-[#222D26] cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset Baseline
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 space-y-5">
              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <label htmlFor="sim-growth" className="font-medium text-[#252A26] dark:text-[#E7ECE8]">
                    Projected Revenue Growth vs. {latestMetric.year}
                  </label>
                  <span className="font-mono font-semibold text-[#174D35] dark:text-[#6EC28E] tabular-nums">
                    {simGrowthPct > 0 ? `+${simGrowthPct}%` : `${simGrowthPct}%`}
                  </span>
                </div>
                <input
                  id="sim-growth"
                  type="range"
                  min={-20}
                  max={60}
                  step={1}
                  value={simGrowthPct}
                  onChange={(e) => setSimGrowthPct(Number(e.target.value))}
                  className="w-full accent-[#174D35] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-mono text-[#647067] dark:text-[#8E9C92] mt-1">
                  <span>−20%</span>
                  <span>0%</span>
                  <span>+60%</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <label htmlFor="sim-margin" className="font-medium text-[#252A26] dark:text-[#E7ECE8]">
                    Target Net Profit Margin
                  </label>
                  <span
                    className={`font-mono font-semibold tabular-nums ${
                      simMarginPct < 0 ? 'text-[#B91C1C] dark:text-[#F87171]' : 'text-[#174D35] dark:text-[#6EC28E]'
                    }`}
                  >
                    {simMarginPct}%
                  </span>
                </div>
                <input
                  id="sim-margin"
                  type="range"
                  min={-10}
                  max={25}
                  step={1}
                  value={simMarginPct}
                  onChange={(e) => setSimMarginPct(Number(e.target.value))}
                  className="w-full accent-[#3B8B5A] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-mono text-[#647067] dark:text-[#8E9C92] mt-1">
                  <span>−10%</span>
                  <span>0%</span>
                  <span>+25%</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl bg-[#F8F6EF] dark:bg-[#141A16] border border-[#E7F0E7] dark:border-[#26312A] p-4">
                <p className="text-[11px] text-[#647067] dark:text-[#8E9C92]">Projected {projectedYear} Revenue</p>
                <p className="font-mono text-xl font-semibold text-[#174D35] dark:text-[#F2F7F3] mt-1 tabular-nums">
                  {formatCurrency(simRevenueLakhs, prefs.unit, { decimals: prefs.decimals })}
                </p>
                <p className="text-[11px] text-[#647067] dark:text-[#8E9C92] mt-1 font-mono tabular-nums">
                  Costs: {formatCurrency(simExpensesLakhs, prefs.unit, { decimals: prefs.decimals })}
                </p>
              </div>
              <div className="rounded-xl bg-[#F8F6EF] dark:bg-[#141A16] border border-[#E7F0E7] dark:border-[#26312A] p-4">
                <p className="text-[11px] text-[#647067] dark:text-[#8E9C92]">Projected {projectedYear} Net P&amp;L</p>
                <p
                  className={`font-mono text-xl font-semibold mt-1 tabular-nums ${
                    simProfitLakhs < 0 ? 'text-[#B91C1C] dark:text-[#F87171]' : 'text-[#174D35] dark:text-[#6EC28E]'
                  }`}
                >
                  {formatCurrency(simProfitLakhs, prefs.unit, { signed: simProfitLakhs > 0, decimals: prefs.decimals })}
                </p>
                <p className="text-[11px] text-[#647067] dark:text-[#8E9C92] mt-1">
                  at {simMarginPct}% net margin
                </p>
              </div>
              <div className="rounded-xl bg-[#E7F0E7] dark:bg-[#1B2720] border border-[#CFE0D0] dark:border-[#2C3E33] p-4">
                <p className="text-[11px] text-[#465149] dark:text-[#B9C5BC]">vs. {latestMetric.year} Actual P&amp;L</p>
                <p
                  className={`font-mono text-xl font-semibold mt-1 tabular-nums ${
                    simProfitDelta < 0 ? 'text-[#B91C1C] dark:text-[#F87171]' : 'text-[#174D35] dark:text-[#6EC28E]'
                  }`}
                >
                  {formatCurrency(simProfitDelta, prefs.unit, { signed: simProfitDelta > 0, decimals: prefs.decimals })}
                </p>
                <p className="text-[11px] text-[#525D55] dark:text-[#A4B2A8] mt-1">
                  Illustrative scenario only
                </p>
              </div>
            </div>
          </div>
          <p className="text-[11px] text-[#92400E] dark:text-[#FBBF24] mt-4">
            Disclosure: This projection is purely a mathematical sensitivity exercise based on user-selected sliders—not a forecast or MCA filing.
          </p>
        </div>
      )}

      {/* Year-over-Year Table */}
      <div className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-5 sm:p-6">
        <h2 className="font-display text-lg font-medium text-[#252A26] dark:text-[#F2F7F3] mb-3">
          Year-over-Year Summary ({dataMode === 'raw' ? 'Raw Uncleaned View' : 'Validated Cleaned View'})
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left border-collapse">
            <thead>
              <tr className="border-b border-[#DCE4DC] dark:border-[#2C3830] text-xs font-medium text-[#525D55] dark:text-[#A4B2A8]">
                <th className="py-2.5 pr-4">Financial Year</th>
                <th className="py-2.5 px-3 text-right">Revenue</th>
                <th className="py-2.5 px-3 text-right">YoY Growth</th>
                <th className="py-2.5 px-3 text-right">Implied Costs</th>
                <th className="py-2.5 px-3 text-right">Net P&amp;L</th>
                <th className="py-2.5 px-3 text-right">Margin</th>
                <th className="py-2.5 pl-4">Explanation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7F0E7] dark:divide-[#232D27] text-sm">
              {visibleMetrics.map((m) => (
                <tr
                  key={m.year}
                  className={`${
                    m.isDistorted ? 'bg-[#FEF7E8]/70 dark:bg-[#2E2514]/60' : 'hover:bg-[#F8F6EF]/70 dark:hover:bg-[#1F2A23]'
                  } transition-colors`}
                >
                  <td className={`${prefs.compactTables ? 'py-2' : 'py-3.5'} pr-4 whitespace-nowrap`}>
                    <span className="font-mono font-semibold text-[#252A26] dark:text-[#F2F7F3] tabular-nums">{m.year}</span>
                    <span className="block text-[11px] text-[#647067] dark:text-[#8E9C92]">{m.financialYear}</span>
                  </td>
                  <td className={`${prefs.compactTables ? 'py-2' : 'py-3.5'} px-3 text-right font-mono tabular-nums text-[#252A26] dark:text-[#E7ECE8] whitespace-nowrap`}>
                    {formatCurrency(m.revenueLakhs, prefs.unit, { decimals: prefs.decimals })}
                  </td>
                  <td className={`${prefs.compactTables ? 'py-2' : 'py-3.5'} px-3 text-right font-mono tabular-nums text-[#39423B] dark:text-[#C5CFC7] whitespace-nowrap`}>
                    {formatPct(m.yoyRevenuePct, { signed: true })}
                  </td>
                  <td className={`${prefs.compactTables ? 'py-2' : 'py-3.5'} px-3 text-right font-mono tabular-nums text-[#525D55] dark:text-[#A4B2A8] whitespace-nowrap`}>
                    {formatCurrency(m.expensesLakhs, prefs.unit, { decimals: prefs.decimals })}
                  </td>
                  <td
                    className={`${prefs.compactTables ? 'py-2' : 'py-3.5'} px-3 text-right font-mono font-medium tabular-nums whitespace-nowrap ${
                      m.profitLakhs < 0 ? 'text-[#B91C1C] dark:text-[#F87171]' : 'text-[#174D35] dark:text-[#6EC28E]'
                    }`}
                  >
                    {formatCurrency(m.profitLakhs, prefs.unit, { signed: true, decimals: prefs.decimals })}
                  </td>
                  <td className={`${prefs.compactTables ? 'py-2' : 'py-3.5'} px-3 text-right font-mono tabular-nums text-[#39423B] dark:text-[#C5CFC7] whitespace-nowrap`}>
                    {formatPct(m.netMarginPct)}
                  </td>
                  <td className={`${prefs.compactTables ? 'py-2' : 'py-3.5'} pl-4 text-xs leading-relaxed text-[#465149] dark:text-[#B9C5BC] max-w-md`}>
                    {m.note}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
