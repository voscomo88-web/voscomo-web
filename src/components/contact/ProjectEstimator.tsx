import React, { useMemo, useState } from 'react';
import { Calculator, ChevronDown, ChevronUp, MessageSquare, Check } from 'lucide-react';
import {
  calculateProjectEstimate,
  ESTIMATOR_DIVISIONS,
  ESTIMATOR_SCOPES,
  type CurrencyCode,
  type EstimatorDivisionId,
  type EstimatorScopeId,
  type ProjectEstimate,
} from '../../lib/estimator';
import { buildStructuredWhatsAppBriefUrl } from '../../lib/contact';

interface ProjectEstimatorProps {
  defaultOpen?: boolean;
  onApplyEstimate?: (estimate: ProjectEstimate) => void;
}

export const ProjectEstimator: React.FC<ProjectEstimatorProps> = ({
  defaultOpen = false,
  onApplyEstimate,
}) => {
  const [open, setOpen] = useState(defaultOpen);
  const [division, setDivision] = useState<EstimatorDivisionId>('videography');
  const [scope, setScope] = useState<EstimatorScopeId>('event-school');
  const [currency, setCurrency] = useState<CurrencyCode>('KES');
  const [applied, setApplied] = useState(false);

  const estimate = useMemo(
    () => calculateProjectEstimate(division, scope, currency),
    [division, scope, currency],
  );

  const whatsAppUrl = buildStructuredWhatsAppBriefUrl({
    service: estimate.inquiryService,
    estimateDivision: estimate.divisionLabel,
    estimateScope: estimate.scopeLabel,
    budget: estimate.formattedRange,
    description: `Interested in ${estimate.scopeLabel} with typical turnaround (${estimate.turnaroundLabel}).`,
  });

  const handleApply = () => {
    onApplyEstimate?.(estimate);
    setApplied(true);
    window.setTimeout(() => setApplied(false), 2400);
  };

  return (
    <div
      className="border border-white/15 bg-[#121214] text-white"
      data-testid="project-estimator"
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls="voscomo-estimator-panel"
        className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-white/[0.03] transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          <Calculator className="w-4 h-4 text-[var(--page-accent)] shrink-0" />
          <div className="min-w-0">
            <span className="block text-xs font-semibold tracking-[0.16em] uppercase text-white">
              Estimate Your Project
            </span>
            <span className="block mt-0.5 text-xs text-white/55 truncate">
              {open
                ? 'Choose division, scope, and currency for an instant planning range'
                : `${estimate.divisionLabel.split(' (')[0]} · ${estimate.scopeLabel} · ${estimate.formattedRange}`}
            </span>
          </div>
        </div>
        <span className="shrink-0 text-white/70">
          {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </span>
      </button>

      {open && (
        <div id="voscomo-estimator-panel" className="px-5 pb-6 pt-4 border-t border-white/10 space-y-6">
          {/* Currency Toggle */}
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs uppercase tracking-[0.14em] text-white/65">
              Display Currency
            </span>
            <div
              className="inline-flex border border-white/20 p-0.5 bg-[#0B0B0B]"
              role="group"
              aria-label="Select estimate currency"
            >
              {(['KES', 'USD'] as CurrencyCode[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  data-testid={`currency-${code}`}
                  onClick={() => setCurrency(code)}
                  className={`px-3.5 py-1.5 min-h-[36px] text-xs font-mono font-medium uppercase tracking-wider transition-colors cursor-pointer ${
                    currency === code
                      ? 'bg-white text-[#0B0B0B]'
                      : 'text-white/65 hover:text-white'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>

          {/* Division Picker */}
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-white/65 mb-2.5">
              01. Division
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {ESTIMATOR_DIVISIONS.map((item) => {
                const active = item.id === division;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setDivision(item.id)}
                    className={`p-3.5 text-left border transition-colors cursor-pointer ${
                      active
                        ? 'border-[var(--page-accent)] bg-[#1C1716] text-white'
                        : 'border-white/15 bg-[#0B0B0B] text-white/80 hover:border-white/35'
                    }`}
                  >
                    <span className="block text-xs font-semibold tracking-wide text-white">
                      {item.label}
                    </span>
                    <span className="block mt-1 text-xs text-white/55 leading-snug">
                      {item.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scope Picker */}
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-white/65 mb-2.5">
              02. Scope / Scale
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {ESTIMATOR_SCOPES.map((item) => {
                const active = item.id === scope;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setScope(item.id)}
                    className={`p-3.5 text-left border transition-colors cursor-pointer ${
                      active
                        ? 'border-[var(--page-accent)] bg-[#1C1716] text-white'
                        : 'border-white/15 bg-[#0B0B0B] text-white/80 hover:border-white/35'
                    }`}
                  >
                    <span className="block text-xs font-semibold tracking-wide text-white">
                      {item.label}
                    </span>
                    <span className="block mt-1 text-xs text-white/55 leading-snug">
                      {item.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Estimate Summary Output */}
          <div className="p-5 border border-[var(--page-accent)]/40 bg-[#0B0B0B] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[var(--page-accent)]">
                Indicative Estimate ({currency})
              </p>
              <p
                data-testid="estimator-total"
                className="mt-1 font-display font-bold text-2xl sm:text-3xl text-white tabular-nums"
              >
                {estimate.formattedRange}
              </p>
              <p className="mt-1 text-xs text-white/55">
                Typical turnaround: {estimate.turnaroundLabel} · Travel quoted per location
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
              {onApplyEstimate && (
                <button
                  type="button"
                  onClick={handleApply}
                  data-testid="apply-estimate-button"
                  className="px-4 py-3 min-h-[44px] border border-white/25 hover:border-white text-white text-xs font-semibold tracking-[0.14em] uppercase inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {applied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[var(--page-accent)]" />
                      <span>Applied</span>
                    </>
                  ) : (
                    <span>Apply to Form</span>
                  )}
                </button>
              )}
              <a
                href={whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-3 min-h-[44px] bg-white text-[#0B0B0B] hover:opacity-88 text-xs font-semibold tracking-[0.14em] uppercase inline-flex items-center justify-center gap-2 transition-opacity whitespace-nowrap"
              >
                <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                <span>Book via WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
