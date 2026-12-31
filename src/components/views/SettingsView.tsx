import { Moon, PanelLeftClose, PanelLeftOpen, RotateCcw, Sun } from 'lucide-react';
import type { DisplayPreferences } from '../../types/filing';

interface SettingsViewProps {
  darkMode: boolean;
  onToggleDarkMode: (dark: boolean) => void;
  sidebarCollapsed: boolean;
  onToggleSidebar: (collapsed: boolean) => void;
  prefs: DisplayPreferences;
  onUpdatePrefs: (next: Partial<DisplayPreferences>) => void;
  onResetAll: () => void;
}

export function SettingsView({
  darkMode,
  onToggleDarkMode,
  sidebarCollapsed,
  onToggleSidebar,
  prefs,
  onUpdatePrefs,
  onResetAll,
}: SettingsViewProps) {
  return (
    <div className="space-y-6 max-w-3xl">
      <header>
        <p className="text-xs font-semibold text-[#3B8B5A] dark:text-[#6EC28E]">Workspace Preferences</p>
        <h1 className="font-display text-3xl font-medium text-[#174D35] dark:text-[#F2F7F3] mt-1 tracking-tight">
          Settings
        </h1>
        <p className="text-sm text-[#525D55] dark:text-[#A4B2A8] mt-1">
          Changes apply immediately and are saved locally in your browser.
        </p>
      </header>

      <div className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl divide-y divide-[#E7F0E7] dark:divide-[#26312A]">
        {/* Theme Mode */}
        <div className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-[#252A26] dark:text-[#F2F7F3]">Appearance Theme</h2>
            <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-1">
              Switch between light cream and dark forest-charcoal mode across all views and charts.
            </p>
          </div>
          <div className="inline-flex items-center p-1 bg-[#E7F0E7] dark:bg-[#232F28] rounded-xl shrink-0">
            <button
              type="button"
              onClick={() => onToggleDarkMode(false)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                !darkMode ? 'bg-[#FFFFFF] text-[#174D35] shadow-xs' : 'text-[#A4B2A8]'
              }`}
            >
              <Sun className="w-3.5 h-3.5" aria-hidden="true" />
              Light
            </button>
            <button
              type="button"
              onClick={() => onToggleDarkMode(true)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                darkMode ? 'bg-[#174D35] text-[#FFFFFF] shadow-xs' : 'text-[#465149]'
              }`}
            >
              <Moon className="w-3.5 h-3.5" aria-hidden="true" />
              Dark
            </button>
          </div>
        </div>

        {/* Sidebar Collapse */}
        <div className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-[#252A26] dark:text-[#F2F7F3]">Sidebar Layout (Desktop)</h2>
            <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-1">
              Collapse the left sidebar to icons to maximize horizontal space for financial charts and tables.
            </p>
          </div>
          <div className="inline-flex items-center p-1 bg-[#E7F0E7] dark:bg-[#232F28] rounded-xl shrink-0">
            <button
              type="button"
              onClick={() => onToggleSidebar(false)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                !sidebarCollapsed ? 'bg-[#FFFFFF] dark:bg-[#3B8B5A] text-[#174D35] dark:text-[#FFFFFF] shadow-xs' : 'text-[#525D55] dark:text-[#A4B2A8]'
              }`}
            >
              <PanelLeftOpen className="w-3.5 h-3.5" aria-hidden="true" />
              Expanded
            </button>
            <button
              type="button"
              onClick={() => onToggleSidebar(true)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                sidebarCollapsed ? 'bg-[#174D35] dark:bg-[#3B8B5A] text-[#FFFFFF] shadow-xs' : 'text-[#525D55] dark:text-[#A4B2A8]'
              }`}
            >
              <PanelLeftClose className="w-3.5 h-3.5" aria-hidden="true" />
              Collapsed
            </button>
          </div>
        </div>

        {/* Currency Unit */}
        <div className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-[#252A26] dark:text-[#F2F7F3]">Currency Display Unit</h2>
            <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-1">
              Choose whether financial figures display in Indian Lakhs (₹ L) or Crores (₹ Cr).
            </p>
          </div>
          <div className="inline-flex items-center p-1 bg-[#E7F0E7] dark:bg-[#232F28] rounded-xl shrink-0">
            <button
              type="button"
              onClick={() => onUpdatePrefs({ unit: 'lakhs' })}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg cursor-pointer ${
                prefs.unit === 'lakhs' ? 'bg-[#174D35] dark:bg-[#3B8B5A] text-[#FFFFFF]' : 'text-[#525D55] dark:text-[#A4B2A8]'
              }`}
            >
              ₹ Lakhs
            </button>
            <button
              type="button"
              onClick={() => onUpdatePrefs({ unit: 'crores' })}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg cursor-pointer ${
                prefs.unit === 'crores' ? 'bg-[#174D35] dark:bg-[#3B8B5A] text-[#FFFFFF]' : 'text-[#525D55] dark:text-[#A4B2A8]'
              }`}
            >
              ₹ Crore
            </button>
          </div>
        </div>

        {/* Decimal Precision */}
        <div className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-[#252A26] dark:text-[#F2F7F3]">Decimal Precision (₹ Lakhs)</h2>
            <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-1">
              Set rounding precision for currency readouts across summary cards and tables.
            </p>
          </div>
          <div className="inline-flex items-center p-1 bg-[#E7F0E7] dark:bg-[#232F28] rounded-xl shrink-0">
            <button
              type="button"
              onClick={() => onUpdatePrefs({ decimals: 1 })}
              className={`px-3.5 py-2 text-xs font-mono font-medium rounded-lg cursor-pointer ${
                prefs.decimals === 1 ? 'bg-[#174D35] dark:bg-[#3B8B5A] text-[#FFFFFF]' : 'text-[#525D55] dark:text-[#A4B2A8]'
              }`}
            >
              0.0
            </button>
            <button
              type="button"
              onClick={() => onUpdatePrefs({ decimals: 2 })}
              className={`px-3.5 py-2 text-xs font-mono font-medium rounded-lg cursor-pointer ${
                prefs.decimals === 2 ? 'bg-[#174D35] dark:bg-[#3B8B5A] text-[#FFFFFF]' : 'text-[#525D55] dark:text-[#A4B2A8]'
              }`}
            >
              0.00
            </button>
          </div>
        </div>

        {/* Table Density */}
        <div className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-[#252A26] dark:text-[#F2F7F3]">Compact Table Density</h2>
            <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-1">
              Tighter vertical row padding for large filing registers and financial summaries.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={prefs.compactTables}
            onClick={() => onUpdatePrefs({ compactTables: !prefs.compactTables })}
            className={`px-4 py-2 text-xs font-medium rounded-xl border transition-colors cursor-pointer shrink-0 ${
              prefs.compactTables
                ? 'bg-[#174D35] dark:bg-[#3B8B5A] border-[#174D35] text-[#FFFFFF]'
                : 'bg-[#F8F6EF] dark:bg-[#141A16] border-[#DCE4DC] dark:border-[#2C3830] text-[#39423B] dark:text-[#C5CFC7]'
            }`}
          >
            {prefs.compactTables ? 'Compact: On' : 'Compact: Off'}
          </button>
        </div>

        {/* Illustrative Labels Toggle */}
        <div className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-[#252A26] dark:text-[#F2F7F3]">Illustrative Data Labels</h2>
            <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-1">
              Highlight narrative milestones and sustainability estimates as illustrative sample figures.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={prefs.showIllustrativeBadges}
            onClick={() => onUpdatePrefs({ showIllustrativeBadges: !prefs.showIllustrativeBadges })}
            className={`px-4 py-2 text-xs font-medium rounded-xl border transition-colors cursor-pointer shrink-0 ${
              prefs.showIllustrativeBadges
                ? 'bg-[#174D35] dark:bg-[#3B8B5A] border-[#174D35] text-[#FFFFFF]'
                : 'bg-[#F8F6EF] dark:bg-[#141A16] border-[#DCE4DC] dark:border-[#2C3830] text-[#39423B] dark:text-[#C5CFC7]'
            }`}
          >
            {prefs.showIllustrativeBadges ? 'Visible: On' : 'Visible: Off'}
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={onResetAll}
        className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-xl text-[#465149] dark:text-[#B9C5BC] hover:bg-[#E7F0E7] dark:hover:bg-[#222D26] cursor-pointer"
      >
        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
        Reset All Preferences to Default
      </button>
    </div>
  );
}
