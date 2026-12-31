import type {
  AnnualMetric,
  BusinessInsight,
  ComplianceMatrixCell,
  ComplianceMatrixRow,
  CurrencyUnit,
  DataIssue,
  FilingFormType,
  FilingRecord,
  ProcessedFilingRecord,
  QualityDeduction,
  RawAnnualMetric,
  ValidationReport,
} from '../types/filing';

const REVENUE_SWING_THRESHOLD_PCT = 80;
const ALLOWED_FORM_TYPES = new Set([
  'AOC-4',
  'MGT-7',
  'INC-20A',
  'ADT-1',
  'SH-7',
  'PAS-3',
  'DIR-12',
  'MSME-1',
  'DPT-3',
  'CHG-1',
]);

export function formatCurrency(
  valueLakhs: number | null | undefined,
  unit: CurrencyUnit = 'lakhs',
  options?: { signed?: boolean; compact?: boolean; decimals?: 1 | 2 }
): string {
  if (valueLakhs === null || valueLakhs === undefined || Number.isNaN(valueLakhs)) {
    return '—';
  }
  const absVal = Math.abs(valueLakhs);
  const sign = valueLakhs < 0 ? '-' : options?.signed && valueLakhs > 0 ? '+' : '';

  if (unit === 'crores') {
    const cr = absVal / 100;
    return `${sign}₹${cr.toFixed(2)} Cr`;
  }

  const d = options?.decimals ?? 1;
  if (options?.compact) {
    return `${sign}₹${absVal.toFixed(d)}L`;
  }

  return `${sign}₹${absVal.toFixed(d)} L`;
}

export function formatPct(
  value: number | null | undefined,
  options?: { signed?: boolean; decimals?: number }
): string {
  if (value === null || value === undefined || Number.isNaN(value) || !Number.isFinite(value)) {
    return '—';
  }
  const decimals = options?.decimals ?? 1;
  const sign = options?.signed && value > 0 ? '+' : '';
  return `${sign}${value.toFixed(decimals)}%`;
}

export function validateRawSchema(input: unknown): { valid: boolean; records: FilingRecord[]; error: string | null } {
  if (!Array.isArray(input)) {
    return {
      valid: false,
      records: [],
      error: 'Expected a JSON array of filing record objects. Please upload an array or reset to the sample dataset.',
    };
  }

  const parsed: FilingRecord[] = [];
  for (let i = 0; i < input.length; i += 1) {
    const item = input[i] as Record<string, unknown>;
    if (!item || typeof item !== 'object') {
      return {
        valid: false,
        records: [],
        error: `Record at index ${i} is not a valid JSON object.`,
      };
    }

    if (typeof item.id !== 'string' || !item.id.trim()) {
      return {
        valid: false,
        records: [],
        error: `Record at index ${i} is missing a valid string "id".`,
      };
    }

    if (typeof item.year !== 'number' || !Number.isInteger(item.year) || item.year < 1900 || item.year > 2100) {
      return {
        valid: false,
        records: [],
        error: `Record "${item.id}" has an invalid "year" value (expected a 4-digit integer).`,
      };
    }

    if (typeof item.formType !== 'string' || !ALLOWED_FORM_TYPES.has(item.formType)) {
      return {
        valid: false,
        records: [],
        error: `Record "${item.id}" has an unrecognised "formType" (${String(item.formType)}).`,
      };
    }

    if (typeof item.filingDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(item.filingDate)) {
      return {
        valid: false,
        records: [],
        error: `Record "${item.id}" must include a "filingDate" formatted as YYYY-MM-DD.`,
      };
    }

    const toNullableNum = (val: unknown): number | null => {
      if (val === null || val === undefined || val === '') return null;
      if (typeof val === 'number' && Number.isFinite(val)) return val;
      return NaN;
    };

    const rev = toNullableNum(item.revenueLakhs);
    const prof = toNullableNum(item.profitLakhs);
    const assets = toNullableNum(item.totalAssetsLakhs);
    const capital = toNullableNum(item.paidUpCapitalLakhs);

    if (Number.isNaN(rev) || Number.isNaN(prof) || Number.isNaN(assets) || Number.isNaN(capital)) {
      return {
        valid: false,
        records: [],
        error: `Record "${item.id}" contains non-numeric values in revenue, profit, assets, or paid-up capital.`,
      };
    }

    const fyEnd = String((item.year + 1) % 100).padStart(2, '0');
    parsed.push({
      id: item.id.trim(),
      year: item.year,
      financialYear:
        typeof item.financialYear === 'string' && item.financialYear.trim()
          ? item.financialYear.trim()
          : `FY ${item.year}–${fyEnd}`,
      formType: item.formType as FilingRecord['formType'],
      documentTitle:
        typeof item.documentTitle === 'string' && item.documentTitle.trim()
          ? item.documentTitle.trim()
          : `${item.formType} Filing`,
      filingDate: item.filingDate,
      filingStatus:
        typeof item.filingStatus === 'string' && item.filingStatus.trim()
          ? item.filingStatus.trim()
          : 'Filed (Simulated)',
      source:
        item.source === 'Simulated Annual Return' || item.source === 'Simulated Annexure'
          ? item.source
          : 'Simulated Registry Extract',
      revenueLakhs: rev,
      profitLakhs: prof,
      totalAssetsLakhs: assets,
      paidUpCapitalLakhs: capital,
      notes: typeof item.notes === 'string' ? item.notes : '',
      isSimulated: true,
    });
  }

  return { valid: true, records: parsed, error: null };
}

export function buildValidationReport(rawFilings: FilingRecord[]): ValidationReport {
  const nowIso = new Date().toISOString();

  if (rawFilings.length === 0) {
    return {
      isEmpty: true,
      schemaError: null,
      processedFilings: [],
      annualMetrics: [],
      rawAnnualMetrics: [],
      complianceMatrix: [],
      issues: [],
      insights: [],
      qualityScore: {
        score: 0,
        label: 'No Data',
        deductions: [],
      },
      totals: {
        rawRevenueSumLakhs: 0,
        rawModeTotalRevenueLakhs: 0,
        rawModeTotalProfitLakhs: 0,
        cleanRevenueSumLakhs: 0,
        cleanProfitSumLakhs: 0,
        cleanExpensesSumLakhs: 0,
        cumulativeMarginPct: null,
        latestYoYRevenuePct: null,
        rawRecordCount: 0,
        uniqueRecordCount: 0,
        duplicateCount: 0,
        conflictCount: 0,
        missingFilingCount: 0,
        missingFieldCount: 0,
        confirmedErrorCount: 0,
        warningCount: 0,
        yearsCovered: [],
        highestRevenueYear: null,
        highestProfitYear: null,
        highestMarginYear: null,
        lowestProfitYear: null,
        latestPaidUpCapitalLakhs: null,
      },
      generatedAt: nowIso,
    };
  }

  const issues: DataIssue[] = [];
  const seenSignatures = new Map<string, FilingRecord>();
  const processedFilings: ProcessedFilingRecord[] = [];
  let duplicateCount = 0;

  // Raw AOC-4 revenue sum before deduplication (original records are never silently deleted)
  const rawRevenueSumLakhs = Number(
    rawFilings
      .filter((f) => f.formType === 'AOC-4' && f.revenueLakhs !== null)
      .reduce((acc, f) => acc + (f.revenueLakhs ?? 0), 0)
      .toFixed(2)
  );

  // Step 1: Detect duplicates (preserved in processedFilings, flagged as Confirmed Error)
  for (const record of rawFilings) {
    const signature = [
      record.year,
      record.formType,
      record.filingDate,
      record.revenueLakhs ?? 'null',
      record.profitLakhs ?? 'null',
      record.totalAssetsLakhs ?? 'null',
    ].join('|');

    const existing = seenSignatures.get(signature);
    if (existing) {
      duplicateCount += 1;
      processedFilings.push({
        ...record,
        auditStatus: 'Duplicate Excluded',
        auditNote: `Exact duplicate of ${existing.id}; preserved in original records and excluded from financial totals to prevent double-counting.`,
        duplicateOfId: existing.id,
      });

      issues.push({
        id: `DUP-${record.id}`,
        kind: 'Confirmed Error',
        category: 'duplicate_record',
        categoryLabel: 'Duplicate Filing',
        severity: 'Medium',
        year: record.year,
        title: `Duplicate ${record.formType} submission detected in ${record.year}`,
        problem: `Records ${existing.id} and ${record.id} share identical year (${record.year}), form type (${record.formType}), filing date (${record.filingDate}), and financial figures.`,
        resolution: `Original record ${record.id} was preserved for audit trail integrity, while calculations retain only ${existing.id} so totals are not double-counted.`,
        relatedFilingIds: [existing.id, record.id],
        rawValue:
          record.revenueLakhs !== null
            ? `${formatCurrency(record.revenueLakhs)} counted twice`
            : '2 identical submissions',
        adoptedValue:
          record.revenueLakhs !== null
            ? `${formatCurrency(record.revenueLakhs)} counted once`
            : '1 unique submission retained',
      });
    } else {
      seenSignatures.set(signature, record);
      const isCoreFinancial = record.formType === 'AOC-4' || record.formType === 'MGT-7';
      processedFilings.push({
        ...record,
        auditStatus: isCoreFinancial ? 'Verified' : 'Supporting',
        auditNote: isCoreFinancial
          ? 'Retained as a unique core annual filing record.'
          : 'Retained as a supporting corporate annexure (excluded from revenue sums).',
      });
    }
  }

  const uniqueFilings = processedFilings.filter((f) => f.auditStatus !== 'Duplicate Excluded');

  // Step 2: Check missing financial fields on core AOC-4 filings
  let missingFieldCount = 0;
  for (const record of uniqueFilings) {
    if (record.formType === 'AOC-4') {
      const missingFields: string[] = [];
      if (record.revenueLakhs === null) missingFields.push('Revenue');
      if (record.profitLakhs === null) missingFields.push('Net Profit / Loss');
      if (record.totalAssetsLakhs === null) missingFields.push('Total Assets');
      if (record.paidUpCapitalLakhs === null) missingFields.push('Paid-Up Capital');

      if (missingFields.length > 0) {
        missingFieldCount += missingFields.length;
        const idx = processedFilings.findIndex((p) => p.id === record.id);
        if (idx !== -1) {
          processedFilings[idx] = {
            ...processedFilings[idx],
            auditStatus: 'Incomplete Fields',
            auditNote: `Missing expected field(s): ${missingFields.join(', ')}. Available revenue/profit values remain usable.`,
          };
        }

        issues.push({
          id: `FIELD-${record.id}`,
          kind: 'Warning',
          category: 'missing_field',
          categoryLabel: 'Missing Financial Field',
          severity: missingFields.includes('Revenue') || missingFields.includes('Net Profit / Loss') ? 'High' : 'Advisory',
          year: record.year,
          title: `Missing ${missingFields.join(', ')} in ${record.year} ${record.formType}`,
          problem: `Record ${record.id} (${record.financialYear}) omits ${missingFields.join(', ')}. Complete balance-sheet ratio analysis for this field is unavailable.`,
          resolution: `The engine did not invent placeholder values; it left missing fields blank (—) and continued calculations with verified figures.`,
          relatedFilingIds: [record.id],
          rawValue: `Null / absent: ${missingFields.join(', ')}`,
          adoptedValue: 'Left blank (—); no fabrication',
        });
      }
    }
  }

  // Step 3: Determine continuous year range
  const yearsPresent = Array.from(new Set(uniqueFilings.map((f) => f.year))).sort((a, b) => a - b);
  const minYear = yearsPresent[0];
  const maxYear = yearsPresent[yearsPresent.length - 1];
  const continuousYears: number[] = [];
  for (let y = minYear; y <= maxYear; y += 1) {
    continuousYears.push(y);
  }

  // Step 4: Check missing annual filings and cross-filing value inconsistencies
  let conflictCount = 0;
  let missingFilingCount = 0;
  const annualDrafts: Array<{
    year: number;
    financialYear: string;
    revenueLakhs: number;
    profitLakhs: number;
    totalAssetsLakhs: number | null;
    paidUpCapitalLakhs: number | null;
    sourceFilingId: string;
    flags: string[];
  }> = [];

  for (const year of continuousYears) {
    const fyRecords = uniqueFilings.filter((f) => f.year === year);
    const aoc4 = fyRecords.find((f) => f.formType === 'AOC-4');
    const mgt7 = fyRecords.find((f) => f.formType === 'MGT-7');
    const fyEnd = String((year + 1) % 100).padStart(2, '0');
    const financialYear = aoc4?.financialYear ?? mgt7?.financialYear ?? `FY ${year}–${fyEnd}`;

    if (!aoc4) {
      missingFilingCount += 1;
      issues.push({
        id: `MISS-AOC4-${year}`,
        kind: 'Warning',
        category: 'missing_filing',
        categoryLabel: 'Missing Filing',
        severity: 'High',
        year,
        title: `Missing AOC-4 Financial Statements for ${year}`,
        problem: `No audited AOC-4 filing was found for ${financialYear}. Annual revenue and profit cannot be independently verified.`,
        resolution: mgt7
          ? `System used secondary MGT-7 figures as a provisional fallback and flagged the year as incomplete.`
          : `System omitted ${year} from financial aggregations rather than estimating numbers.`,
        relatedFilingIds: mgt7 ? [mgt7.id] : [],
        rawValue: 'AOC-4 absent',
        adoptedValue: mgt7 && mgt7.revenueLakhs !== null ? `Provisional ${formatCurrency(mgt7.revenueLakhs)}` : 'Excluded from totals',
      });
    }

    if (!mgt7) {
      missingFilingCount += 1;
      issues.push({
        id: `MISS-MGT7-${year}`,
        kind: 'Warning',
        category: 'missing_filing',
        categoryLabel: 'Missing Filing',
        severity: 'Medium',
        year,
        title: `Missing MGT-7 Annual Return for ${year}`,
        problem: `Expected annual return MGT-7 for ${financialYear} is absent from the sample extract. Only ${fyRecords.map((r) => r.formType).join(', ') || 'no records'} were recorded.`,
        resolution: aoc4
          ? `Proceeded using verified AOC-4 (${aoc4.id}) and logged that MGT-7 cross-verification could not be performed.`
          : `Logged as a compliance gap requiring manual retrieval.`,
        relatedFilingIds: aoc4 ? [aoc4.id] : [],
        rawValue: 'MGT-7 absent',
        adoptedValue: aoc4 ? 'Verified via AOC-4 only' : 'Unverified',
      });
    }

    const flags: string[] = [];
    if (!mgt7) flags.push('Missing MGT-7');
    if (processedFilings.some((p) => p.year === year && p.auditStatus === 'Duplicate Excluded')) {
      flags.push('Duplicate Cleaned');
    }
    if (processedFilings.some((p) => p.year === year && p.auditStatus === 'Incomplete Fields')) {
      flags.push('Missing Field');
    }

    // Consistency check between AOC-4 and MGT-7
    if (aoc4 && mgt7 && aoc4.revenueLakhs !== null && mgt7.revenueLakhs !== null) {
      const revDiff = Math.abs(aoc4.revenueLakhs - mgt7.revenueLakhs);
      const profDiff =
        aoc4.profitLakhs !== null && mgt7.profitLakhs !== null
          ? Math.abs(aoc4.profitLakhs - mgt7.profitLakhs)
          : 0;

      if (revDiff > 0.01 || profDiff > 0.01) {
        conflictCount += 1;
        flags.push('Value Conflict Resolved');

        const mgtIndex = processedFilings.findIndex((p) => p.id === mgt7.id);
        if (mgtIndex !== -1) {
          processedFilings[mgtIndex] = {
            ...processedFilings[mgtIndex],
            auditStatus: 'Value Conflict',
            auditNote: `Conflicted with audited ${aoc4.id} (Rev: ${formatCurrency(mgt7.revenueLakhs)} vs ${formatCurrency(aoc4.revenueLakhs)}; Profit: ${formatCurrency(mgt7.profitLakhs)} vs ${formatCurrency(aoc4.profitLakhs)}). Audited AOC-4 adopted.`,
          };
        }

        issues.push({
          id: `CONF-${year}`,
          kind: 'Confirmed Error',
          category: 'inconsistent_value',
          categoryLabel: 'Inconsistent Values',
          severity: 'High',
          year,
          title: `Conflicting revenue and profit figures in ${year}`,
          problem: `Audited AOC-4 (${aoc4.id}) reports Revenue ${formatCurrency(aoc4.revenueLakhs)} and Profit ${formatCurrency(aoc4.profitLakhs)}, whereas Annual Return MGT-7 (${mgt7.id}) reports Revenue ${formatCurrency(mgt7.revenueLakhs)} and Profit ${formatCurrency(mgt7.profitLakhs)}. Variance: ${formatCurrency(revDiff)} revenue, ${formatCurrency(profDiff)} profit.`,
          resolution: `Both original records are preserved. Following standard audit priority, audited AOC-4 (${aoc4.id}) was adopted for charts and totals, while ${mgt7.id} remains flagged for CA review.`,
          relatedFilingIds: [aoc4.id, mgt7.id],
          rawValue: `MGT-7: Rev ${formatCurrency(mgt7.revenueLakhs)}, P&L ${formatCurrency(mgt7.profitLakhs)}`,
          adoptedValue: `AOC-4: Rev ${formatCurrency(aoc4.revenueLakhs)}, P&L ${formatCurrency(aoc4.profitLakhs)}`,
        });
      }
    }

    const chosenFinancial =
      aoc4 && aoc4.revenueLakhs !== null && aoc4.profitLakhs !== null
        ? aoc4
        : mgt7 && mgt7.revenueLakhs !== null && mgt7.profitLakhs !== null
          ? mgt7
          : null;

    if (chosenFinancial && chosenFinancial.revenueLakhs !== null && chosenFinancial.profitLakhs !== null) {
      const latestCap =
        fyRecords
          .map((r) => r.paidUpCapitalLakhs)
          .filter((v): v is number => v !== null)
          .pop() ?? null;

      annualDrafts.push({
        year,
        financialYear,
        revenueLakhs: Number(chosenFinancial.revenueLakhs.toFixed(2)),
        profitLakhs: Number(chosenFinancial.profitLakhs.toFixed(2)),
        totalAssetsLakhs: chosenFinancial.totalAssetsLakhs,
        paidUpCapitalLakhs: latestCap,
        sourceFilingId: chosenFinancial.id,
        flags,
      });
    }
  }

  // Step 5: Build annual metrics with YoY calculations & detect swings
  const annualMetrics: AnnualMetric[] = [];
  for (let i = 0; i < annualDrafts.length; i += 1) {
    const cur = annualDrafts[i];
    const prev = i > 0 ? annualDrafts[i - 1] : null;
    const expensesLakhs = Number((cur.revenueLakhs - cur.profitLakhs).toFixed(2));
    const netMarginPct = cur.revenueLakhs > 0 ? Number(((cur.profitLakhs / cur.revenueLakhs) * 100).toFixed(2)) : null;

    let yoyRevenuePct: number | null = null;
    let yoyRevenueDeltaLakhs: number | null = null;
    let yoyProfitPct: number | null = null;
    let yoyProfitDeltaLakhs: number | null = null;
    let yoyExpensesDeltaLakhs: number | null = null;
    let yoyExpensesPct: number | null = null;

    const flags = [...cur.flags];
    let plainExplanation = `Base reporting year: recorded ${formatCurrency(cur.revenueLakhs)} in revenue and ${formatCurrency(cur.profitLakhs)} in net result (${formatCurrency(expensesLakhs)} implied total costs).`;

    if (prev && prev.year === cur.year - 1) {
      yoyRevenueDeltaLakhs = Number((cur.revenueLakhs - prev.revenueLakhs).toFixed(2));
      yoyRevenuePct =
        prev.revenueLakhs > 0 ? Number(((yoyRevenueDeltaLakhs / prev.revenueLakhs) * 100).toFixed(2)) : null;

      const prevExpenses = Number((prev.revenueLakhs - prev.profitLakhs).toFixed(2));
      yoyExpensesDeltaLakhs = Number((expensesLakhs - prevExpenses).toFixed(2));
      yoyExpensesPct =
        prevExpenses > 0 ? Number(((yoyExpensesDeltaLakhs / prevExpenses) * 100).toFixed(2)) : null;

      yoyProfitDeltaLakhs = Number((cur.profitLakhs - prev.profitLakhs).toFixed(2));
      yoyProfitPct =
        prev.profitLakhs !== 0 ? Number(((yoyProfitDeltaLakhs / Math.abs(prev.profitLakhs)) * 100).toFixed(2)) : null;

      if (yoyRevenuePct !== null && Math.abs(yoyRevenuePct) > REVENUE_SWING_THRESHOLD_PCT) {
        flags.push('Large Revenue Jump');
        const isSmallBase = prev.revenueLakhs < 30;
        issues.push({
          id: `REV-SWING-${cur.year}`,
          kind: 'Warning',
          category: 'unexpected_revenue_change',
          categoryLabel: 'Sudden Revenue Change',
          severity: isSmallBase ? 'Advisory' : 'Medium',
          year: cur.year,
          title: `Large revenue jump in ${cur.year} (${formatPct(yoyRevenuePct, { signed: true })})`,
          problem: `Revenue moved from ${formatCurrency(prev.revenueLakhs)} in ${prev.year} to ${formatCurrency(cur.revenueLakhs)} in ${cur.year} (+${formatCurrency(yoyRevenueDeltaLakhs)}), exceeding the ${REVENUE_SWING_THRESHOLD_PCT}% review threshold.${isSmallBase ? ' Low initial base amplifies the percentage change.' : ''}`,
          resolution: `Verified against ${cur.sourceFilingId} and preserved unchanged. Logged as a warning for analyst review.`,
          relatedFilingIds: [prev.sourceFilingId, cur.sourceFilingId],
          rawValue: `${prev.year}: ${formatCurrency(prev.revenueLakhs)}`,
          adoptedValue: `${cur.year}: ${formatCurrency(cur.revenueLakhs)} (${formatPct(yoyRevenuePct, { signed: true })})`,
        });
      }

      if (prev.profitLakhs < 0 && cur.profitLakhs >= 0) {
        flags.push('Turned Profitable');
        issues.push({
          id: `PL-FLIP-${cur.year}`,
          kind: 'Warning',
          category: 'profit_loss_fluctuation',
          categoryLabel: 'Profit / Loss Swing',
          severity: 'Advisory',
          year: cur.year,
          title: `Swung from net loss to profit in ${cur.year}`,
          problem: `Net result moved from ${formatCurrency(prev.profitLakhs)} in ${prev.year} to ${formatCurrency(cur.profitLakhs)} in ${cur.year} (${formatCurrency(yoyProfitDeltaLakhs, 'lakhs', { signed: true })}).`,
          resolution: `Retained verified AOC-4 value and cross-checked against revenue minus implied total costs.`,
          relatedFilingIds: [prev.sourceFilingId, cur.sourceFilingId],
          rawValue: `${prev.year}: ${formatCurrency(prev.profitLakhs)}`,
          adoptedValue: `${cur.year}: ${formatCurrency(cur.profitLakhs)}`,
        });
      } else if (prev.profitLakhs >= 0 && cur.profitLakhs < 0) {
        flags.push('Swung to Loss');
        issues.push({
          id: `PL-FLIP-${cur.year}`,
          kind: 'Warning',
          category: 'profit_loss_fluctuation',
          categoryLabel: 'Profit Decline',
          severity: 'High',
          year: cur.year,
          title: `Significant profit decline into net loss in ${cur.year}`,
          problem: `Revenue grew ${formatCurrency(yoyRevenueDeltaLakhs, 'lakhs', { signed: true })} (${formatPct(yoyRevenuePct, { signed: true })}), yet net profit dropped ${formatCurrency(Math.abs(yoyProfitDeltaLakhs))} from ${formatCurrency(prev.profitLakhs)} to ${formatCurrency(cur.profitLakhs)}. Implied total costs jumped ${formatCurrency(yoyExpensesDeltaLakhs)} (${formatPct(yoyExpensesPct, { signed: true })}).`,
          resolution: `Preserved audited AOC-4 loss (${formatCurrency(cur.profitLakhs)}) and flagged cost-to-revenue divergence for management review.`,
          relatedFilingIds: [prev.sourceFilingId, cur.sourceFilingId],
          rawValue: `${prev.year}: ${formatCurrency(prev.profitLakhs)}`,
          adoptedValue: `${cur.year}: ${formatCurrency(cur.profitLakhs)}`,
        });
      }

      if (yoyRevenueDeltaLakhs > 0 && yoyProfitDeltaLakhs < 0) {
        plainExplanation = `Revenue rose ${formatPct(yoyRevenuePct, { signed: true })} (+${formatCurrency(yoyRevenueDeltaLakhs)}), but net result fell by ${formatCurrency(Math.abs(yoyProfitDeltaLakhs))} because implied total costs rose by ${formatCurrency(yoyExpensesDeltaLakhs)} (${formatPct(yoyExpensesPct, { signed: true })}).`;
      } else if (yoyRevenueDeltaLakhs > 0 && prev.profitLakhs < 0 && cur.profitLakhs >= 0) {
        plainExplanation = `Revenue increased ${formatPct(yoyRevenuePct, { signed: true })} (+${formatCurrency(yoyRevenueDeltaLakhs)}) while implied costs grew ${formatPct(yoyExpensesPct, { signed: true })}, moving net results from loss to ${formatCurrency(cur.profitLakhs)} profit.`;
      } else if (yoyRevenueDeltaLakhs > 0 && yoyProfitDeltaLakhs > 0) {
        plainExplanation = `Revenue grew ${formatPct(yoyRevenuePct, { signed: true })} (+${formatCurrency(yoyRevenueDeltaLakhs)}) and net profit rose by ${formatCurrency(yoyProfitDeltaLakhs)} to ${formatCurrency(cur.profitLakhs)} (${formatPct(netMarginPct)} margin).`;
      } else if (yoyRevenueDeltaLakhs < 0 && yoyProfitDeltaLakhs < 0) {
        plainExplanation = `Revenue contracted ${formatPct(yoyRevenuePct)} (${formatCurrency(yoyRevenueDeltaLakhs)}) and net result declined by ${formatCurrency(Math.abs(yoyProfitDeltaLakhs))}.`;
      } else {
        plainExplanation = `Revenue changed by ${formatCurrency(yoyRevenueDeltaLakhs, 'lakhs', { signed: true })} and net result moved by ${formatCurrency(yoyProfitDeltaLakhs, 'lakhs', { signed: true })}.`;
      }
    }

    annualMetrics.push({
      year: cur.year,
      financialYear: cur.financialYear,
      revenueLakhs: cur.revenueLakhs,
      profitLakhs: cur.profitLakhs,
      expensesLakhs,
      netMarginPct,
      yoyRevenuePct,
      yoyRevenueDeltaLakhs,
      yoyProfitPct,
      yoyProfitDeltaLakhs,
      yoyExpensesDeltaLakhs,
      yoyExpensesPct,
      totalAssetsLakhs: cur.totalAssetsLakhs,
      paidUpCapitalLakhs: cur.paidUpCapitalLakhs,
      sourceFilingId: cur.sourceFilingId,
      plainExplanation,
      flags,
    });
  }

  // Step 6: Compute transparent, deterministic Data Quality Score
  const deductions: QualityDeduction[] = [];
  if (conflictCount > 0) {
    deductions.push({
      reason: 'Cross-filing inconsistent values',
      count: conflictCount,
      pointsPerItem: 15,
      totalDeduction: conflictCount * 15,
    });
  }
  if (missingFilingCount > 0) {
    deductions.push({
      reason: 'Missing annual filing (AOC-4 / MGT-7)',
      count: missingFilingCount,
      pointsPerItem: 12,
      totalDeduction: missingFilingCount * 12,
    });
  }
  if (duplicateCount > 0) {
    deductions.push({
      reason: 'Duplicate filing record ingested',
      count: duplicateCount,
      pointsPerItem: 10,
      totalDeduction: duplicateCount * 10,
    });
  }
  if (missingFieldCount > 0) {
    deductions.push({
      reason: 'Missing field in core AOC-4 statement',
      count: missingFieldCount,
      pointsPerItem: 4,
      totalDeduction: missingFieldCount * 4,
    });
  }

  const totalDeducted = deductions.reduce((sum, d) => sum + d.totalDeduction, 0);
  const score = Math.max(0, Math.min(100, 100 - totalDeducted));
  const scoreLabel = score >= 85 ? 'High Reliability' : score >= 60 ? 'Moderate — Review Needed' : 'Attention Required';

  // Step 7: Compute summary totals
  const cleanRevenueSumLakhs = Number(annualMetrics.reduce((s, m) => s + m.revenueLakhs, 0).toFixed(2));
  const cleanProfitSumLakhs = Number(annualMetrics.reduce((s, m) => s + m.profitLakhs, 0).toFixed(2));
  const cleanExpensesSumLakhs = Number((cleanRevenueSumLakhs - cleanProfitSumLakhs).toFixed(2));
  const cumulativeMarginPct =
    cleanRevenueSumLakhs > 0 ? Number(((cleanProfitSumLakhs / cleanRevenueSumLakhs) * 100).toFixed(2)) : null;

  const latestMetric = annualMetrics.length > 0 ? annualMetrics[annualMetrics.length - 1] : null;
  const highestRevenueYear = annualMetrics.length
    ? annualMetrics.reduce((best, cur) => (cur.revenueLakhs > best.revenueLakhs ? cur : best), annualMetrics[0])
    : null;
  const highestProfitYear = annualMetrics.length
    ? annualMetrics.reduce((best, cur) => (cur.profitLakhs > best.profitLakhs ? cur : best), annualMetrics[0])
    : null;
  const lowestProfitYear = annualMetrics.length
    ? annualMetrics.reduce((worst, cur) => (cur.profitLakhs < worst.profitLakhs ? cur : worst), annualMetrics[0])
    : null;
  const metricsWithMargin = annualMetrics.filter((m) => m.netMarginPct !== null);
  const highestMarginYear = metricsWithMargin.length
    ? metricsWithMargin.reduce((best, cur) => ((cur.netMarginPct ?? -Infinity) > (best.netMarginPct ?? -Infinity) ? cur : best), metricsWithMargin[0])
    : null;

  const confirmedErrorCount = issues.filter((i) => i.kind === 'Confirmed Error').length;
  const warningCount = issues.filter((i) => i.kind === 'Warning').length;

  // Step 7b: Compute Raw Uncleaned metrics (shows distortion from duplicate AOC-4 sum & conflicting MGT-7 overwrite)
  const rawAnnualMetrics: RawAnnualMetric[] = [];
  for (let i = 0; i < continuousYears.length; i += 1) {
    const year = continuousYears[i];
    const fyAll = processedFilings.filter((f) => f.year === year);
    const aoc4Rows = fyAll.filter((f) => f.formType === 'AOC-4' && f.revenueLakhs !== null);
    const mgt7Conflict = fyAll.find((f) => f.formType === 'MGT-7' && f.auditStatus === 'Value Conflict');
    const fyEnd = String((year + 1) % 100).padStart(2, '0');
    const financialYear = fyAll[0]?.financialYear ?? `FY ${year}–${fyEnd}`;

    let rawRev = 0;
    let rawProf = 0;
    let note: string | null = null;

    if (mgt7Conflict && mgt7Conflict.revenueLakhs !== null && mgt7Conflict.profitLakhs !== null) {
      // Naive pipeline lets the later-dated MGT-7 overwrite audited AOC-4
      rawRev = mgt7Conflict.revenueLakhs;
      rawProf = mgt7Conflict.profitLakhs;
      note = `Conflicting later-dated MGT-7 (${mgt7Conflict.id}) overwrote audited AOC-4 figures.`;
    } else if (aoc4Rows.length > 0) {
      // Naive pipeline sums ALL AOC-4 rows without deduplicating duplicates
      rawRev = Number(aoc4Rows.reduce((sum, r) => sum + (r.revenueLakhs ?? 0), 0).toFixed(2));
      rawProf = Number(aoc4Rows.reduce((sum, r) => sum + (r.profitLakhs ?? 0), 0).toFixed(2));
      if (aoc4Rows.length > 1) {
        note = `${aoc4Rows.length} AOC-4 filings summed together without deduplication (double-counted).`;
      }
    } else {
      continue;
    }

    const rawExp = Number((rawRev - rawProf).toFixed(2));
    const prevRaw = rawAnnualMetrics.length > 0 ? rawAnnualMetrics[rawAnnualMetrics.length - 1] : null;
    const rawYoY =
      prevRaw && prevRaw.year === year - 1 && prevRaw.revenueLakhs > 0
        ? Number((((rawRev - prevRaw.revenueLakhs) / prevRaw.revenueLakhs) * 100).toFixed(2))
        : null;

    rawAnnualMetrics.push({
      year,
      financialYear,
      revenueLakhs: rawRev,
      profitLakhs: rawProf,
      expensesLakhs: rawExp,
      netMarginPct: rawRev > 0 ? Number(((rawProf / rawRev) * 100).toFixed(2)) : null,
      yoyRevenuePct: rawYoY,
      distortionNote: note,
    });
  }

  const rawModeTotalRevenueLakhs = Number(
    rawAnnualMetrics.reduce((sum, m) => sum + m.revenueLakhs, 0).toFixed(2)
  );
  const rawModeTotalProfitLakhs = Number(
    rawAnnualMetrics.reduce((sum, m) => sum + m.profitLakhs, 0).toFixed(2)
  );

  // Step 7c: Build CA Compliance Matrix (Years × Key Forms)
  const MATRIX_FORMS: FilingFormType[] = ['AOC-4', 'MGT-7', 'ADT-1', 'SH-7', 'PAS-3', 'DIR-12'];
  const MANDATORY_ANNUAL = new Set<FilingFormType>(['AOC-4', 'MGT-7']);
  const complianceMatrix: ComplianceMatrixRow[] = continuousYears.map((year) => {
    const fyAll = processedFilings.filter((f) => f.year === year);
    const fyEnd = String((year + 1) % 100).padStart(2, '0');
    const financialYear = fyAll[0]?.financialYear ?? `FY ${year}–${fyEnd}`;

    const cells: ComplianceMatrixCell[] = MATRIX_FORMS.map((formType) => {
      const matching = fyAll.filter((f) => f.formType === formType);
      if (matching.length === 0) {
        return MANDATORY_ANNUAL.has(formType)
          ? {
              formType,
              status: 'Missing',
              detail: `Required annual ${formType} filing is absent for ${financialYear}.`,
              filingIds: [],
            }
          : {
              formType,
              status: 'Event-Based',
              detail: `No ${formType} event recorded in ${financialYear} (event-based filing).`,
              filingIds: [],
            };
      }

      const hasDuplicate = matching.some((m) => m.auditStatus === 'Duplicate Excluded');
      const hasConflict = matching.some((m) => m.auditStatus === 'Value Conflict');
      const hasIncomplete = matching.some((m) => m.auditStatus === 'Incomplete Fields');

      if (hasConflict) {
        return {
          formType,
          status: 'Mismatch',
          detail: `${formType} values conflict with audited AOC-4 for ${financialYear}.`,
          filingIds: matching.map((m) => m.id),
        };
      }
      if (hasDuplicate) {
        return {
          formType,
          status: 'Duplicate',
          detail: `${matching.length} identical ${formType} records ingested; duplicate excluded from totals.`,
          filingIds: matching.map((m) => m.id),
        };
      }
      if (hasIncomplete) {
        return {
          formType,
          status: 'Incomplete',
          detail: `${formType} filed for ${financialYear}, but one or more expected financial fields are blank.`,
          filingIds: matching.map((m) => m.id),
        };
      }
      return {
        formType,
        status: 'Verified',
        detail: `${matching.length} verified ${formType} filing${matching.length > 1 ? 's' : ''} recorded for ${financialYear}.`,
        filingIds: matching.map((m) => m.id),
      };
    });

    return { year, financialYear, cells };
  });

  // Step 8: Generate strictly evidence-backed business insights
  const insights: BusinessInsight[] = [];

  if (latestMetric && latestMetric.yoyRevenuePct !== null) {
    const prevYear = annualMetrics[annualMetrics.length - 2]?.year;
    insights.push({
      id: 'INS-LATEST-REV',
      topic: 'Recent Revenue Movement',
      headline: `Revenue ${latestMetric.yoyRevenueDeltaLakhs && latestMetric.yoyRevenueDeltaLakhs >= 0 ? 'increased' : 'decreased'} ${formatPct(latestMetric.yoyRevenuePct, { signed: true })} in ${latestMetric.year}`,
      summary: `Compared to ${prevYear ?? latestMetric.year - 1}, annual revenue moved by ${formatCurrency(latestMetric.yoyRevenueDeltaLakhs, 'lakhs', { signed: true })} to reach ${formatCurrency(latestMetric.revenueLakhs)}.`,
      evidence: `${latestMetric.financialYear}: Revenue ${formatCurrency(latestMetric.revenueLakhs)} (${latestMetric.sourceFilingId})`,
      tone: (latestMetric.yoyRevenueDeltaLakhs ?? 0) >= 0 ? 'positive' : 'caution',
    });
  }

  if (highestRevenueYear && highestProfitYear) {
    const marginNote =
      highestMarginYear && highestMarginYear.year !== highestProfitYear.year
        ? ` Net margin percentage peaked in ${highestMarginYear.year} at ${formatPct(highestMarginYear.netMarginPct)}.`
        : '';
    insights.push({
      id: 'INS-STRONGEST',
      topic: 'Peak Financial Year',
      headline: `${highestRevenueYear.year} recorded the highest annual revenue (${formatCurrency(highestRevenueYear.revenueLakhs)})`,
      summary: `In ${highestProfitYear.year}, the company also achieved its highest rupee net profit of ${formatCurrency(highestProfitYear.profitLakhs)} (${formatPct(highestProfitYear.netMarginPct)} margin).${marginNote}`,
      evidence: `${highestRevenueYear.financialYear}: Revenue ${formatCurrency(highestRevenueYear.revenueLakhs)} · Profit ${formatCurrency(highestRevenueYear.profitLakhs)}`,
      tone: 'positive',
    });
  }

  const declineYears = annualMetrics.filter((m) => m.yoyProfitDeltaLakhs !== null && m.yoyProfitDeltaLakhs < 0);
  if (declineYears.length > 0) {
    const steepestDrop = declineYears.reduce(
      (worst, cur) => ((cur.yoyProfitDeltaLakhs ?? 0) < (worst.yoyProfitDeltaLakhs ?? 0) ? cur : worst),
      declineYears[0]
    );
    insights.push({
      id: 'INS-DECLINE',
      topic: 'Profitability Decline',
      headline: `Profit declined significantly in ${steepestDrop.year}`,
      summary: `Net result fell by ${formatCurrency(Math.abs(steepestDrop.yoyProfitDeltaLakhs ?? 0))} to ${formatCurrency(steepestDrop.profitLakhs)}, even though revenue grew ${formatPct(steepestDrop.yoyRevenuePct, { signed: true })}. Implied total costs increased ${formatPct(steepestDrop.yoyExpensesPct, { signed: true })}.`,
      evidence: `${steepestDrop.financialYear}: Rev ${formatPct(steepestDrop.yoyRevenuePct, { signed: true })} · Costs ${formatPct(steepestDrop.yoyExpensesPct, { signed: true })} · P&L ${formatCurrency(steepestDrop.profitLakhs)}`,
      tone: 'caution',
    });
  }

  if (duplicateCount > 0) {
    insights.push({
      id: 'INS-DUPLICATE',
      topic: 'Data Integrity Check',
      headline: `${duplicateCount} duplicate filing record${duplicateCount > 1 ? 's' : ''} detected and excluded`,
      summary: `Raw AOC-4 revenue totalled ${formatCurrency(rawRevenueSumLakhs)} before deduplication. Excluding duplicate submissions reduced the verified total to ${formatCurrency(cleanRevenueSumLakhs)}.`,
      evidence: `Raw sum ${formatCurrency(rawRevenueSumLakhs)} − Duplicate ${formatCurrency(rawRevenueSumLakhs - cleanRevenueSumLakhs)} = ${formatCurrency(cleanRevenueSumLakhs)}`,
      tone: 'neutral',
    });
  }

  if (conflictCount > 0 || missingFilingCount > 0 || missingFieldCount > 0) {
    const items: string[] = [];
    if (conflictCount > 0) items.push(`${conflictCount} value mismatch`);
    if (missingFilingCount > 0) items.push(`${missingFilingCount} missing annual filing`);
    if (missingFieldCount > 0) items.push(`${missingFieldCount} missing financial field`);
    insights.push({
      id: 'INS-VERIFY',
      topic: 'Verification Required',
      headline: `Certain financial records require CA or legal verification`,
      summary: `Automated audit detected ${items.join(', ')}. Original documents remain preserved in the register so reviewers can verify discrepancies directly.`,
      evidence: `Confirmed errors: ${confirmedErrorCount} · Warnings: ${warningCount} · Quality Score: ${score}/100`,
      tone: 'caution',
    });
  }

  return {
    isEmpty: false,
    schemaError: null,
    processedFilings,
    annualMetrics,
    rawAnnualMetrics,
    complianceMatrix,
    issues,
    insights,
    qualityScore: {
      score,
      label: scoreLabel,
      deductions,
    },
    totals: {
      rawRevenueSumLakhs,
      rawModeTotalRevenueLakhs,
      rawModeTotalProfitLakhs,
      cleanRevenueSumLakhs,
      cleanProfitSumLakhs,
      cleanExpensesSumLakhs,
      cumulativeMarginPct,
      latestYoYRevenuePct: latestMetric?.yoyRevenuePct ?? null,
      rawRecordCount: rawFilings.length,
      uniqueRecordCount: uniqueFilings.length,
      duplicateCount,
      conflictCount,
      missingFilingCount,
      missingFieldCount,
      confirmedErrorCount,
      warningCount,
      yearsCovered: annualMetrics.map((m) => m.year),
      highestRevenueYear,
      highestProfitYear,
      highestMarginYear,
      lowestProfitYear,
      latestPaidUpCapitalLakhs: latestMetric?.paidUpCapitalLakhs ?? null,
    },
    generatedAt: nowIso,
  };
}

export function downloadJsonFile(data: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadCsvFile(csvContent: string, filename: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function buildFinancialSummaryCsv(report: ValidationReport): string {
  const header = [
    'Year',
    'Financial Year',
    'Source Filing ID',
    'Revenue (INR Lakhs)',
    'Implied Costs (INR Lakhs)',
    'Net Profit/Loss (INR Lakhs)',
    'Net Margin (%)',
    'YoY Revenue Growth (%)',
    'Total Assets (INR Lakhs)',
    'Paid-Up Capital (INR Lakhs)',
    'Flags',
  ];

  const escapeCsv = (val: string | number | null) => {
    if (val === null || val === undefined) return '';
    const s = String(val);
    return s.includes(',') || s.includes('"') ? `"${s.replace(/"/g, '""')}"` : s;
  };

  const rows = report.annualMetrics.map((m) => [
    m.year,
    m.financialYear,
    m.sourceFilingId,
    m.revenueLakhs,
    m.expensesLakhs,
    m.profitLakhs,
    m.netMarginPct ?? '',
    m.yoyRevenuePct ?? '',
    m.totalAssetsLakhs ?? '',
    m.paidUpCapitalLakhs ?? '',
    m.flags.join('; '),
  ]);

  return [header, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\n');
}
