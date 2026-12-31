export type CurrencyUnit = 'lakhs' | 'crores';

export type NavSectionId =
  | 'overview'
  | 'profile'
  | 'story'
  | 'financials'
  | 'sustainability'
  | 'risks'
  | 'filings'
  | 'insights'
  | 'downloads'
  | 'settings';

export type FilingFormType =
  | 'AOC-4'
  | 'MGT-7'
  | 'INC-20A'
  | 'ADT-1'
  | 'SH-7'
  | 'PAS-3'
  | 'DIR-12'
  | 'MSME-1'
  | 'DPT-3'
  | 'CHG-1';

export type DataQualityStatus =
  | 'Verified'
  | 'Duplicate Excluded'
  | 'Value Conflict'
  | 'Incomplete Fields'
  | 'Supporting';

export interface CompanyProfile {
  name: string;
  shortName: string;
  tagline: string;
  industry: string;
  sector: string;
  companyType: string;
  incorporationYear: number;
  incorporationDate: string;
  simulatedCin: string;
  registeredCity: string;
  businessStatus: 'Active (Simulated)' | 'Inactive (Simulated)';
  description: string;
  mission: string;
  productLines: string[];
  dataDisclaimer: string;
}

export interface FilingRecord {
  id: string;
  year: number;
  financialYear: string;
  formType: FilingFormType;
  documentTitle: string;
  filingDate: string;
  filingStatus: string;
  source: 'Simulated Registry Extract' | 'Simulated Annual Return' | 'Simulated Annexure';
  revenueLakhs: number | null;
  profitLakhs: number | null;
  totalAssetsLakhs: number | null;
  paidUpCapitalLakhs: number | null;
  notes: string;
  isSimulated: true;
}

export interface ProcessedFilingRecord extends FilingRecord {
  auditStatus: DataQualityStatus;
  auditNote: string;
  duplicateOfId?: string;
}

export interface AnnualMetric {
  year: number;
  financialYear: string;
  revenueLakhs: number;
  profitLakhs: number;
  expensesLakhs: number;
  netMarginPct: number | null;
  yoyRevenuePct: number | null;
  yoyRevenueDeltaLakhs: number | null;
  yoyProfitPct: number | null;
  yoyProfitDeltaLakhs: number | null;
  yoyExpensesDeltaLakhs: number | null;
  yoyExpensesPct: number | null;
  totalAssetsLakhs: number | null;
  paidUpCapitalLakhs: number | null;
  sourceFilingId: string;
  plainExplanation: string;
  flags: string[];
}

export type IssueCategory =
  | 'missing_filing'
  | 'missing_field'
  | 'duplicate_record'
  | 'inconsistent_value'
  | 'unexpected_revenue_change'
  | 'profit_loss_fluctuation';

export type IssueSeverity = 'High' | 'Medium' | 'Advisory';
export type IssueKind = 'Confirmed Error' | 'Warning';

export interface DataIssue {
  id: string;
  kind: IssueKind;
  category: IssueCategory;
  categoryLabel: string;
  severity: IssueSeverity;
  year: number;
  title: string;
  problem: string;
  resolution: string;
  relatedFilingIds: string[];
  rawValue?: string;
  adoptedValue?: string;
}

export interface QualityDeduction {
  reason: string;
  count: number;
  pointsPerItem: number;
  totalDeduction: number;
}

export interface BusinessInsight {
  id: string;
  topic: string;
  headline: string;
  summary: string;
  evidence: string;
  tone: 'positive' | 'caution' | 'neutral';
}

export interface TimelineMilestone {
  year: number;
  title: string;
  chapter: string;
  narrative: string;
  illustrativeEvent: string;
  eventNote: string;
}

export interface SustainabilityYearMetric {
  year: number;
  clothesCollectedKg: number;
  clothesRecycledKg: number;
  productsCreated: number;
  wasteAvoidedTonnes: number;
}

export interface DisplayPreferences {
  unit: CurrencyUnit;
  decimals: 1 | 2;
  compactTables: boolean;
  showIllustrativeBadges: boolean;
}

export interface RawAnnualMetric {
  year: number;
  financialYear: string;
  revenueLakhs: number;
  profitLakhs: number;
  expensesLakhs: number;
  netMarginPct: number | null;
  yoyRevenuePct: number | null;
  distortionNote: string | null;
}

export type ComplianceCellStatus =
  | 'Verified'
  | 'Missing'
  | 'Duplicate'
  | 'Mismatch'
  | 'Incomplete'
  | 'Event-Based';

export interface ComplianceMatrixCell {
  formType: FilingFormType;
  status: ComplianceCellStatus;
  detail: string;
  filingIds: string[];
}

export interface ComplianceMatrixRow {
  year: number;
  financialYear: string;
  cells: ComplianceMatrixCell[];
}

export interface ValidationReport {
  isEmpty: boolean;
  schemaError: string | null;
  processedFilings: ProcessedFilingRecord[];
  annualMetrics: AnnualMetric[];
  rawAnnualMetrics: RawAnnualMetric[];
  complianceMatrix: ComplianceMatrixRow[];
  issues: DataIssue[];
  insights: BusinessInsight[];
  qualityScore: {
    score: number;
    label: string;
    deductions: QualityDeduction[];
  };
  totals: {
    rawRevenueSumLakhs: number;
    rawModeTotalRevenueLakhs: number;
    rawModeTotalProfitLakhs: number;
    cleanRevenueSumLakhs: number;
    cleanProfitSumLakhs: number;
    cleanExpensesSumLakhs: number;
    cumulativeMarginPct: number | null;
    latestYoYRevenuePct: number | null;
    rawRecordCount: number;
    uniqueRecordCount: number;
    duplicateCount: number;
    conflictCount: number;
    missingFilingCount: number;
    missingFieldCount: number;
    confirmedErrorCount: number;
    warningCount: number;
    yearsCovered: number[];
    highestRevenueYear: AnnualMetric | null;
    highestProfitYear: AnnualMetric | null;
    highestMarginYear: AnnualMetric | null;
    lowestProfitYear: AnnualMetric | null;
    latestPaidUpCapitalLakhs: number | null;
  };
  generatedAt: string;
}
