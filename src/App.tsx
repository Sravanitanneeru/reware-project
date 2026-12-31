import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, Download, Home, Menu, Moon, RotateCcw, Sun, Upload } from 'lucide-react';
import {
  COMPANY_PROFILE,
  RAW_SAMPLE_FILINGS,
  generateExtendedFilings,
} from './data/rawFilings';
import {
  buildFinancialSummaryCsv,
  buildValidationReport,
  downloadCsvFile,
  downloadJsonFile,
  validateRawSchema,
} from './engine/validationEngine';
import type {
  CurrencyUnit,
  DisplayPreferences,
  FilingRecord,
  NavSectionId,
} from './types/filing';
import { Sidebar } from './components/Sidebar';
import { ReWearLogo } from './components/ReWearLogo';
import { OverviewView } from './components/views/OverviewView';
import { CompanyProfileView } from './components/views/CompanyProfileView';
import { StoryTimelineView } from './components/views/StoryTimelineView';
import { FinancialAnalysisView } from './components/views/FinancialAnalysisView';
import { SustainabilityView } from './components/views/SustainabilityView';
import { RiskAlertsView } from './components/views/RiskAlertsView';
import { FilingRecordsView } from './components/views/FilingRecordsView';
import { BusinessInsightsView } from './components/views/BusinessInsightsView';
import { DownloadsView } from './components/views/DownloadsView';
import { SettingsView } from './components/views/SettingsView';

const SECTION_TITLES: Record<NavSectionId, string> = {
  overview: 'Overview',
  profile: 'Company Profile',
  story: 'Our Story',
  financials: 'Financial Analysis',
  sustainability: 'Sustainability Impact',
  risks: 'Risk & Alerts',
  filings: 'Filing Records',
  insights: 'Business Insights',
  downloads: 'Downloads',
  settings: 'Settings',
};

const SECTION_ORDER: NavSectionId[] = [
  'overview',
  'profile',
  'story',
  'financials',
  'sustainability',
  'risks',
  'filings',
  'insights',
  'downloads',
  'settings',
];

const DEFAULT_PREFS: DisplayPreferences = {
  unit: 'lakhs',
  decimals: 1,
  compactTables: false,
  showIllustrativeBadges: true,
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSectionId>('overview');
  const [navHistory, setNavHistory] = useState<NavSectionId[]>([]);
  const [rawFilings, setRawFilings] = useState<FilingRecord[]>(RAW_SAMPLE_FILINGS);
  const [datasetMode, setDatasetMode] = useState<'sample' | 'extended' | 'custom'>('sample');
  const [darkMode, setDarkMode] = useState<boolean>(() => readStorage('rewear_dark_mode', false));
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() =>
    readStorage('rewear_sidebar_collapsed', false)
  );
  const [prefs, setPrefs] = useState<DisplayPreferences>(() =>
    readStorage('rewear_display_prefs', DEFAULT_PREFS)
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const emptyUploadRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      window.localStorage.setItem('rewear_dark_mode', JSON.stringify(darkMode));
    } catch {
      // Ignore storage quota errors
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem('rewear_sidebar_collapsed', JSON.stringify(sidebarCollapsed));
    } catch {
      // Ignore storage quota errors
    }
  }, [sidebarCollapsed]);

  useEffect(() => {
    try {
      window.localStorage.setItem('rewear_display_prefs', JSON.stringify(prefs));
    } catch {
      // Ignore storage quota errors
    }
  }, [prefs]);

  const report = useMemo(() => buildValidationReport(rawFilings), [rawFilings]);

  const navigateTo = (section: NavSectionId) => {
    if (section === activeSection) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setNavHistory((prev) => [...prev.slice(-19), activeSection]);
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    if (navHistory.length > 0) {
      const previous = navHistory[navHistory.length - 1];
      setNavHistory((prev) => prev.slice(0, -1));
      setActiveSection(previous);
    } else {
      setActiveSection('overview');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const backTarget: NavSectionId = navHistory[navHistory.length - 1] ?? 'overview';
  const canGoBack = navHistory.length > 0 || activeSection !== 'overview';
  const currentIdx = SECTION_ORDER.indexOf(activeSection);
  const nextSection = currentIdx >= 0 && currentIdx < SECTION_ORDER.length - 1 ? SECTION_ORDER[currentIdx + 1] : null;

  const runWithBriefLoading = (task: () => void) => {
    setIsLoading(true);
    setLoadError(null);
    window.setTimeout(() => {
      task();
      setIsLoading(false);
    }, 260);
  };

  const handleDownloadOriginal = () => {
    downloadJsonFile(
      datasetMode === 'sample' ? RAW_SAMPLE_FILINGS : rawFilings,
      'rewear-original-filings.json'
    );
  };

  const handleDownloadProcessed = () => {
    downloadJsonFile(
      {
        notice: COMPANY_PROFILE.dataDisclaimer,
        company: COMPANY_PROFILE.name,
        simulatedCin: COMPANY_PROFILE.simulatedCin,
        qualityScore: report.qualityScore,
        validationSummary: report.totals,
        annualMetrics: report.annualMetrics,
        detectedIssues: report.issues,
        verifiedInsights: report.insights,
        processedFilings: report.processedFilings,
        generatedAt: report.generatedAt,
      },
      'rewear-processed-intelligence.json'
    );
  };

  const handleDownloadSummaryJson = () => {
    downloadJsonFile(
      {
        notice: COMPANY_PROFILE.dataDisclaimer,
        company: COMPANY_PROFILE.name,
        currencyUnit: prefs.unit,
        totals: report.totals,
        annualMetrics: report.annualMetrics,
        generatedAt: report.generatedAt,
      },
      'rewear-financial-summary.json'
    );
  };

  const handleDownloadSummaryCsv = () => {
    downloadCsvFile(buildFinancialSummaryCsv(report), 'rewear-financial-summary.csv');
  };

  const handleImportJson = (text: string) => {
    setIsLoading(true);
    setLoadError(null);
    window.setTimeout(() => {
      try {
        const parsed = JSON.parse(text);
        const maybeArray =
          Array.isArray(parsed)
            ? parsed
            : parsed && typeof parsed === 'object' && Array.isArray((parsed as { records?: unknown }).records)
              ? (parsed as { records: unknown[] }).records
              : parsed;

        const result = validateRawSchema(maybeArray);
        if (!result.valid) {
          setLoadError(result.error ?? 'Uploaded JSON does not match the filing record schema.');
        } else {
          setRawFilings(result.records);
          setDatasetMode('custom');
        }
      } catch {
        setLoadError('Invalid JSON syntax. Please check the file formatting and upload again.');
      } finally {
        setIsLoading(false);
      }
    }, 240);
  };

  const handleResetAllPrefs = () => {
    setDarkMode(false);
    setSidebarCollapsed(false);
    setPrefs(DEFAULT_PREFS);
  };

  const handleUnitChange = (unit: CurrencyUnit) => {
    setPrefs((prev) => ({ ...prev, unit }));
  };

  const canRenderEmptyFallback =
    report.isEmpty &&
    ['overview', 'financials', 'risks', 'filings', 'insights', 'downloads'].includes(activeSection);

  return (
    <div className="min-h-screen bg-[#F8F6EF] dark:bg-[#111613] text-[#252A26] dark:text-[#E7ECE8] transition-colors duration-200">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={navigateTo}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        alertCount={report.issues.length}
      />

      {/* Main Layout Shell offset by fixed sidebar on desktop */}
      <div
        className={`flex flex-col min-h-screen transition-[padding-left] duration-200 ease-out ${
          sidebarCollapsed ? 'lg:pl-[76px]' : 'lg:pl-64'
        }`}
      >
        {/* Clean Contextual Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-[#F8F6EF]/95 dark:bg-[#111613]/95 backdrop-blur-sm border-b border-[#DCE4DC] dark:border-[#26312A] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg text-[#252A26] dark:text-[#E7ECE8] hover:bg-[#E7F0E7] dark:hover:bg-[#222D26] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            {canGoBack && (
              <button
                type="button"
                onClick={handleBack}
                aria-label={`Back to ${SECTION_TITLES[backTarget]}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#FFFFFF] dark:bg-[#19211C] border border-[#C6D8C7] dark:border-[#34463B] text-[#174D35] dark:text-[#E7F0E7] hover:bg-[#E7F0E7] dark:hover:bg-[#222D26] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-2xs"
              >
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="sm:hidden">Back</span>
                <span className="hidden sm:inline">Back to {SECTION_TITLES[backTarget]}</span>
              </button>
            )}
            <div className="flex items-center gap-2 text-sm min-w-0 truncate">
              <button
                type="button"
                onClick={() => navigateTo('overview')}
                className="text-[#647067] dark:text-[#8E9C92] hover:text-[#174D35] dark:hover:text-[#F2F7F3] hidden sm:inline whitespace-nowrap cursor-pointer"
              >
                ReWear
              </button>
              <span className="text-[#B8C4BA] dark:text-[#425248] hidden sm:inline" aria-hidden="true">/</span>
              <span className="font-semibold text-[#174D35] dark:text-[#F2F7F3] truncate">
                {SECTION_TITLES[activeSection]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-lg text-[#465149] dark:text-[#C5CFC7] hover:bg-[#E7F0E7] dark:hover:bg-[#222D26] transition-colors cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={handleDownloadOriginal}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#174D35] dark:bg-[#3B8B5A] text-[#FFFFFF] rounded-lg hover:bg-[#103827] dark:hover:bg-[#2E7449] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Export JSON
            </button>
          </div>
        </header>

        {/* Unobtrusive Simulated Data Notice Bar */}
        <div className="bg-[#E7F0E7] dark:bg-[#18221C] border-b border-[#D2E2D3] dark:border-[#243129] px-4 sm:px-6 lg:px-8 py-2">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-[11.5px] text-[#39423B] dark:text-[#B9C5BC]">
            <p>
              <strong className="font-semibold text-[#174D35] dark:text-[#6EC28E]">Simulated Sample Data:</strong>{' '}
              Fictional Indian company records for demonstration — not genuine MCA filings.
            </p>
            <span className="font-mono tabular-nums whitespace-nowrap">
              {datasetMode === 'sample'
                ? 'filings.json (15 rows)'
                : datasetMode === 'extended'
                  ? 'Extended set (120 rows)'
                  : `Custom JSON (${rawFilings.length} rows)`}
            </span>
          </div>
        </div>

        {/* Main Viewport Content */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-8">
          {loadError && (
            <div
              role="alert"
              className="mb-6 bg-[#FDF4F3] dark:bg-[#2B1B1B] border border-[#EBCBC7] dark:border-[#4D2E2E] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 text-[#991B1B] dark:text-[#F87171] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-[#991B1B] dark:text-[#FCA5A5]">Data validation error</p>
                  <p className="text-xs text-[#39423B] dark:text-[#E7ECE8] mt-0.5">{loadError}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    runWithBriefLoading(() => {
                      setRawFilings(RAW_SAMPLE_FILINGS);
                      setDatasetMode('sample');
                    })
                  }
                  className="px-3 py-1.5 text-xs font-medium bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#2C3830] rounded-lg cursor-pointer"
                >
                  Restore filings.json
                </button>
                <button
                  type="button"
                  onClick={() => setLoadError(null)}
                  className="px-2.5 py-1.5 text-xs font-medium text-[#525D55] dark:text-[#A4B2A8] cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {isLoading ? (
            <div className="space-y-6" aria-live="polite" aria-busy="true">
              <div className="h-64 rounded-2xl bg-[#E7F0E7] dark:bg-[#1D2822] animate-pulse" />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[0, 1, 2, 3].map((k) => (
                  <div key={k} className="h-28 rounded-2xl bg-[#E7F0E7] dark:bg-[#1D2822] animate-pulse" />
                ))}
              </div>
            </div>
          ) : canRenderEmptyFallback ? (
            <section className="py-16">
              <div className="max-w-lg mx-auto bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-8 text-center">
                <div className="flex justify-center mb-4">
                  <ReWearLogo variant="full" className="h-24 w-auto" />
                </div>
                <h1 className="font-display text-2xl font-medium text-[#252A26] dark:text-[#F2F7F3]">
                  No filing records loaded
                </h1>
                <p className="text-sm text-[#525D55] dark:text-[#A4B2A8] mt-2 leading-relaxed">
                  Load ReWear’s sample <span className="font-mono">filings.json</span> dataset or upload your own JSON array to populate charts, risk checks, and insights.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      runWithBriefLoading(() => {
                        setRawFilings(RAW_SAMPLE_FILINGS);
                        setDatasetMode('sample');
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium bg-[#174D35] dark:bg-[#3B8B5A] text-[#FFFFFF] rounded-xl cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    Load filings.json
                  </button>
                  <button
                    type="button"
                    onClick={() => emptyUploadRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium bg-[#E7F0E7] dark:bg-[#24322A] text-[#174D35] dark:text-[#E7F0E7] rounded-xl cursor-pointer"
                  >
                    <Upload className="w-4 h-4" aria-hidden="true" />
                    Upload JSON
                  </button>
                  <input
                    ref={emptyUploadRef}
                    type="file"
                    accept=".json,application/json"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === 'string') handleImportJson(reader.result);
                      };
                      reader.readAsText(file);
                      e.target.value = '';
                    }}
                  />
                </div>
              </div>
            </section>
          ) : (
            <>
              {activeSection === 'overview' && (
                <OverviewView report={report} prefs={prefs} darkMode={darkMode} onNavigate={navigateTo} />
              )}
              {activeSection === 'profile' && (
                <CompanyProfileView report={report} prefs={prefs} />
              )}
              {activeSection === 'story' && (
                <StoryTimelineView report={report} prefs={prefs} />
              )}
              {activeSection === 'financials' && (
                <FinancialAnalysisView
                  report={report}
                  prefs={prefs}
                  onUnitChange={handleUnitChange}
                  darkMode={darkMode}
                />
              )}
              {activeSection === 'sustainability' && (
                <SustainabilityView prefs={prefs} darkMode={darkMode} />
              )}
              {activeSection === 'risks' && (
                <RiskAlertsView report={report} prefs={prefs} darkMode={darkMode} />
              )}
              {activeSection === 'filings' && (
                <FilingRecordsView
                  report={report}
                  prefs={prefs}
                  datasetMode={datasetMode}
                  onResetSample={() =>
                    runWithBriefLoading(() => {
                      setRawFilings(RAW_SAMPLE_FILINGS);
                      setDatasetMode('sample');
                    })
                  }
                  onLoadExtended={() =>
                    runWithBriefLoading(() => {
                      setRawFilings(generateExtendedFilings());
                      setDatasetMode('extended');
                    })
                  }
                  onClearData={() =>
                    runWithBriefLoading(() => {
                      setRawFilings([]);
                      setDatasetMode('custom');
                    })
                  }
                  onImportJson={handleImportJson}
                  onRerunAudit={() =>
                    runWithBriefLoading(() => setRawFilings((prev) => [...prev]))
                  }
                />
              )}
              {activeSection === 'insights' && <BusinessInsightsView report={report} />}
              {activeSection === 'downloads' && (
                <DownloadsView
                  report={report}
                  rawRecordCount={rawFilings.length}
                  onDownloadOriginal={handleDownloadOriginal}
                  onDownloadProcessed={handleDownloadProcessed}
                  onDownloadSummaryJson={handleDownloadSummaryJson}
                  onDownloadSummaryCsv={handleDownloadSummaryCsv}
                />
              )}
              {activeSection === 'settings' && (
                <SettingsView
                  darkMode={darkMode}
                  onToggleDarkMode={setDarkMode}
                  sidebarCollapsed={sidebarCollapsed}
                  onToggleSidebar={setSidebarCollapsed}
                  prefs={prefs}
                  onUpdatePrefs={(next) => setPrefs((prev) => ({ ...prev, ...next }))}
                  onResetAll={handleResetAllPrefs}
                />
              )}
              {/* Quick Back / Home / Next Page Navigation Bar */}
              <nav
                aria-label="Page navigation"
                className="mt-10 pt-5 border-t border-[#DCE4DC] dark:border-[#26312A] flex flex-wrap items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2">
                  {canGoBack && (
                    <button
                      type="button"
                      onClick={handleBack}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#2C3830] text-[#174D35] dark:text-[#E7F0E7] hover:bg-[#E7F0E7] dark:hover:bg-[#222D26] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      Back to {SECTION_TITLES[backTarget]}
                    </button>
                  )}
                  {activeSection !== 'overview' && backTarget !== 'overview' && (
                    <button
                      type="button"
                      onClick={() => navigateTo('overview')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#525D55] dark:text-[#A4B2A8] hover:text-[#174D35] dark:hover:text-[#F2F7F3] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Home className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      Overview
                    </button>
                  )}
                </div>

                {nextSection && (
                  <button
                    type="button"
                    onClick={() => navigateTo(nextSection)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#174D35] dark:bg-[#3B8B5A] text-[#FFFFFF] hover:bg-[#103827] dark:hover:bg-[#2E7449] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ml-auto"
                  >
                    Next: {SECTION_TITLES[nextSection]}
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </button>
                )}
              </nav>
            </>
          )}
        </main>

        <footer className="border-t border-[#DCE4DC] dark:border-[#26312A] bg-[#FFFFFF]/60 dark:bg-[#141A16] px-4 sm:px-6 lg:px-8 py-4">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-[#647067] dark:text-[#8E9C92]">
            <p>
              ReWear Sustainable Fashion Private Limited · “{COMPANY_PROFILE.tagline}” · Simulated intelligence dashboard.
            </p>
            <button
              type="button"
              onClick={() => navigateTo('downloads')}
              className="text-[#174D35] dark:text-[#6EC28E] font-medium hover:underline cursor-pointer self-start sm:self-auto"
            >
              Download Centre
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
