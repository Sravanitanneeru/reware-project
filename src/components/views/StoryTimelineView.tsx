import { useState } from 'react';
import { TIMELINE_MILESTONES } from '../../data/rawFilings';
import { formatCurrency, formatPct } from '../../engine/validationEngine';
import type { DisplayPreferences, ValidationReport } from '../../types/filing';

interface StoryTimelineViewProps {
  report: ValidationReport;
  prefs: DisplayPreferences;
}

export function StoryTimelineView({ report, prefs }: StoryTimelineViewProps) {
  const [selectedYear, setSelectedYear] = useState<number>(2025);
  const metricByYear = new Map(report.annualMetrics.map((m) => [m.year, m]));
  const activeMilestone = TIMELINE_MILESTONES.find((m) => m.year === selectedYear) ?? TIMELINE_MILESTONES[0];
  const activeMetric = metricByYear.get(activeMilestone.year);

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-semibold text-[#3B8B5A] dark:text-[#6EC28E]">2021 – 2025 Business Journey</p>
        <h1 className="font-display text-3xl font-medium text-[#174D35] dark:text-[#F2F7F3] mt-1 tracking-tight">
          Our Story
        </h1>
        <p className="text-sm text-[#525D55] dark:text-[#A4B2A8] mt-1 max-w-2xl">
          Verified financial figures are presented alongside clearly marked illustrative business milestones so reviewers never confuse narrative context with filing facts.
        </p>
      </header>

      {/* Interactive year selector cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {TIMELINE_MILESTONES.map((step) => {
          const metric = metricByYear.get(step.year);
          const isSelected = step.year === selectedYear;
          const isLoss = metric !== undefined && metric.profitLakhs < 0;

          return (
            <button
              key={step.year}
              type="button"
              onClick={() => setSelectedYear(step.year)}
              aria-pressed={isSelected}
              className={`text-left rounded-2xl p-4 border transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'bg-[#174D35] dark:bg-[#3B8B5A] border-[#174D35] dark:border-[#3B8B5A] text-[#FFFFFF] -translate-y-0.5 shadow-sm'
                  : 'bg-[#FFFFFF] dark:bg-[#19211C] border-[#DCE4DC] dark:border-[#26312A] text-[#252A26] dark:text-[#E7ECE8] hover:border-[#3B8B5A]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-sm font-semibold tabular-nums ${
                      isSelected ? 'text-[#E7F0E7]' : 'text-[#174D35] dark:text-[#6EC28E]'
                    }`}
                  >
                    {step.year}
                  </span>
                  {metric && (
                    <span
                      className={`text-[11px] font-medium ${
                        isSelected ? 'text-[#E7F0E7]' : isLoss ? 'text-[#B91C1C] dark:text-[#F87171]' : 'text-[#3B8B5A] dark:text-[#6EC28E]'
                      }`}
                    >
                      {isLoss ? 'Loss' : 'Profit'}
                    </span>
                  )}
                </div>
                <p className="font-medium text-sm mt-2 leading-snug">{step.chapter}</p>
              </div>
              <div
                className={`mt-4 pt-3 border-t text-xs font-mono tabular-nums space-y-0.5 ${
                  isSelected ? 'border-[#3B8B5A] dark:border-[#6EC28E] text-[#E7F0E7]' : 'border-[#E7F0E7] dark:border-[#26312A] text-[#525D55] dark:text-[#A4B2A8]'
                }`}
              >
                <p>Rev: {metric ? formatCurrency(metric.revenueLakhs, prefs.unit, { compact: true, decimals: prefs.decimals }) : '—'}</p>
                <p className={isSelected ? 'text-[#FFFFFF]' : isLoss ? 'text-[#B91C1C] dark:text-[#F87171]' : 'text-[#174D35] dark:text-[#6EC28E]'}>
                  P&amp;L: {metric ? formatCurrency(metric.profitLakhs, prefs.unit, { signed: true, compact: true, decimals: prefs.decimals }) : '—'}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Year Expanded Chapter with Matching Editorial Image */}
      <div className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl overflow-hidden grid grid-cols-1 xl:grid-cols-12 items-stretch">
        <div className="xl:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
              <span className="font-mono font-semibold text-[#174D35] dark:text-[#6EC28E] tabular-nums">
                {activeMilestone.year} · {activeMetric?.financialYear ?? `FY ${activeMilestone.year}`}
              </span>
              <span className="text-[#B8C4BA] dark:text-[#425248]" aria-hidden="true">·</span>
              <span className="font-medium text-[#525D55] dark:text-[#A4B2A8]">{activeMilestone.chapter}</span>
              {prefs.showIllustrativeBadges && (
                <>
                  <span className="text-[#B8C4BA] dark:text-[#425248]" aria-hidden="true">·</span>
                  <span className="text-[#92400E] dark:text-[#FBBF24] font-medium">
                    Illustrative Business Event
                  </span>
                </>
              )}
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#252A26] dark:text-[#F2F7F3] mt-2">
              {activeMilestone.title}
            </h2>
            <p className="text-[15px] leading-relaxed text-[#39423B] dark:text-[#C5CFC7] mt-3 max-w-2xl">
              {activeMilestone.narrative}
            </p>
            <p className="text-sm text-[#525D55] dark:text-[#A4B2A8] mt-2">
              Illustrative context: <span className="text-[#252A26] dark:text-[#E7ECE8]">{activeMilestone.illustrativeEvent}</span>
            </p>
          </div>

          <div>
            {activeMetric && (
              <div className="mt-6 pt-6 border-t border-[#E7F0E7] dark:border-[#26312A] grid grid-cols-2 lg:grid-cols-4 gap-5">
                <div>
                  <p className="text-xs text-[#647067] dark:text-[#8E9C92]">Verified Revenue</p>
                  <p className="font-mono text-xl font-semibold text-[#174D35] dark:text-[#F2F7F3] mt-1 tabular-nums">
                    {formatCurrency(activeMetric.revenueLakhs, prefs.unit, { decimals: prefs.decimals })}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#647067] dark:text-[#8E9C92]">Verified Net P&amp;L</p>
                  <p
                    className={`font-mono text-xl font-semibold mt-1 tabular-nums ${
                      activeMetric.profitLakhs < 0 ? 'text-[#B91C1C] dark:text-[#F87171]' : 'text-[#174D35] dark:text-[#6EC28E]'
                    }`}
                  >
                    {formatCurrency(activeMetric.profitLakhs, prefs.unit, { signed: true, decimals: prefs.decimals })}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#647067] dark:text-[#8E9C92]">YoY Revenue Growth</p>
                  <p className="font-mono text-xl font-semibold text-[#252A26] dark:text-[#F2F7F3] mt-1 tabular-nums">
                    {activeMetric.yoyRevenuePct !== null ? formatPct(activeMetric.yoyRevenuePct, { signed: true }) : 'Base Year'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#647067] dark:text-[#8E9C92]">Net Margin</p>
                  <p
                    className={`font-mono text-xl font-semibold mt-1 tabular-nums ${
                      (activeMetric.netMarginPct ?? 0) < 0 ? 'text-[#B91C1C] dark:text-[#F87171]' : 'text-[#174D35] dark:text-[#6EC28E]'
                    }`}
                  >
                    {formatPct(activeMetric.netMarginPct)}
                  </p>
                </div>
              </div>
            )}

            <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-5">{activeMilestone.eventNote}</p>
          </div>
        </div>

        <div className="xl:col-span-5 relative min-h-[240px] bg-[#E7F0E7] dark:bg-[#141A16]">
          <img
            src={
              {
                2021: '/src/assets/images/rewear_workshop_craft_1798559682108.jpg',
                2022: '/src/assets/images/rewear_collection_centre_1798559684244.jpg',
                2023: '/src/assets/images/rewear_upcycled_products_1798559682244.jpg',
                2024: '/src/assets/images/rewear_material_detail_1798557284490.jpg',
                2025: '/src/assets/images/rewear_studio_hero_1798557283630.jpg',
              }[activeMilestone.year] ?? '/src/assets/images/rewear_studio_hero_1798557283630.jpg'
            }
            alt={`Illustrative photograph for ${activeMilestone.year}: ${activeMilestone.chapter}`}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#10261D]/80 via-[#10261D]/30 to-transparent p-4">
            <p className="text-[11px] font-medium text-[#E7F0E7]">
              Chapter {activeMilestone.year} · Illustrative Studio View
            </p>
          </div>
        </div>
      </div>

      {/* Full chronological vertical timeline overview */}
      <div className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl divide-y divide-[#E7F0E7] dark:divide-[#26312A]">
        {TIMELINE_MILESTONES.map((step) => {
          const metric = metricByYear.get(step.year);
          return (
            <div key={step.year} className="p-5 sm:p-6 flex flex-col md:flex-row md:items-start gap-4 md:gap-8">
              <div className="md:w-36 shrink-0">
                <p className="font-mono text-lg font-semibold text-[#174D35] dark:text-[#6EC28E] tabular-nums">
                  {step.year}
                </p>
                <p className="text-xs font-medium text-[#525D55] dark:text-[#A4B2A8]">{step.chapter}</p>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[#252A26] dark:text-[#F2F7F3]">{step.narrative}</p>
                {metric && (
                  <p className="text-xs text-[#525D55] dark:text-[#A4B2A8] mt-1.5 font-mono tabular-nums">
                    Filing summary ({metric.sourceFilingId}): Rev {formatCurrency(metric.revenueLakhs, prefs.unit, { decimals: prefs.decimals })} · P&amp;L {formatCurrency(metric.profitLakhs, prefs.unit, { signed: true, decimals: prefs.decimals })}
                  </p>
                )}
              </div>
              <div className="text-xs text-[#92400E] dark:text-[#FBBF24] md:text-right shrink-0">
                Illustrative milestone
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
