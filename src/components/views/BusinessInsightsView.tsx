import { AlertTriangle, ArrowUpRight, TrendingUp } from 'lucide-react';
import type { ValidationReport } from '../../types/filing';

interface BusinessInsightsViewProps {
  report: ValidationReport;
}

export function BusinessInsightsView({ report }: BusinessInsightsViewProps) {
  const { insights } = report;

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-semibold text-[#3B8B5A] dark:text-[#6EC28E]">Calculated Findings Only</p>
        <h1 className="font-display text-3xl font-medium text-[#174D35] dark:text-[#F2F7F3] mt-1 tracking-tight">
          Business Insights
        </h1>
        <p className="text-sm text-[#525D55] dark:text-[#A4B2A8] mt-1 max-w-2xl">
          Every statement below is computed strictly from validated filing records. No external causes or unverified explanations are invented.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {insights.map((insight) => {
          const Icon =
            insight.tone === 'positive'
              ? TrendingUp
              : insight.tone === 'caution'
                ? AlertTriangle
                : ArrowUpRight;
          const colorClass =
            insight.tone === 'positive'
              ? 'text-[#174D35] dark:text-[#6EC28E]'
              : insight.tone === 'caution'
                ? 'text-[#92400E] dark:text-[#FBBF24]'
                : 'text-[#465149] dark:text-[#B9C5BC]';

          return (
            <article
              key={insight.id}
              className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-6 flex flex-col justify-between"
            >
              <div>
                <div className={`inline-flex items-center gap-1.5 text-xs font-semibold ${colorClass}`}>
                  <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{insight.topic}</span>
                </div>
                <h2 className="font-display text-xl font-medium text-[#252A26] dark:text-[#F2F7F3] mt-2 leading-snug">
                  {insight.headline}
                </h2>
                <p className="text-sm leading-relaxed text-[#465149] dark:text-[#B9C5BC] mt-2.5">
                  {insight.summary}
                </p>
              </div>
              <div className="mt-5 pt-3.5 border-t border-[#E7F0E7] dark:border-[#26312A]">
                <p className="text-[11px] font-medium text-[#647067] dark:text-[#8E9C92]">Supporting Data Evidence</p>
                <p className="font-mono text-xs text-[#252A26] dark:text-[#E7ECE8] mt-1 tabular-nums">{insight.evidence}</p>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
