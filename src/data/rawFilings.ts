import rawFilingsJson from './filings.json';
import type {
  CompanyProfile,
  FilingRecord,
  SustainabilityYearMetric,
  TimelineMilestone,
} from '../types/filing';

export const COMPANY_PROFILE: CompanyProfile = {
  name: 'ReWear Sustainable Fashion Private Limited',
  shortName: 'ReWear',
  tagline: 'Old Clothes, New Stories.',
  industry: 'Sustainable Fashion',
  sector: 'Circular Apparel & Recycled Textiles',
  companyType: 'Private Limited Company (Simulated)',
  incorporationYear: 2021,
  incorporationDate: '12 May 2021',
  simulatedCin: 'SIM-U18109KA2021PTC000000',
  registeredCity: 'Bengaluru, Karnataka (Simulated)',
  businessStatus: 'Active (Simulated)',
  description:
    'ReWear collects unused and discarded clothing from collection centres and partner stores, transforming textile waste into durable handbags, tailored jackets, everyday accessories, and woven home décor items.',
  mission:
    'Reduce landfill textile waste, promote circular Indian craftsmanship, and make reused fashion an everyday choice.',
  productLines: ['Upcycled Handbags', 'Reclaimed Denim Jackets', 'Everyday Accessories', 'Home Décor Textiles'],
  dataDisclaimer:
    'All company details, CIN identifiers, filing dates, sustainability metrics, and financial figures shown in this dashboard are fictional sample data created for demonstration. They are not genuine Ministry of Corporate Affairs (MCA) filings.',
};

export const TIMELINE_MILESTONES: TimelineMilestone[] = [
  {
    year: 2021,
    chapter: 'The Beginning',
    title: 'Pilot textile collection and setup',
    narrative: 'ReWear started collecting unused clothing and transforming it into reusable products.',
    illustrativeEvent: 'Community drop-off pilot and initial sample workshop launched.',
    eventNote: 'Financial totals verified from simulated AOC-4; operational milestone is illustrative.',
  },
  {
    year: 2022,
    chapter: 'First Expansion',
    title: 'Retail store partnerships',
    narrative: 'Started partnerships with local clothing stores and collection centres.',
    illustrativeEvent: 'First recycled capsule collection stocked in local partner boutiques.',
    eventNote: 'Revenue/profit verified from simulated AOC-4 (MGT-7 missing); partnership milestone is illustrative.',
  },
  {
    year: 2023,
    chapter: 'Business Growth',
    title: 'Online channel and wider catalogue',
    narrative: 'Introduced online sales and expanded product collections.',
    illustrativeEvent: 'Expanded product range across handbags, denim outerwear, and home décor.',
    eventNote: 'Financial totals verified after deduplicating duplicate AOC-4; channel milestone is illustrative.',
  },
  {
    year: 2024,
    chapter: 'Financial Challenges',
    title: 'Higher cost pressure and net loss',
    narrative: 'Faced increased production costs and declining profitability.',
    illustrativeEvent: 'Rising input expenses outpaced revenue growth, pulling net results negative.',
    eventNote: 'Audited AOC-4 shows net loss while MGT-7 conflicts; operational context is illustrative.',
  },
  {
    year: 2025,
    chapter: 'Recovery',
    title: 'Operational improvements and rebound',
    narrative: 'Improved operations and expanded sustainable fashion partnerships.',
    illustrativeEvent: 'Stronger recycling efficiency coincided with the highest recorded revenue and profit.',
    eventNote: 'Financial totals verified from simulated AOC-4 and matching MGT-7; partnership note is illustrative.',
  },
];

/**
 * Illustrative sample sustainability metrics (NOT derived from MCA filings).
 * Clearly labelled inside the Sustainability Impact view.
 */
export const SUSTAINABILITY_METRICS: SustainabilityYearMetric[] = [
  { year: 2021, clothesCollectedKg: 2400, clothesRecycledKg: 1920, productsCreated: 1850, wasteAvoidedTonnes: 1.9 },
  { year: 2022, clothesCollectedKg: 5800, clothesRecycledKg: 4810, productsCreated: 4400, wasteAvoidedTonnes: 4.8 },
  { year: 2023, clothesCollectedKg: 11200, clothesRecycledKg: 9520, productsCreated: 8650, wasteAvoidedTonnes: 9.5 },
  { year: 2024, clothesCollectedKg: 13100, clothesRecycledKg: 11135, productsCreated: 9800, wasteAvoidedTonnes: 11.1 },
  { year: 2025, clothesCollectedKg: 15700, clothesRecycledKg: 14065, productsCreated: 12100, wasteAvoidedTonnes: 14.1 },
];

export const RAW_SAMPLE_FILINGS: FilingRecord[] = rawFilingsJson as FilingRecord[];

/**
 * Generates an extended 120-record simulated filing set to demonstrate
 * pagination, search, sorting, and large-dataset stability without altering
 * the underlying audited annual financial totals.
 */
export function generateExtendedFilings(): FilingRecord[] {
  const base = RAW_SAMPLE_FILINGS.map((r) => ({ ...r }));
  const extraForms: Array<{ formType: FilingRecord['formType']; title: string; note: string }> = [
    {
      formType: 'MSME-1',
      title: 'Half-Yearly MSME Vendor Payment Return',
      note: 'Routine vendor ageing compliance filing (simulated annexure).',
    },
    {
      formType: 'DPT-3',
      title: 'Return of Deposits & Exempted Borrowings',
      note: 'Annual disclosure of non-deposit receipts (simulated annexure).',
    },
    {
      formType: 'CHG-1',
      title: 'Particulars of Creation or Modification of Charge',
      note: 'Working-capital facility registration update (simulated annexure).',
    },
    {
      formType: 'DIR-12',
      title: 'Director Signatory / KYC Filing Update',
      note: 'Routine signatory register filing (simulated annexure).',
    },
    {
      formType: 'PAS-3',
      title: 'Supporting Allotment Register Extract',
      note: 'Quarterly equity register annexure (simulated).',
    },
  ];

  const years = [2021, 2022, 2023, 2024, 2025];
  const capitalByYear: Record<number, number> = {
    2021: 15.0,
    2022: 15.0,
    2023: 40.0,
    2024: 40.0,
    2025: 60.0,
  };

  let counter = 1;
  while (base.length < 120) {
    const year = years[counter % years.length];
    const spec = extraForms[counter % extraForms.length];
    const month = String((counter % 12) + 1).padStart(2, '0');
    const day = String(((counter * 3) % 26) + 1).padStart(2, '0');
    const fyEnd = String((year + 1) % 100).padStart(2, '0');

    base.push({
      id: `SIM-${year}-${spec.formType}-X${String(counter).padStart(3, '0')}`,
      year,
      financialYear: `FY ${year}–${fyEnd}`,
      formType: spec.formType,
      documentTitle: `${spec.title} #${counter}`,
      filingDate: `${year}-${month}-${day}`,
      filingStatus: 'Filed (Simulated)',
      source: 'Simulated Annexure',
      revenueLakhs: null,
      profitLakhs: null,
      totalAssetsLakhs: null,
      paidUpCapitalLakhs: capitalByYear[year],
      notes: spec.note,
      isSimulated: true,
    });
    counter += 1;
  }

  return base;
}
