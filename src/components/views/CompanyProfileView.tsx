import { COMPANY_PROFILE } from '../../data/rawFilings';
import { formatCurrency } from '../../engine/validationEngine';
import type { DisplayPreferences, ValidationReport } from '../../types/filing';
import { ReWearLogo } from '../ReWearLogo';

interface CompanyProfileViewProps {
  report: ValidationReport;
  prefs: DisplayPreferences;
}

export function CompanyProfileView({ report, prefs }: CompanyProfileViewProps) {
  const details = [
    { label: 'Company Name', value: COMPANY_PROFILE.name },
    { label: 'Company Type', value: COMPANY_PROFILE.companyType },
    { label: 'Incorporation Year', value: String(COMPANY_PROFILE.incorporationYear) },
    { label: 'Incorporation Date', value: COMPANY_PROFILE.incorporationDate },
    { label: 'Industry', value: COMPANY_PROFILE.industry },
    { label: 'Sector', value: COMPANY_PROFILE.sector },
    { label: 'Business Status', value: COMPANY_PROFILE.businessStatus },
    { label: 'Simulated CIN', value: COMPANY_PROFILE.simulatedCin, mono: true },
    { label: 'Registered Office', value: COMPANY_PROFILE.registeredCity },
    {
      label: 'Latest Paid-Up Capital',
      value: formatCurrency(report.totals.latestPaidUpCapitalLakhs, prefs.unit, {
        decimals: prefs.decimals,
      }),
      mono: true,
    },
  ];

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-semibold text-[#3B8B5A] dark:text-[#6EC28E]">Entity Master Record</p>
        <h1 className="font-display text-3xl font-medium text-[#174D35] dark:text-[#F2F7F3] mt-1 tracking-tight">
          Company Profile
        </h1>
        <p className="text-sm text-[#525D55] dark:text-[#A4B2A8] mt-1">
          Core corporate identity, business model, and classification — clearly labelled as fictional sample data.
        </p>
      </header>

      {/* Editorial Collection Centre Banner */}
      <div className="relative rounded-2xl overflow-hidden border border-[#DCE4DC] dark:border-[#26312A] h-52 sm:h-64 bg-[#E7F0E7] dark:bg-[#19211C]">
        <img
          src="/src/assets/images/rewear_collection_centre_1798559684244.jpg"
          alt="Bright modern ReWear garment collection centre with sorted cotton and denim baskets"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#10261D]/85 via-[#10261D]/40 to-transparent p-5 sm:p-6">
          <p className="text-xs font-medium text-[#E7F0E7]">Illustrative Atelier Concept</p>
          <p className="font-display text-xl sm:text-2xl text-[#FFFFFF] mt-0.5">
            Collecting unused Indian textiles and transforming them into lasting staples
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Main identity card */}
        <div className="xl:col-span-8 bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-[#E7F0E7] dark:border-[#26312A]">
            <div className="bg-[#F8F6EF] border border-[#DCE4DC] rounded-2xl px-4 py-3 inline-flex items-center justify-center shrink-0">
              <ReWearLogo variant="full" className="h-24 w-auto" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#92400E] dark:text-[#FBBF24]">
                Fictional Sample Entity · Not a Real MCA Registration
              </p>
              <h2 className="font-display text-2xl font-medium text-[#252A26] dark:text-[#F2F7F3] mt-1">
                {COMPANY_PROFILE.name}
              </h2>
              <p className="font-display italic text-[#174D35] dark:text-[#6EC28E] mt-1">
                “{COMPANY_PROFILE.tagline}”
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
            {details.map((item) => (
              <div key={item.label} className="pb-3 border-b border-[#F0ECE2] dark:border-[#222B25]">
                <p className="text-xs text-[#647067] dark:text-[#8E9C92]">{item.label}</p>
                <p
                  className={`text-sm font-medium text-[#252A26] dark:text-[#F2F7F3] mt-1 ${
                    item.mono ? 'font-mono tabular-nums' : ''
                  }`}
                >
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Mission & Business Model Card */}
        <div className="xl:col-span-4 space-y-5">
          <div className="rounded-2xl overflow-hidden border border-[#DCE4DC] dark:border-[#26312A] bg-[#FFFFFF] dark:bg-[#19211C]">
            <img
              src="/src/assets/images/rewear_upcycled_products_1798559682244.jpg"
              alt="Curated upcycled handbag, reclaimed denim jacket, woven scarf, and embroidered cushion"
              referrerPolicy="no-referrer"
              className="w-full h-48 object-cover"
            />
            <div className="p-5">
              <p className="text-xs font-semibold text-[#3B8B5A] dark:text-[#6EC28E]">Business Description</p>
              <p className="text-sm leading-relaxed text-[#39423B] dark:text-[#C5CFC7] mt-2">
                {COMPANY_PROFILE.description}
              </p>
            </div>
          </div>

          <div className="bg-[#174D35] text-[#F8F6EF] rounded-2xl p-6">
            <p className="text-xs font-medium text-[#CDE2D2]">Company Mission</p>
            <p className="font-display text-lg leading-snug mt-2">
              {COMPANY_PROFILE.mission}
            </p>
          </div>

          <div className="bg-[#FFFFFF] dark:bg-[#19211C] border border-[#DCE4DC] dark:border-[#26312A] rounded-2xl p-5">
            <p className="text-xs font-medium text-[#647067] dark:text-[#8E9C92] mb-2">
              Primary Recycled Product Categories
            </p>
            <ul className="space-y-1.5 text-sm text-[#252A26] dark:text-[#E7ECE8]">
              {COMPANY_PROFILE.productLines.map((product) => (
                <li key={product} className="flex items-center justify-between py-1 border-b border-[#F2EFE7] dark:border-[#222B25] last:border-b-0">
                  <span>{product}</span>
                  <span className="text-xs text-[#3B8B5A] dark:text-[#6EC28E]">Illustrative</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-[#E7F0E7] dark:bg-[#1B2720] border border-[#CFE0D0] dark:border-[#2C3E33] rounded-2xl p-5 text-xs leading-relaxed text-[#252A26] dark:text-[#D1DDD3]">
            <p className="font-semibold text-[#174D35] dark:text-[#6EC28E] mb-1">Simulated Data Notice</p>
            <p>{COMPANY_PROFILE.dataDisclaimer}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
