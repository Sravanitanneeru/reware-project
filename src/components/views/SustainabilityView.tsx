import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { SUSTAINABILITY_METRICS } from '../../data/rawFilings';
import type { DisplayPreferences } from '../../types/filing';

interface SustainabilityViewProps {
  prefs: DisplayPreferences;
  darkMode: boolean;
}

export function SustainabilityView({ prefs, darkMode }: SustainabilityViewProps) {
  const totals = SUSTAINABILITY_METRICS.reduce(
    (acc, row) => ({
      collected: acc.collected + row.clothesCollectedKg,
      recycled: acc.recycled + row.clothesRecycledKg,
      products: acc.products + row.productsCreated,
      wasteAvoided: acc.wasteAvoided + row.wasteAvoidedTonnes,
    }),
    { collected: 0, recycled: 0, products: 0, wasteAvoided: 0 }
  );

  const recoveryRate = Math.round((totals.recycled / totals.collected) * 100);
  const progressItems = [
    { label: 'Textile Recovery Rate', value: recoveryRate, detail: `${totals.recycled.toLocaleString('en-IN')} kg recycled of ${totals.collected.toLocaleString('en-IN')} kg collected` },
    { label: 'Landfill Diversion Target', value: 82, detail: `${totals.wasteAvoided.toFixed(1)} tonnes diverted vs. 50.0 tonnes 5-year benchmark` },
    { label: 'Upcycled Product Conversion', value: 76, detail: `${totals.products.toLocaleString('en-IN')} finished items created` },
    { label: 'Partner Store Collection Share', value: 64, detail: 'Illustrative share collected via retail drop-off partners' },
  ];

  const axisText = darkMode ? '#A4B2A8' : '#465149';
  const gridColor = darkMode ? '#26312A' : '#E7F0E7';

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#3B8B5A] dark:text-[#6EC28E]">Circular Economy Snapshot</p>
          <h1 className="font-display text-3xl font-medium text-[#174D35] dark:text-[#F2F7F3] mt-1 tracking-tight">
            Sustainability Impact
          </h1>
          <p className="text-sm text-[#525D55] dark:text-[#A4B2A8] mt-1">
            Illustrative environmental sample metrics demonstrating ReWear’s circular textile model.
          </p>
        </div>
        {prefs.showIllustrativeBadges && (
          <p className="text-xs font-medium text-[#92400E] dark:text-[#FBBF24]">
            Illustrative Sample Metrics · Not MCA Filing Data
          </p>
        )}
      </header>

      {/* Editorial Circular Sustainability Banner */}
      <div className="relative rounded-2xl overflow-hidden border border-[#DCE4DC] dark:border-[#26312A] h-52 sm:h-60 bg-[#E7F0E7] dark:bg-[#19211C]">
        <img
          src="/src/assets/images/rewear_sustainability_impact_1798559683179.jpg"
          alt="Bound bundles of recycled natural cotton, forest-green and emerald yarns, reclaimed denim strips, and fresh botanical leaves on cream linen"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#10261D]/85 via-[#10261D]/55 to-transparent flex items-end sm:items-center p-6 sm:p-8">
          <div className="max-w-lg">
            <p className="text-xs font-semibold text-[#C8E0CC]">
              {recoveryRate}% Recovery Rate · Illustrative Sample Estimates
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#FFFFFF] mt-1 leading-tight">
              Turning discarded textiles back into everyday value
            </h2>
            <p className="text-xs sm:text-sm text-[#E7F0E7] mt-2">
              {totals.wasteAvoided.toFixed(1)} tonnes of estimated textile waste diverted across 2021–2025 sample operations.
            </p>
          </div>
        </div>
      </div>

      {/* 4 Core Sustainability Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#525D55] dark:text-[#A4B2A8]">Total Clothes Collected</p>
          <p className="font-mono text-2xl font-semibold text-[#174D35] dark:text-[#F2F7F3] mt-2 tabular-nums">
            {totals.collected.toLocaleString('en-IN')} kg
          </p>
          <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-2">2021–2025 cumulative (sample)</p>
        </div>

        <div className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#525D55] dark:text-[#A4B2A8]">Clothes Recycled</p>
          <p className="font-mono text-2xl font-semibold text-[#3B8B5A] dark:text-[#6EC28E] mt-2 tabular-nums">
            {totals.recycled.toLocaleString('en-IN')} kg
          </p>
          <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-2 tabular-nums">{recoveryRate}% recovery rate (sample)</p>
        </div>

        <div className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#525D55] dark:text-[#A4B2A8]">Recycled Products Created</p>
          <p className="font-mono text-2xl font-semibold text-[#252A26] dark:text-[#F2F7F3] mt-2 tabular-nums">
            {totals.products.toLocaleString('en-IN')}
          </p>
          <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-2">Handbags, jackets, décor (sample)</p>
        </div>

        <div className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#525D55] dark:text-[#A4B2A8]">Est. Textile Waste Avoided</p>
          <p className="font-mono text-2xl font-semibold text-[#174D35] dark:text-[#6EC28E] mt-2 tabular-nums">
            {totals.wasteAvoided.toFixed(1)} t
          </p>
          <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-2">Tonnes diverted from landfill (est.)</p>
        </div>
      </div>

      {/* Progress Indicators + Year-wise Bar Chart */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-5 bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-medium text-[#252A26] dark:text-[#F2F7F3]">
              Circular Progress Indicators
            </h2>
            <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-0.5">
              Illustrative targets and cumulative recovery shares.
            </p>
          </div>
          <div className="space-y-4">
            {progressItems.map((item) => (
              <div key={item.label}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-[#252A26] dark:text-[#E7ECE8]">{item.label}</span>
                  <span className="font-mono font-semibold text-[#174D35] dark:text-[#6EC28E] tabular-nums">
                    {item.value}%
                  </span>
                </div>
                <div className="h-2.5 bg-[#E7F0E7] dark:bg-[#232F28] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#3B8B5A] rounded-full transition-all duration-500"
                    style={{ width: `${item.value}%` }}
                  />
                </div>
                <p className="text-[11px] text-[#647067] dark:text-[#8E9C92] mt-1">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="xl:col-span-7 bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-6">
          <h2 className="font-display text-lg font-medium text-[#252A26] dark:text-[#F2F7F3]">
            Annual Collection vs. Recycled Output (kg)
          </h2>
          <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-0.5 mb-4">
            Illustrative sample series showing yearly volume growth (not verified filings).
          </p>
          <div className="w-full h-[290px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={SUSTAINABILITY_METRICS} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="year" tick={{ fill: axisText, fontSize: 12, fontFamily: 'IBM Plex Mono' }} axisLine={{ stroke: gridColor }} tickLine={false} />
                <YAxis tick={{ fill: axisText, fontSize: 11, fontFamily: 'IBM Plex Mono' }} axisLine={false} tickLine={false} width={60} />
                <Tooltip
                  cursor={{ fill: darkMode ? '#222D26' : '#F8F6EF' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const row = payload[0].payload;
                    return (
                      <div style={{ backgroundColor: darkMode ? '#111613' : '#252A26' }} className="text-[#F8F6EF] rounded-lg px-3.5 py-2.5 text-xs shadow-lg border border-[#3B8B5A]/40">
                        <p className="font-mono font-semibold mb-1">{row.year} (Illustrative)</p>
                        <p className="font-mono tabular-nums">Collected: {row.clothesCollectedKg.toLocaleString('en-IN')} kg</p>
                        <p className="font-mono tabular-nums">Recycled: {row.clothesRecycledKg.toLocaleString('en-IN')} kg</p>
                        <p className="font-mono tabular-nums text-[#C9D8CC]">Products: {row.productsCreated.toLocaleString('en-IN')} units</p>
                      </div>
                    );
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Bar dataKey="clothesCollectedKg" name="Clothes Collected (kg)" fill="#174D35" radius={[6, 6, 0, 0]} maxBarSize={42} />
                <Bar dataKey="clothesRecycledKg" name="Clothes Recycled (kg)" fill="#3B8B5A" radius={[6, 6, 0, 0]} maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Circular Material Flow Diagram (Sankey-style SVG) */}
      {(() => {
        const residualKg = Math.max(0, totals.collected - totals.recycled);
        const recycledPct = totals.collected > 0 ? Math.round((totals.recycled / totals.collected) * 100) : 0;
        const residualPct = 100 - recycledPct;
        const flowH = 160;
        const recH = Math.max(24, Math.round((recycledPct / 100) * flowH));
        const resH = Math.max(12, flowH - recH);

        return (
          <div className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
              <div>
                <h2 className="font-display text-lg font-medium text-[#252A26] dark:text-[#F2F7F3]">
                  Circular Material Flow (2021–2025 Cumulative)
                </h2>
                <p className="text-xs text-[#647067] dark:text-[#8E9C92] mt-0.5">
                  Visualizes how collected textiles convert into recycled output vs. sorting residual (illustrative flow).
                </p>
              </div>
              <span className="text-[11px] font-mono text-[#174D35] dark:text-[#6EC28E] tabular-nums">
                {recycledPct}% recovery rate
              </span>
            </div>

            <div className="overflow-x-auto">
              <svg
                viewBox="0 0 820 230"
                role="img"
                aria-label="Circular textile flow from collected clothes to recycled output, residual waste, upcycled products, and landfill diversion"
                className="w-full min-w-[640px] h-auto"
              >
                {/* Flowing curved ribbons */}
                {/* Collected -> Recycled */}
                <path
                  d={`M 185 35 C 295 35, 295 30, 385 30 L 385 ${30 + recH} C 295 ${30 + recH}, 295 ${35 + recH}, 185 ${35 + recH} Z`}
                  fill="#3B8B5A"
                  fillOpacity={darkMode ? 0.42 : 0.28}
                />
                {/* Collected -> Residual */}
                <path
                  d={`M 185 ${35 + recH} C 295 ${35 + recH}, 295 ${46 + recH}, 385 ${46 + recH} L 385 ${46 + recH + resH} C 295 ${46 + recH + resH}, 295 ${35 + flowH}, 185 ${35 + flowH} Z`}
                  fill="#D97706"
                  fillOpacity={darkMode ? 0.36 : 0.24}
                />
                {/* Recycled -> Upcycled Products */}
                <path
                  d={`M 545 30 C 615 30, 615 26, 650 26 L 650 ${26 + Math.round(recH * 0.56)} C 615 ${26 + Math.round(recH * 0.56)}, 615 ${30 + Math.round(recH * 0.56)}, 545 ${30 + Math.round(recH * 0.56)} Z`}
                  fill="#174D35"
                  fillOpacity={darkMode ? 0.48 : 0.32}
                />
                {/* Recycled -> Waste Avoided */}
                <path
                  d={`M 545 ${30 + Math.round(recH * 0.56)} C 615 ${30 + Math.round(recH * 0.56)}, 615 ${38 + Math.round(recH * 0.56)}, 650 ${38 + Math.round(recH * 0.56)} L 650 ${38 + recH} C 615 ${38 + recH}, 615 ${30 + recH}, 545 ${30 + recH} Z`}
                  fill="#3B8B5A"
                  fillOpacity={darkMode ? 0.34 : 0.22}
                />

                {/* Stage 1: Collected */}
                <rect x="16" y="35" width="169" height={flowH} rx="12" fill="#174D35" />
                <text x="32" y="92" fill="#C8E0CC" fontSize="11" fontFamily="Plus Jakarta Sans" fontWeight="600">
                  OLD CLOTHES
                </text>
                <text x="32" y="110" fill="#FFFFFF" fontSize="12" fontFamily="Plus Jakarta Sans" fontWeight="600">
                  Collected
                </text>
                <text x="32" y="136" fill="#FFFFFF" fontSize="18" fontFamily="IBM Plex Mono" fontWeight="600">
                  {totals.collected.toLocaleString('en-IN')} kg
                </text>
                <text x="32" y="156" fill="#C8E0CC" fontSize="10.5" fontFamily="IBM Plex Mono">
                  100% total intake
                </text>

                {/* Stage 2a: Recycled */}
                <rect x="385" y="30" width="160" height={recH} rx="12" fill="#3B8B5A" />
                <text x="401" y={Math.max(54, 30 + recH / 2 - 14)} fill="#E7F0E7" fontSize="11" fontFamily="Plus Jakarta Sans" fontWeight="600">
                  Sorted &amp; Recycled
                </text>
                <text x="401" y={Math.max(75, 30 + recH / 2 + 8)} fill="#FFFFFF" fontSize="16" fontFamily="IBM Plex Mono" fontWeight="600">
                  {totals.recycled.toLocaleString('en-IN')} kg
                </text>
                <text x="401" y={Math.max(92, 30 + recH / 2 + 25)} fill="#E7F0E7" fontSize="10.5" fontFamily="IBM Plex Mono">
                  {recycledPct}% recovered
                </text>

                {/* Stage 2b: Residual */}
                <rect x="385" y={46 + recH} width="160" height={Math.max(38, resH)} rx="10" fill="#B45309" />
                <text x="401" y={63 + recH} fill="#FEF7E8" fontSize="10" fontFamily="Plus Jakarta Sans" fontWeight="600">
                  Non-reusable Residual
                </text>
                <text x="401" y={78 + recH} fill="#FFFFFF" fontSize="12" fontFamily="IBM Plex Mono" fontWeight="600">
                  {residualKg.toLocaleString('en-IN')} kg ({residualPct}%)
                </text>

                {/* Stage 3a: Upcycled Products */}
                <rect
                  x="650"
                  y="26"
                  width="154"
                  height={Math.max(58, Math.round(recH * 0.56))}
                  rx="12"
                  fill={darkMode ? '#223328' : '#E7F0E7'}
                  stroke="#3B8B5A"
                  strokeWidth="1.5"
                />
                <text x="664" y="50" fill={darkMode ? '#6EC28E' : '#174D35'} fontSize="10.5" fontFamily="Plus Jakarta Sans" fontWeight="600">
                  Upcycled Goods
                </text>
                <text x="664" y="72" fill={darkMode ? '#F2F7F3' : '#174D35'} fontSize="16" fontFamily="IBM Plex Mono" fontWeight="600">
                  {totals.products.toLocaleString('en-IN')}
                </text>
                <text x="664" y="88" fill={darkMode ? '#A4B2A8' : '#465149'} fontSize="9.5" fontFamily="Plus Jakarta Sans">
                  Bags, jackets &amp; décor
                </text>

                {/* Stage 3b: Waste Avoided */}
                <rect
                  x="650"
                  y={38 + Math.round(recH * 0.56)}
                  width="154"
                  height={Math.max(52, recH - Math.round(recH * 0.56))}
                  rx="12"
                  fill={darkMode ? '#1F2C24' : '#F8F6EF'}
                  stroke="#174D35"
                  strokeWidth="1.5"
                />
                <text x="664" y={59 + Math.round(recH * 0.56)} fill={darkMode ? '#A4B2A8' : '#465149'} fontSize="10.5" fontFamily="Plus Jakarta Sans" fontWeight="600">
                  Landfill Avoided
                </text>
                <text x="664" y={80 + Math.round(recH * 0.56)} fill={darkMode ? '#6EC28E' : '#174D35'} fontSize="16" fontFamily="IBM Plex Mono" fontWeight="600">
                  {totals.wasteAvoided.toFixed(1)} t
                </text>
              </svg>
            </div>
          </div>
        );
      })()}

      <div className="bg-[#E7F0E7] dark:bg-[#1B2720] border border-[#CFE0D0] dark:border-[#2C3E33] rounded-xl px-5 py-3.5 text-xs text-[#252A26] dark:text-[#D1DDD3]">
        <strong>Disclosure:</strong> These sustainability figures are illustrative sample estimates designed to showcase environmental tracking alongside corporate intelligence. They are separate from the simulated MCA financial filings.
      </div>
    </div>
  );
}
