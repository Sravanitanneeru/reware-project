import { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Search,
  Upload,
  X,
} from 'lucide-react';
import type { DisplayPreferences, ProcessedFilingRecord, ValidationReport } from '../../types/filing';

interface FilingRecordsViewProps {
  report: ValidationReport;
  prefs: DisplayPreferences;
  datasetMode: 'sample' | 'extended' | 'custom';
  onResetSample: () => void;
  onLoadExtended: () => void;
  onClearData: () => void;
  onImportJson: (text: string) => void;
  onRerunAudit: () => void;
}

type SortKey = 'year' | 'formType' | 'filingDate' | 'filingStatus' | 'auditStatus';

export function FilingRecordsView({
  report,
  prefs,
  datasetMode,
  onResetSample,
  onLoadExtended,
  onClearData,
  onImportJson,
  onRerunAudit,
}: FilingRecordsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [yearFilter, setYearFilter] = useState('all');
  const [formFilter, setFormFilter] = useState('all');
  const [qualityFilter, setQualityFilter] = useState('all');
  const [sortKey, setSortKey] = useState<SortKey>('year');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [selectedRecord, setSelectedRecord] = useState<ProcessedFilingRecord | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const years = useMemo(
    () => Array.from(new Set(report.processedFilings.map((r) => r.year))).sort((a, b) => b - a),
    [report.processedFilings]
  );
  const forms = useMemo(
    () => Array.from(new Set(report.processedFilings.map((r) => r.formType))).sort(),
    [report.processedFilings]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return report.processedFilings
      .filter((r) => {
        if (yearFilter !== 'all' && String(r.year) !== yearFilter) return false;
        if (formFilter !== 'all' && r.formType !== formFilter) return false;
        if (qualityFilter !== 'all' && r.auditStatus !== qualityFilter) return false;
        if (!q) return true;
        return (
          r.id.toLowerCase().includes(q) ||
          r.formType.toLowerCase().includes(q) ||
          r.documentTitle.toLowerCase().includes(q) ||
          r.financialYear.toLowerCase().includes(q) ||
          r.filingStatus.toLowerCase().includes(q) ||
          r.filingDate.includes(q)
        );
      })
      .sort((a, b) => {
        let cmp = 0;
        if (sortKey === 'year') cmp = a.year - b.year || a.filingDate.localeCompare(b.filingDate);
        else cmp = String(a[sortKey]).localeCompare(String(b[sortKey]));
        return sortDir === 'asc' ? cmp : -cmp;
      });
  }, [report.processedFilings, searchQuery, yearFilter, formFilter, qualityFilter, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;
  const rows = filtered.slice(start, start + pageSize);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(key);
      setSortDir('desc');
    }
    setPage(1);
  };

  const renderSortIcon = (key: SortKey) => {
    if (sortKey !== key) return <ArrowUpDown className="w-3.5 h-3.5 text-[#8E9C92]" aria-hidden="true" />;
    return sortDir === 'asc' ? (
      <ArrowUp className="w-3.5 h-3.5 text-[#174D35] dark:text-[#6EC28E]" aria-hidden="true" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-[#174D35] dark:text-[#6EC28E]" aria-hidden="true" />
    );
  };

  const rowPad = prefs.compactTables ? 'py-2' : 'py-3.5';

  return (
    <div className="space-y-6">
      <header className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#3B8B5A] dark:text-[#6EC28E]">Document Register</p>
          <h1 className="font-display text-3xl font-medium text-[#174D35] dark:text-[#F2F7F3] mt-1 tracking-tight">
            Filing Records
          </h1>
          <p className="text-sm text-[#525D55] dark:text-[#A4B2A8] mt-1">
            All original simulated records preserved with search, filtering, sorting, and JSON payload inspection.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onResetSample}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              datasetMode === 'sample'
                ? 'bg-[#174D35] dark:bg-[#3B8B5A] border-[#174D35] text-[#FFFFFF]'
                : 'bg-[#FFFFFF] dark:bg-[#19211C] border-[#DCE4DC] dark:border-[#26312A] text-[#39423B] dark:text-[#C5CFC7]'
            }`}
          >
            filings.json (15)
          </button>
          <button
            type="button"
            onClick={onLoadExtended}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              datasetMode === 'extended'
                ? 'bg-[#174D35] dark:bg-[#3B8B5A] border-[#174D35] text-[#FFFFFF]'
                : 'bg-[#FFFFFF] dark:bg-[#19211C] border-[#DCE4DC] dark:border-[#26312A] text-[#39423B] dark:text-[#C5CFC7]'
            }`}
          >
            Large Set (120)
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-lg text-[#252A26] dark:text-[#E7ECE8] hover:bg-[#E7F0E7] dark:hover:bg-[#222D26] cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            Import JSON
          </button>
          <button
            type="button"
            onClick={onRerunAudit}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-lg text-[#252A26] dark:text-[#E7ECE8] hover:bg-[#E7F0E7] dark:hover:bg-[#222D26] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            Re-run
          </button>
          <button
            type="button"
            onClick={onClearData}
            className="px-2.5 py-1.5 text-xs font-medium text-[#647067] dark:text-[#8E9C92] hover:text-[#B91C1C] cursor-pointer"
          >
            Clear
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => {
                if (typeof reader.result === 'string') onImportJson(reader.result);
              };
              reader.readAsText(file);
              e.target.value = '';
            }}
          />
        </div>
      </header>

      {/* Search & Filters */}
      <div className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#647067] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search by document ID, form type, status..."
            aria-label="Search filing records"
            className="w-full pl-9 pr-3 py-2 text-xs bg-[#F8F6EF] dark:bg-[#141A16] border border-[#DCE4DC] dark:border-[#2C3830] rounded-lg text-[#252A26] dark:text-[#F2F7F3] placeholder:text-[#7F8A82]"
          />
        </div>

        <select
          value={yearFilter}
          onChange={(e) => {
            setYearFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by financial year"
          className="px-3 py-2 text-xs bg-[#F8F6EF] dark:bg-[#141A16] border border-[#DCE4DC] dark:border-[#2C3830] rounded-lg text-[#252A26] dark:text-[#F2F7F3]"
        >
          <option value="all">All Years</option>
          {years.map((y) => (
            <option key={y} value={String(y)}>
              {y}
            </option>
          ))}
        </select>

        <select
          value={formFilter}
          onChange={(e) => {
            setFormFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by filing type"
          className="px-3 py-2 text-xs bg-[#F8F6EF] dark:bg-[#141A16] border border-[#DCE4DC] dark:border-[#2C3830] rounded-lg text-[#252A26] dark:text-[#F2F7F3]"
        >
          <option value="all">All Filing Types</option>
          {forms.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>

        <select
          value={qualityFilter}
          onChange={(e) => {
            setQualityFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by data quality status"
          className="px-3 py-2 text-xs bg-[#F8F6EF] dark:bg-[#141A16] border border-[#DCE4DC] dark:border-[#2C3830] rounded-lg text-[#252A26] dark:text-[#F2F7F3]"
        >
          <option value="all">All Quality Statuses</option>
          <option value="Verified">Verified</option>
          <option value="Supporting">Supporting</option>
          <option value="Incomplete Fields">Incomplete Fields</option>
          <option value="Duplicate Excluded">Duplicate Excluded</option>
          <option value="Value Conflict">Value Conflict</option>
        </select>
      </div>

      {/* Table with required columns */}
      <div className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left border-collapse">
            <thead>
              <tr className="bg-[#F8F6EF] dark:bg-[#141A16] border-b border-[#DCE4DC] dark:border-[#26312A] text-xs font-medium text-[#525D55] dark:text-[#A4B2A8]">
                <th className="py-3 pl-5 pr-3">
                  <button type="button" onClick={() => handleSort('year')} className="inline-flex items-center gap-1 cursor-pointer">
                    Financial Year {renderSortIcon('year')}
                  </button>
                </th>
                <th className="py-3 px-3">
                  <button type="button" onClick={() => handleSort('formType')} className="inline-flex items-center gap-1 cursor-pointer">
                    Filing Type {renderSortIcon('formType')}
                  </button>
                </th>
                <th className="py-3 px-3">
                  <button type="button" onClick={() => handleSort('filingDate')} className="inline-flex items-center gap-1 cursor-pointer">
                    Filing Date {renderSortIcon('filingDate')}
                  </button>
                </th>
                <th className="py-3 px-3">
                  <button type="button" onClick={() => handleSort('filingStatus')} className="inline-flex items-center gap-1 cursor-pointer">
                    Filing Status {renderSortIcon('filingStatus')}
                  </button>
                </th>
                <th className="py-3 px-3">Document Reference</th>
                <th className="py-3 px-3 pr-5">
                  <button type="button" onClick={() => handleSort('auditStatus')} className="inline-flex items-center gap-1 cursor-pointer">
                    Data Quality Status {renderSortIcon('auditStatus')}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7F0E7] dark:divide-[#232D27] text-sm">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 px-5 text-center text-[#647067] dark:text-[#8E9C92]">
                    No filing records match your search or filter selections.
                  </td>
                </tr>
              ) : (
                rows.map((r) => {
                  const qualityColor =
                    r.auditStatus === 'Verified'
                      ? 'text-[#174D35] dark:text-[#6EC28E]'
                      : r.auditStatus === 'Value Conflict'
                        ? 'text-[#991B1B] dark:text-[#F87171]'
                        : r.auditStatus === 'Duplicate Excluded' || r.auditStatus === 'Incomplete Fields'
                          ? 'text-[#92400E] dark:text-[#FBBF24]'
                          : 'text-[#525D55] dark:text-[#A4B2A8]';

                  return (
                    <tr
                      key={r.id}
                      onClick={() => setSelectedRecord(r)}
                      className="hover:bg-[#F8F6EF]/80 dark:hover:bg-[#1F2A23] transition-colors cursor-pointer"
                    >
                      <td className={`${rowPad} pl-5 pr-3 whitespace-nowrap`}>
                        <span className="font-mono font-medium text-[#252A26] dark:text-[#F2F7F3] tabular-nums">{r.financialYear}</span>
                      </td>
                      <td className={`${rowPad} px-3 max-w-[280px]`}>
                        <p className="font-medium text-[#252A26] dark:text-[#F2F7F3] truncate" title={`${r.formType} ${r.documentTitle}`}>
                          <span className="font-mono text-xs text-[#174D35] dark:text-[#6EC28E] mr-1.5">{r.formType}</span>
                          {r.documentTitle}
                        </p>
                      </td>
                      <td className={`${rowPad} px-3 font-mono text-xs text-[#465149] dark:text-[#B9C5BC] tabular-nums whitespace-nowrap`}>
                        {r.filingDate}
                      </td>
                      <td className={`${rowPad} px-3 text-xs text-[#465149] dark:text-[#B9C5BC] whitespace-nowrap max-w-[140px] truncate`} title={r.filingStatus}>
                        {r.filingStatus}
                      </td>
                      <td className={`${rowPad} px-3 font-mono text-xs text-[#174D35] dark:text-[#6EC28E] whitespace-nowrap max-w-[180px] truncate`} title={r.id}>
                        {r.id}
                      </td>
                      <td className={`${rowPad} px-3 pr-5 text-xs font-medium whitespace-nowrap ${qualityColor}`}>
                        {r.auditStatus}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-5 py-3.5 bg-[#F8F6EF] dark:bg-[#141A16] border-t border-[#E7F0E7] dark:border-[#26312A] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-[#525D55] dark:text-[#A4B2A8]">
          <div className="flex items-center gap-3 tabular-nums">
            <span>
              Showing {filtered.length === 0 ? 0 : start + 1}–{Math.min(start + pageSize, filtered.length)} of {filtered.length} records
            </span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              aria-label="Rows per page"
              className="px-2 py-1 bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#2C3830] rounded-md text-[#252A26] dark:text-[#F2F7F3]"
            >
              <option value={10}>10 / page</option>
              <option value={25}>25 / page</option>
              <option value={50}>50 / page</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#DCE4DC] dark:border-[#2C3830] bg-[#FFFFFF] dark:bg-[#19211C] text-[#252A26] dark:text-[#F2F7F3] disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Prev
            </button>
            <span className="font-mono tabular-nums">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#DCE4DC] dark:border-[#2C3830] bg-[#FFFFFF] dark:bg-[#19211C] text-[#252A26] dark:text-[#F2F7F3] disabled:opacity-40 cursor-pointer"
            >
              Next
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Record JSON Modal */}
      {selectedRecord && (
        <div
          className="fixed inset-0 z-50 bg-[#10261D]/55 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedRecord(null)}
        >
          <div
            className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl max-w-xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[#E7F0E7] dark:border-[#26312A] flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-[#3B8B5A] dark:text-[#6EC28E]">
                  {selectedRecord.formType} · {selectedRecord.financialYear}
                </p>
                <h2 className="font-display text-xl font-medium text-[#252A26] dark:text-[#F2F7F3] mt-0.5">
                  {selectedRecord.documentTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-[#525D55] hover:bg-[#E7F0E7] dark:hover:bg-[#232D27] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4">
              <div className="bg-[#E7F0E7] dark:bg-[#1F2C24] rounded-xl p-4 text-xs">
                <p className="font-semibold text-[#174D35] dark:text-[#6EC28E]">
                  Data Quality Status: {selectedRecord.auditStatus}
                </p>
                <p className="text-[#252A26] dark:text-[#DCE6DF] mt-1">{selectedRecord.auditNote}</p>
              </div>
              <pre className="bg-[#18201B] text-[#E7F0E7] rounded-xl p-4 text-xs font-mono overflow-x-auto leading-relaxed">
                {JSON.stringify(selectedRecord, null, 2)}
              </pre>
            </div>
            <div className="px-6 py-3.5 border-t border-[#E7F0E7] dark:border-[#26312A] flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="px-4 py-2 text-xs font-medium bg-[#174D35] text-[#FFFFFF] rounded-lg hover:bg-[#103827] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
