import type { ServiceInquiryType } from './contact';
import { sanitizePlainText } from './validation';

export type EstimatorDivisionId = 'videography' | 'photography' | 'digital-design' | 'full-package';
export type EstimatorScopeId = 'event-school' | 'brand-commercial' | 'portrait-session' | 'visual-identity';
export type CurrencyCode = 'KES' | 'USD';

export interface EstimatorOption<T extends string> {
  id: T;
  label: string;
  shortLabel: string;
  description: string;
}

export const ESTIMATOR_DIVISIONS: EstimatorOption<EstimatorDivisionId>[] = [
  {
    id: 'videography',
    label: 'Videography (VOSCOMO Motion)',
    shortLabel: 'Videography',
    description: 'Cinema shoots, reels, event coverage & DaVinci color grade.',
  },
  {
    id: 'photography',
    label: 'Photography (VOSCOMO Still)',
    shortLabel: 'Photography',
    description: 'Editorial, architectural, school & commercial photo sets.',
  },
  {
    id: 'digital-design',
    label: 'Digital Design (VOSCOMO Design)',
    shortLabel: 'Digital Design',
    description: 'Brand systems, posters, social campaigns & digital flagships.',
  },
  {
    id: 'full-package',
    label: 'Full Brand Package',
    shortLabel: 'Full Brand',
    description: 'Combined motion, photography, digital design & creative direction.',
  },
];

export const ESTIMATOR_SCOPES: EstimatorOption<EstimatorScopeId>[] = [
  {
    id: 'event-school',
    label: 'Event / School Coverage',
    shortLabel: 'Event / School',
    description: 'Half-day or full-day campus, event, or community coverage.',
  },
  {
    id: 'brand-commercial',
    label: 'Brand Commercial',
    shortLabel: 'Brand Commercial',
    description: 'Campaign production tailored for launches, hospitality & estates.',
  },
  {
    id: 'portrait-session',
    label: 'Portrait Session',
    shortLabel: 'Portrait',
    description: 'Directed editorial, executive, or talent portrait session.',
  },
  {
    id: 'visual-identity',
    label: 'Custom Visual Identity',
    shortLabel: 'Visual Identity',
    description: 'End-to-end visual direction, typography, graphics & guidelines.',
  },
];

/** Base ranges in Kenyan Shillings (KES) before division multipliers. */
const DIVISION_BASE_KES: Record<EstimatorDivisionId, [number, number]> = {
  videography: [30000, 55000],
  photography: [18000, 35000],
  'digital-design': [22000, 45000],
  'full-package': [75000, 140000],
};

const SCOPE_MULTIPLIER: Record<EstimatorScopeId, number> = {
  'event-school': 0.85,
  'brand-commercial': 1.45,
  'portrait-session': 0.7,
  'visual-identity': 1.25,
};

/** Clean studio planning rate used solely for instant indicative estimates. */
export const KES_PER_USD = 129;

function roundToStep(value: number, step: number): number {
  return Math.round(value / step) * step;
}

export interface ProjectEstimate {
  division: EstimatorDivisionId;
  divisionLabel: string;
  scope: EstimatorScopeId;
  scopeLabel: string;
  currency: CurrencyCode;
  minAmount: number;
  maxAmount: number;
  formattedRange: string;
  turnaroundLabel: string;
  inquiryService: ServiceInquiryType;
  whatsAppSummary: string;
}

const TURNAROUND_BY_SCOPE: Record<EstimatorScopeId, string> = {
  'event-school': '3–5 business days',
  'brand-commercial': '7–14 business days',
  'portrait-session': '2–4 business days',
  'visual-identity': '10–21 business days',
};

export function formatCurrencyAmount(amount: number, currency: CurrencyCode): string {
  const formatted = Math.round(amount).toLocaleString('en-US');
  return currency === 'KES' ? `KES ${formatted}` : `$${formatted}`;
}

export function calculateProjectEstimate(
  division: EstimatorDivisionId,
  scope: EstimatorScopeId,
  currency: CurrencyCode,
): ProjectEstimate {
  const base = DIVISION_BASE_KES[division];
  const mult = SCOPE_MULTIPLIER[scope];

  const rawMinKes = base[0] * mult;
  const rawMaxKes = base[1] * mult;

  const minAmount =
    currency === 'KES'
      ? Math.max(5000, roundToStep(rawMinKes, 1000))
      : Math.max(50, roundToStep(rawMinKes / KES_PER_USD, 10));
  const maxAmount =
    currency === 'KES'
      ? Math.max(minAmount + 5000, roundToStep(rawMaxKes, 1000))
      : Math.max(minAmount + 40, roundToStep(rawMaxKes / KES_PER_USD, 10));

  const divisionMeta = ESTIMATOR_DIVISIONS.find((d) => d.id === division) ?? ESTIMATOR_DIVISIONS[0];
  const scopeMeta = ESTIMATOR_SCOPES.find((s) => s.id === scope) ?? ESTIMATOR_SCOPES[0];
  const formattedRange = `${formatCurrencyAmount(minAmount, currency)} – ${formatCurrencyAmount(maxAmount, currency)}`;
  const turnaroundLabel = TURNAROUND_BY_SCOPE[scope];

  const inquiryService: ServiceInquiryType =
    division === 'full-package' ? 'creative-direction' : division;

  const whatsAppSummary = sanitizePlainText(
    [
      `Estimate Request`,
      `Division: ${divisionMeta.label}`,
      `Scope: ${scopeMeta.label}`,
      `Estimated Budget (${currency}): ${formattedRange}`,
      `Typical Turnaround: ${turnaroundLabel}`,
    ].join('\n'),
    500,
  );

  return {
    division,
    divisionLabel: divisionMeta.label,
    scope,
    scopeLabel: scopeMeta.label,
    currency,
    minAmount,
    maxAmount,
    formattedRange,
    turnaroundLabel,
    inquiryService,
    whatsAppSummary,
  };
}
