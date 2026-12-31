import { useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Copy, XCircle } from 'lucide-react';
import type { ComplianceCellStatus, ComplianceMatrixCell, ComplianceMatrixRow } from '../types/filing';

interface ComplianceMatrixProps {
  rows: ComplianceMatrixRow[];
  compact?: boolean;
  onSelectYear?: (year: number) => void;
}

const STATUS_CONFIG: Record<
  ComplianceCellStatus,
  { label: string; tone: string; bg: string; icon: typeof CheckCircle2 | null }
> = {
  Verified: {
    label: 'Verified',
    tone: 'text-[#174D35] dark:text-[#6EC28E]',
    bg: 'bg-[#E7F0E7]/75 dark:bg-[#1E2E24]',
    icon: CheckCircle2,
  },
  Missing: {
    label: 'Missing',
    tone: 'text-[#991B1B] dark:text-[#F87171]',
    bg: 'bg-[#FDF4F3] dark:bg-[#2E1B1B]',
    icon: XCircle,
  },
  Duplicate: {
    label: 'Dup (+1)',
    tone: 'text-[#92400E] dark:text-[#FBBF24]',
    bg: 'bg-[#FEF7E8] dark:bg-[#2E2514]',
    icon: Copy,
  },
  Mismatch: {
    label: 'Mismatch',
    tone: 'text-[#991B1B] dark:text-[#F87171]',
    bg: 'bg-[#FDF4F3] dark:bg-[#2E1B1B]',
    icon: AlertTriangle,
  },
  Incomplete: {
    label: 'Incomplete',
    tone: 'text-[#92400E] dark:text-[#FBBF24]',
    bg: 'bg-[#FEF7E8] dark:bg-[#2E2514]',
    icon: AlertCircle,
  },
  'Event-Based': {
    label: '—',
    tone: 'text-[#8A958D] dark:text-[#5F6C63]',
    bg: 'bg-transparent',
    icon: null,
  },
};

export function ComplianceMatrix({ rows, compact = false, onSelectYear }: ComplianceMatrixProps) {
  const [selectedCell, setSelectedCell] = useState<{ year: number; cell: ComplianceMatrixCell } | null>(null);

  if (rows.length === 0) return null;

  const forms = compact ? ['AOC-4', 'MGT-7'] : rows[0].cells.map((c) => c.formType);

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[340px]">
          <thead>
            <tr className="border-b border-[#DCE4DC] dark:border-[#26312A] text-[11px] font-medium text-[#525D55] dark:text-[#A4B2A8]">
              <th className="py-2 pr-3 whitespace-nowrap">Year</th>
              {forms.map((form) => (
                <th key={form} className="py-2 px-2 text-center font-mono whitespace-nowrap">
                  {form}
                  {!compact && (form === 'AOC-4' || form === 'MGT-7') && (
                    <span className="block font-sans text-[10px] font-normal text-[#78847B] dark:text-[#7E8C82]">
                      Annual
                    </span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E7F0E7] dark:divide-[#232D27]">
            {rows.map((row) => {
              const displayCells = compact
                ? row.cells.filter((c) => c.formType === 'AOC-4' || c.formType === 'MGT-7')
                : row.cells;

              return (
                <tr key={row.year} className="hover:bg-[#F8F6EF]/60 dark:hover:bg-[#1E2822] transition-colors">
                  <td className="py-2.5 pr-3 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onSelectYear?.(row.year)}
                      className={`font-mono text-xs font-semibold text-[#252A26] dark:text-[#F2F7F3] tabular-nums ${
                        onSelectYear ? 'hover:text-[#174D35] dark:hover:text-[#6EC28E] cursor-pointer' : ''
                      }`}
                    >
                      {row.year}
                    </button>
                  </td>
                  {displayCells.map((cell) => {
                    const cfg = STATUS_CONFIG[cell.status];
                    const Icon = cfg.icon;
                    const isActive =
                      selectedCell?.year === row.year && selectedCell?.cell.formType === cell.formType;

                    return (
                      <td key={cell.formType} className="py-1.5 px-1.5 text-center">
                        <button
                          type="button"
                          onClick={() =>
                            compact && onSelectYear
                              ? onSelectYear(row.year)
                              : setSelectedCell(isActive ? null : { year: row.year, cell })
                          }
                          title={cell.detail}
                          className={`w-full inline-flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-medium transition-all cursor-pointer whitespace-nowrap ${cfg.bg} ${cfg.tone} ${
                            isActive ? 'ring-1 ring-[#174D35] dark:ring-[#6EC28E]' : 'hover:opacity-85'
                          }`}
                        >
                          {Icon && <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                          <span>{cfg.label}</span>
                        </button>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {!compact && selectedCell && (
        <div className="bg-[#F8F6EF] dark:bg-[#141A16] border border-[#DCE4DC] dark:border-[#26312A] rounded-xl px-4 py-3 text-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <p className="font-semibold text-[#252A26] dark:text-[#F2F7F3]">
              {selectedCell.year} · <span className="font-mono">{selectedCell.cell.formType}</span> — {selectedCell.cell.status}
            </p>
            <p className="text-[#465149] dark:text-[#B9C5BC] mt-0.5">{selectedCell.cell.detail}</p>
          </div>
          {selectedCell.cell.filingIds.length > 0 && (
            <p className="font-mono text-[11px] text-[#174D35] dark:text-[#6EC28E] whitespace-nowrap">
              {selectedCell.cell.filingIds.join(', ')}
            </p>
          )}
        </div>
      )}

      {!compact && (
        <p className="text-[11px] text-[#647067] dark:text-[#8E9C92]">
          Click any cell to inspect filing details. <span className="font-mono">AOC-4</span> &amp; <span className="font-mono">MGT-7</span> are required annually; <span className="font-mono">ADT-1</span>, <span className="font-mono">SH-7</span>, <span className="font-mono">PAS-3</span>, and <span className="font-mono">DIR-12</span> are event-based.
        </p>
      )}
    </div>
  );
}
