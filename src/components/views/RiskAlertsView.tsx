import { useMemo, useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { formatCurrency } from '../../engine/validationEngine';
import type {
  DisplayPreferences,
  IssueCategory,
  IssueKind,
  ValidationReport,
} from '../../types/filing';

import { ComplianceMatrix } from '../ComplianceMatrix';

interface RiskAlertsViewProps {
  report: ValidationReport;
  prefs: DisplayPreferences;
  darkMode: boolean;
}

const CATEGORY_COLORS: Record<IssueCategory, string> = {
  duplicate_record: '#B45309',
  inconsistent_value: '#DC2626',
  missing_filing: '#991B1B',
  missing_field: '#D97706',
  unexpected_revenue_change: '#3B8B5A',
  profit_loss_fluctuation: '#174D35',
};

const MONTH_LABELS = ['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov'];

function parseMonthPosition(dateStr: string): number {
  const parts = dateStr.split('-');
  if (parts.length !== 3) return 50;
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  if (!Number.isFinite(month) || !Number.isFinite(day)) return 50;
  const dayOfYear = (Math.max(1, Math.min(12, month)) - 1) * 30.4 + Math.max(1, Math.min(31, day));
  return Math.max(2, Math.min(98, (dayOfYear / 365) * 100));
}

export function RiskAlertsView({ report, prefs, darkMode }: RiskAlertsViewProps) {
  const [kindFilter, setKindFilter] = useState<'all' | IssueKind>('all');
  const [categoryFilter, setCategoryFilter] = useState<IssueCategory | 'all'>('all');
  const { issues, totals, qualityScore, complianceMatrix, annualMetrics, rawAnnualMetrics, processedFilings } = report;

  const filteredIssues = useMemo(
    () =>
      issues.filter((i) => {
        if (kindFilter !== 'all' && i.kind !== kindFilter) return false;
        if (categoryFilter !== 'all' && i.category !== categoryFilter) return false;
        return true;
      }),
    [issues, kindFilter, categoryFilter]
  );

  // Raw vs. Cleaned Dumbbell Data
  const dumbbellRows = useMemo(() => {
    const cleanByYear = new Map(annualMetrics.map((m) => [m.year, m.revenueLakhs]));
    const rows = rawAnnualMetrics.map((r) => {
      const clean = cleanByYear.get(r.year) ?? r.revenueLakhs;
      return {
        year: r.year,
        raw: r.revenueLakhs,
        clean,
        diff: Number((r.revenueLakhs - clean).toFixed(2)),
        note: r.distortionNote,
      };
    });
    const maxVal = Math.max(...rows.flatMap((r) => [r.raw, r.clean]), 1);
    return { rows, maxVal };
  }, [annualMetrics, rawAnnualMetrics]);

  // Interactive Category Donut Data
  const categoryBreakdown = useMemo(() => {
    const map = new Map<IssueCategory, { category: IssueCategory; name: string; count: number }>();
    for (const issue of issues) {
      const existing = map.get(issue.category);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(issue.category, {
          category: issue.category,
          name: issue.categoryLabel,
          count: 1,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [issues]);

  // Filing Punctuality Timeline Strip (grouped by year)
  const timelineYears = useMemo(() => {
    const grouped = new Map<number, typeof processedFilings>();
    for (const rec of processedFilings) {
      const list = grouped.get(rec.year) ?? [];
      list.push(rec);
      grouped.set(rec.year, list);
    }
    return Array.from(grouped.entries())
      .sort(([a], [b]) => a - b)
      .map(([year, records]) => ({ year, records }));
  }, [processedFilings]);

  const duplicateDiff = totals.rawRevenueSumLakhs - totals.cleanRevenueSumLakhs;
  const tooltipBg = darkMode ? '#111613' : '#252A26';

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-semibold text-[#92400E] dark:text-[#FBBF24]">Automated Filing Audit</p>
        <h1 className="font-display text-3xl font-medium text-[#174D35] dark:text-[#F2F7F3] mt-1 tracking-tight">
          Risk &amp; Alerts
        </h1>
        <p className="text-sm text-[#525D55] dark:text-[#A4B2A8] mt-1 max-w-2xl">
          Confirmed data errors are clearly separated from warnings and compliance gaps. Original records are never silently deleted.
        </p>
      </header>

      {/* Top Reconciliation & Score Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-lg font-medium text-[#252A26] dark:text-[#F2F7F3]">
              Raw vs. Processed Reconciliation
            </h2>
            <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-0.5">
              Every raw record stays preserved inside Filing Records; only verified unique entries enter calculations.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mt-5 pt-5 border-t border-[#E7F0E7] dark:border-[#26312A]">
            <div>
              <p className="text-xs text-[#647067] dark:text-[#8E9C92]">Raw AOC-4 Sum</p>
              <p className="font-mono text-xl font-semibold text-[#525D55] dark:text-[#C5CFC7] mt-1 tabular-nums">
                {formatCurrency(totals.rawRevenueSumLakhs, prefs.unit, { decimals: prefs.decimals })}
              </p>
              <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-1 tabular-nums">
                {totals.rawRecordCount} original rows
              </p>
            </div>
            <div>
              <p className="text-xs text-[#647067] dark:text-[#8E9C92]">Excluded Duplicates</p>
              <p className="font-mono text-xl font-semibold text-[#92400E] dark:text-[#FBBF24] mt-1 tabular-nums">
                {duplicateDiff > 0 ? `-${formatCurrency(duplicateDiff, prefs.unit, { decimals: prefs.decimals })}` : formatCurrency(0, prefs.unit, { decimals: prefs.decimals })}
              </p>
              <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-1 tabular-nums">
                {totals.duplicateCount} duplicate copy
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#174D35] dark:text-[#6EC28E]">Verified Clean Sum</p>
              <p className="font-mono text-xl font-semibold text-[#174D35] dark:text-[#6EC28E] mt-1 tabular-nums">
                {formatCurrency(totals.cleanRevenueSumLakhs, prefs.unit, { decimals: prefs.decimals })}
              </p>
              <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-1 tabular-nums">
                {totals.uniqueRecordCount} unique rows
              </p>
            </div>
          </div>
        </div>

        {/* Transparent Data Quality Score Card */}
        <div className="xl:col-span-5 bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-medium text-[#252A26] dark:text-[#F2F7F3]">
                Data Quality Score
              </h2>
              <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-0.5">{qualityScore.label}</p>
            </div>
            <p className="font-mono text-3xl font-semibold text-[#174D35] dark:text-[#6EC28E] tabular-nums">
              {qualityScore.score}
              <span className="text-sm text-[#647067] dark:text-[#8E9C92] font-normal">/100</span>
            </p>
          </div>
          <div className="mt-4 pt-4 border-t border-[#E7F0E7] dark:border-[#26312A] space-y-2 text-xs">
            {qualityScore.deductions.length === 0 ? (
              <p className="text-[#174D35] dark:text-[#6EC28E]">Zero deductions applied.</p>
            ) : (
              qualityScore.deductions.map((d) => (
                <div key={d.reason} className="flex items-center justify-between gap-2 text-[#465149] dark:text-[#B9C5BC]">
                  <span>
                    {d.reason} ({d.count} × −{d.pointsPerItem})
                  </span>
                  <span className="font-mono font-medium text-[#991B1B] dark:text-[#F87171] tabular-nums">
                    −{d.totalDeduction}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Audit Visual Row: Raw vs. Cleaned Dumbbell + Interactive Issue Category Donut */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
            <div>
              <h2 className="font-display text-lg font-medium text-[#252A26] dark:text-[#F2F7F3]">
                Before vs. After Cleaning Gap (Dumbbell)
              </h2>
              <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-0.5">
                Connects raw uncleaned turnover directly to validated AOC-4 revenue by year.
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-[#525D55] dark:text-[#A4B2A8]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#174D35] dark:bg-[#6EC28E]" />
                Validated
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#D97706]" />
                Raw Uncleaned
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {dumbbellRows.rows.map((row) => {
              const cleanPct = Math.max(2, Math.min(98, (row.clean / dumbbellRows.maxVal) * 100));
              const rawPct = Math.max(2, Math.min(98, (row.raw / dumbbellRows.maxVal) * 100));
              const startPct = Math.min(cleanPct, rawPct);
              const spanPct = Math.abs(rawPct - cleanPct);
              const hasGap = Math.abs(row.diff) > 0.01;

              return (
                <div key={row.year} className="grid grid-cols-12 items-center gap-3">
                  <span className="col-span-2 sm:col-span-1 font-mono text-xs font-semibold text-[#252A26] dark:text-[#F2F7F3] tabular-nums">
                    {row.year}
                  </span>
                  <div className="col-span-6 sm:col-span-8 relative h-6 flex items-center">
                    <div className="w-full h-px bg-[#DCE4DC] dark:bg-[#2C3830]" />
                    {hasGap && (
                      <div
                        className="absolute h-2 rounded-full bg-[#F3D59B] dark:bg-[#5E4B23]"
                        style={{ left: `${startPct}%`, width: `${Math.max(spanPct, 1)}%` }}
                        title={row.note ?? undefined}
                      />
                    )}
                    <span
                      className="absolute w-3.5 h-3.5 -ml-[7px] rounded-full bg-[#174D35] dark:bg-[#6EC28E] border-2 border-[#FFFFFF] dark:border-[#19211C] shadow-xs"
                      style={{ left: `${cleanPct}%` }}
                      title={`Validated: ${formatCurrency(row.clean, prefs.unit, { decimals: prefs.decimals })}`}
                    />
                    {hasGap && (
                      <span
                        className="absolute w-3.5 h-3.5 -ml-[7px] rounded-full bg-[#D97706] border-2 border-[#FFFFFF] dark:border-[#19211C] shadow-xs"
                        style={{ left: `${rawPct}%` }}
                        title={`Raw Uncleaned: ${formatCurrency(row.raw, prefs.unit, { decimals: prefs.decimals })}`}
                      />
                    )}
                  </div>
                  <div className="col-span-4 sm:col-span-3 text-right font-mono text-[11.5px] tabular-nums">
                    {hasGap ? (
                      <span className="text-[#92400E] dark:text-[#FBBF24] font-semibold">
                        {row.diff > 0 ? '+' : ''}
                        {formatCurrency(row.diff, prefs.unit, { decimals: prefs.decimals })} gap
                      </span>
                    ) : (
                      <span className="text-[#3B8B5A] dark:text-[#6EC28E]">Exact match</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="xl:col-span-5 bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-5 sm:p-6 flex flex-col">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div>
              <h2 className="font-display text-lg font-medium text-[#252A26] dark:text-[#F2F7F3]">
                Issues by Category
              </h2>
              <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-0.5">
                Click a slice or row to filter alerts below.
              </p>
            </div>
            {categoryFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setCategoryFilter('all')}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#991B1B] dark:text-[#FCA5A5] hover:underline cursor-pointer"
              >
                <X className="w-3 h-3" aria-hidden="true" />
                Clear
              </button>
            )}
          </div>

          {categoryBreakdown.length === 0 ? (
            <div className="flex-1 flex items-center justify-center py-8 text-xs text-[#3B8B5A]">
              No anomalies detected in loaded dataset.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-3 flex-1">
              <div className="h-[190px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryBreakdown}
                      dataKey="count"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={44}
                      outerRadius={74}
                      paddingAngle={2}
                      onClick={(_, index) => {
                        const clicked = categoryBreakdown[index];
                        if (!clicked) return;
                        setCategoryFilter((prev) =>
                          prev === clicked.category ? 'all' : clicked.category
                        );
                      }}
                    >
                      {categoryBreakdown.map((item) => (
                        <Cell
                          key={item.category}
                          fill={CATEGORY_COLORS[item.category]}
                          opacity={categoryFilter === 'all' || categoryFilter === item.category ? 1 : 0.35}
                          className="cursor-pointer outline-none"
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const row = payload[0].payload;
                        return (
                          <div style={{ backgroundColor: tooltipBg }} className="text-[#F8F6EF] rounded-lg px-3 py-1.5 text-xs shadow-lg border border-[#3B8B5A]/40">
                            <p className="font-medium">{row.name}</p>
                            <p className="font-mono tabular-nums">{row.count} {row.count === 1 ? 'issue' : 'issues'}</p>
                          </div>
                        );
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-1.5 text-xs">
                {categoryBreakdown.map((item) => {
                  const active = categoryFilter === item.category;
                  return (
                    <button
                      key={item.category}
                      type="button"
                      onClick={() =>
                        setCategoryFilter((prev) => (prev === item.category ? 'all' : item.category))
                      }
                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#E7F0E7] dark:bg-[#223027] font-semibold'
                          : 'hover:bg-[#F8F6EF] dark:hover:bg-[#1E2822]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: CATEGORY_COLORS[item.category] }}
                        />
                        <span className="truncate text-[#252A26] dark:text-[#E7ECE8]">{item.name}</span>
                      </span>
                      <span className="font-mono text-[#525D55] dark:text-[#A4B2A8] tabular-nums">
                        {item.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Filing Punctuality Calendar Strip */}
      {timelineYears.length > 0 && (
        <div className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display text-lg font-medium text-[#252A26] dark:text-[#F2F7F3]">
                Filing Punctuality Timeline Strip
              </h2>
              <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-0.5">
                Plots every preserved filing date across the calendar year. Dashed marker shows Oct 30 illustrative statutory reference (AOC-4 window).
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#525D55] dark:text-[#A4B2A8]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#174D35] dark:bg-[#6EC28E]" />
                Verified
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#D97706]" />
                Duplicate / Incomplete
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626]" />
                Conflict
              </span>
            </div>
          </div>

          <div className="overflow-x-auto pb-1">
            <div className="min-w-[540px] space-y-3">
              {/* Month Axis */}
              <div className="grid grid-cols-12 items-center text-[10px] font-mono text-[#647067] dark:text-[#8E9C92]">
                <span className="col-span-1">Year</span>
                <div className="col-span-11 flex justify-between px-1">
                  {MONTH_LABELS.map((m) => (
                    <span key={m}>{m}</span>
                  ))}
                </div>
              </div>

              {timelineYears.map(({ year, records }) => (
                <div key={year} className="grid grid-cols-12 items-center gap-2">
                  <span className="col-span-1 font-mono text-xs font-semibold text-[#252A26] dark:text-[#F2F7F3] tabular-nums">
                    {year}
                  </span>
                  <div className="col-span-11 relative h-9 rounded-lg bg-[#F8F6EF] dark:bg-[#141A16] border border-[#E7F0E7] dark:border-[#26312A]">
                    {/* Oct 30 illustrative statutory reference line (~83%) */}
                    <div
                      className="absolute top-0 bottom-0 border-l border-dashed border-[#B45309]/60"
                      style={{ left: '83%' }}
                      title="Illustrative Oct 30 reference window"
                    />
                    {records.map((rec) => {
                      const pos = parseMonthPosition(rec.filingDate);
                      const dotColor =
                        rec.auditStatus === 'Value Conflict'
                          ? 'bg-[#DC2626]'
                          : rec.auditStatus === 'Duplicate Excluded' || rec.auditStatus === 'Incomplete Fields'
                            ? 'bg-[#D97706]'
                            : rec.auditStatus === 'Verified'
                              ? 'bg-[#174D35] dark:bg-[#6EC28E]'
                              : 'bg-[#3B8B5A]';
                      return (
                        <div
                          key={rec.id}
                          style={{ left: `${pos}%` }}
                          title={`${rec.formType} · ${rec.filingDate} · ${rec.auditStatus} (${rec.id})`}
                          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 group"
                        >
                          <span className={`block w-3.5 h-3.5 rounded-full ${dotColor} border-2 border-[#FFFFFF] dark:border-[#19211C] shadow-xs transition-transform group-hover:scale-125`} />
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CA Compliance Matrix */}
      <div className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-5 sm:p-6">
        <div className="mb-4">
          <h2 className="font-display text-lg font-medium text-[#252A26] dark:text-[#F2F7F3]">
            CA Compliance Matrix (Filing Completeness)
          </h2>
          <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-0.5">
            Instant year-by-form audit check across mandatory annual returns and key corporate disclosures.
          </p>
        </div>
        <ComplianceMatrix rows={complianceMatrix} />
      </div>

      {/* Filter Tabs: All / Confirmed Errors / Warnings */}
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter alerts by type">
        {[
          { key: 'all' as const, label: `All Alerts (${issues.length})` },
          { key: 'Confirmed Error' as const, label: `Confirmed Errors (${totals.confirmedErrorCount})` },
          { key: 'Warning' as const, label: `Warnings (${totals.warningCount})` },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={kindFilter === tab.key}
            onClick={() => setKindFilter(tab.key)}
            className={`px-3.5 py-2 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
              kindFilter === tab.key
                ? 'bg-[#174D35] dark:bg-[#3B8B5A] border-[#174D35] dark:border-[#3B8B5A] text-[#FFFFFF]'
                : 'bg-[#FFFFFF] dark:bg-[#19211C] border-[#DCE4DC] dark:border-[#26312A] text-[#39423B] dark:text-[#C5CFC7] hover:bg-[#E7F0E7] dark:hover:bg-[#222D26]'
            }`}
          >
            {tab.label}
          </button>
        ))}
        {categoryFilter !== 'all' && (
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-xl bg-[#FEF7E8] dark:bg-[#2E2514] border border-[#F3D59B] dark:border-[#5E4B23] text-[#92400E] dark:text-[#FBBF24] cursor-pointer"
          >
            Filtered by category
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Alert List */}
      {filteredIssues.length === 0 ? (
        <div className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-10 text-center">
          <CheckCircle2 className="w-8 h-8 text-[#3B8B5A] mx-auto mb-2" aria-hidden="true" />
          <p className="font-medium text-[#252A26] dark:text-[#F2F7F3]">No alerts in this filter</p>
        </div>
      ) : (
        <div className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl divide-y divide-[#E7F0E7] dark:divide-[#26312A]">
          {filteredIssues.map((issue) => {
            const Icon =
              issue.severity === 'High'
                ? AlertCircle
                : issue.severity === 'Medium'
                  ? AlertTriangle
                  : Info;
            const colorClass =
              issue.kind === 'Confirmed Error'
                ? 'text-[#991B1B] dark:text-[#F87171]'
                : issue.severity === 'High'
                  ? 'text-[#991B1B] dark:text-[#F87171]'
                  : issue.severity === 'Medium'
                    ? 'text-[#92400E] dark:text-[#FBBF24]'
                    : 'text-[#174D35] dark:text-[#6EC28E]';

            return (
              <article key={issue.id} className="p-5 sm:p-6">
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                      <span className={`inline-flex items-center gap-1 font-semibold ${colorClass}`}>
                        <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        {issue.kind}
                      </span>
                      <span className="text-[#B8C4BA] dark:text-[#425248]" aria-hidden="true">·</span>
                      <span className="font-medium text-[#525D55] dark:text-[#A4B2A8]">
                        {issue.severity} Severity
                      </span>
                      <span className="text-[#B8C4BA] dark:text-[#425248]" aria-hidden="true">·</span>
                      <span className="text-[#525D55] dark:text-[#A4B2A8]">{issue.categoryLabel}</span>
                      <span className="text-[#B8C4BA] dark:text-[#425248]" aria-hidden="true">·</span>
                      <span className="font-mono text-[#252A26] dark:text-[#E7ECE8] tabular-nums">
                        FY {issue.year}
                      </span>
                    </div>

                    <h3 className="font-display text-lg font-medium text-[#252A26] dark:text-[#F2F7F3] mt-1.5">
                      {issue.title}
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3 text-[13.5px] leading-relaxed">
                      <div>
                        <p className="text-xs font-medium text-[#647067] dark:text-[#8E9C92] mb-1">Explanation</p>
                        <p className="text-[#39423B] dark:text-[#C5CFC7]">{issue.problem}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-[#174D35] dark:text-[#6EC28E] mb-1">How the system handled it</p>
                        <p className="text-[#252A26] dark:text-[#E7ECE8]">{issue.resolution}</p>
                      </div>
                    </div>

                    {issue.relatedFilingIds.length > 0 && (
                      <p className="font-mono text-xs text-[#647067] dark:text-[#8E9C92] mt-3">
                        Reference IDs: {issue.relatedFilingIds.join(' · ')}
                      </p>
                    )}
                  </div>

                  {(issue.rawValue || issue.adoptedValue) && (
                    <div className="lg:w-64 shrink-0 bg-[#F8F6EF] dark:bg-[#141A16] border border-[#E7F0E7] dark:border-[#26312A] rounded-xl p-3.5 text-xs space-y-2">
                      {issue.rawValue && (
                        <div>
                          <p className="text-[#647067] dark:text-[#8E9C92]">Observed / Original</p>
                          <p className="font-mono text-[#39423B] dark:text-[#C5CFC7] mt-0.5 tabular-nums">{issue.rawValue}</p>
                        </div>
                      )}
                      {issue.adoptedValue && (
                        <div className="pt-2 border-t border-[#DCE4DC] dark:border-[#26312A]">
                          <p className="text-[#174D35] dark:text-[#6EC28E] font-medium">Used in Analysis</p>
                          <p className="font-mono text-[#252A26] dark:text-[#F2F7F3] mt-0.5 tabular-nums">{issue.adoptedValue}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
