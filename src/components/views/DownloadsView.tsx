import { useState } from 'react';
import { Download, Eye, FileJson, FileSpreadsheet, Printer } from 'lucide-react';
import type { ValidationReport } from '../../types/filing';

interface DownloadsViewProps {
  report: ValidationReport;
  rawRecordCount: number;
  onDownloadOriginal: () => void;
  onDownloadProcessed: () => void;
  onDownloadSummaryJson: () => void;
  onDownloadSummaryCsv: () => void;
}

export function DownloadsView({
  report,
  rawRecordCount,
  onDownloadOriginal,
  onDownloadProcessed,
  onDownloadSummaryJson,
  onDownloadSummaryCsv,
}: DownloadsViewProps) {
  const [previewMode, setPreviewMode] = useState<'none' | 'summary' | 'score'>('none');

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#3B8B5A] dark:text-[#6EC28E]">Export Centre</p>
          <h1 className="font-display text-3xl font-medium text-[#174D35] dark:text-[#F2F7F3] mt-1 tracking-tight">
            Downloads
          </h1>
          <p className="text-sm text-[#525D55] dark:text-[#A4B2A8] mt-1 max-w-2xl">
            Every exported file matches the exact data, audit flags, and validated calculations currently displayed in the dashboard.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#2C3830] text-[#174D35] dark:text-[#E7F0E7] hover:bg-[#E7F0E7] dark:hover:bg-[#222D26] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Printer className="w-3.5 h-3.5" aria-hidden="true" />
          Print / Save PDF
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Original JSON */}
        <div className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <FileJson className="w-6 h-6 text-[#174D35] dark:text-[#6EC28E] mb-3" aria-hidden="true" />
            <h2 className="font-display text-xl font-medium text-[#252A26] dark:text-[#F2F7F3]">
              Original JSON
            </h2>
            <p className="text-sm text-[#465149] dark:text-[#B9C5BC] mt-2 leading-relaxed">
              Untouched sample filing records exactly as ingested ({rawRecordCount} records), preserving duplicates and conflicts for independent review.
            </p>
          </div>
          <button
            type="button"
            onClick={onDownloadOriginal}
            className="mt-6 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium bg-[#174D35] text-[#FFFFFF] rounded-xl hover:bg-[#103827] dark:bg-[#3B8B5A] dark:hover:bg-[#2E7449] transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            Download Original JSON
          </button>
        </div>

        {/* Processed JSON */}
        <div className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <FileJson className="w-6 h-6 text-[#3B8B5A] dark:text-[#6EC28E] mb-3" aria-hidden="true" />
            <h2 className="font-display text-xl font-medium text-[#252A26] dark:text-[#F2F7F3]">
              Processed JSON
            </h2>
            <p className="text-sm text-[#465149] dark:text-[#B9C5BC] mt-2 leading-relaxed">
              Complete validated output including data quality statuses, {report.issues.length} audit alerts, score deductions, insights, and deduplicated totals.
            </p>
          </div>
          <button
            type="button"
            onClick={onDownloadProcessed}
            className="mt-6 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium bg-[#E7F0E7] dark:bg-[#24322A] text-[#174D35] dark:text-[#E7F0E7] rounded-xl hover:bg-[#D5E5D5] dark:hover:bg-[#2F4136] transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            Download Processed JSON
          </button>
        </div>

        {/* Financial Summary */}
        <div className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <FileSpreadsheet className="w-6 h-6 text-[#174D35] dark:text-[#6EC28E] mb-3" aria-hidden="true" />
            <h2 className="font-display text-xl font-medium text-[#252A26] dark:text-[#F2F7F3]">
              Financial Summary
            </h2>
            <p className="text-sm text-[#465149] dark:text-[#B9C5BC] mt-2 leading-relaxed">
              Year-by-year revenue, implied costs, net profit/loss, margin, and YoY growth ({report.annualMetrics.length} years) ready for Excel or CAs.
            </p>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onDownloadSummaryCsv}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium bg-[#174D35] text-[#FFFFFF] rounded-xl hover:bg-[#103827] dark:bg-[#3B8B5A] transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              CSV
            </button>
            <button
              type="button"
              onClick={onDownloadSummaryJson}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium bg-[#FFFFFF] dark:bg-[#141A16] border border-[#DCE4DC] dark:border-[#2C3830] text-[#252A26] dark:text-[#E7ECE8] rounded-xl hover:bg-[#E7F0E7] dark:hover:bg-[#222D26] transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              JSON
            </button>
          </div>
        </div>
      </div>

      {/* Live Payload Preview */}
      <div className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-medium text-[#252A26] dark:text-[#F2F7F3]">
              Preview Export Payload
            </h2>
            <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-0.5">
              Inspect exact values before downloading.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPreviewMode(previewMode === 'summary' ? 'none' : 'summary')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#E7F0E7] dark:bg-[#24322A] text-[#174D35] dark:text-[#E7F0E7] rounded-lg cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              {previewMode === 'summary' ? 'Hide' : 'Preview'} Financial Summary
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode(previewMode === 'score' ? 'none' : 'score')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#F8F6EF] dark:bg-[#141A16] border border-[#DCE4DC] dark:border-[#2C3830] text-[#252A26] dark:text-[#E7ECE8] rounded-lg cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              {previewMode === 'score' ? 'Hide' : 'Preview'} Audit Score
            </button>
          </div>
        </div>

        {previewMode !== 'none' && (
          <pre className="mt-4 bg-[#18201B] text-[#E7F0E7] rounded-xl p-4 text-xs font-mono overflow-x-auto max-h-80 leading-relaxed">
            {JSON.stringify(
              previewMode === 'summary'
                ? { annualMetrics: report.annualMetrics, totals: report.totals }
                : report.qualityScore,
              null,
              2
            )}
          </pre>
        )}
      </div>
    </div>
  );
}
