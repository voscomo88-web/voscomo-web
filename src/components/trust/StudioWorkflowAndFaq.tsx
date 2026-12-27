import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { STUDIO_FAQ_ITEMS, THREE_STEP_WORKFLOW } from '../../data/faq';

interface StudioWorkflowStripProps {
  theme?: 'light' | 'dark';
}

export const StudioWorkflowStrip: React.FC<StudioWorkflowStripProps> = ({ theme = 'light' }) => {
  const isDark = theme === 'dark';

  return (
    <div
      className={`border-y ${isDark ? 'border-white/15' : 'border-black/15'}`}
      data-testid="studio-workflow-strip"
    >
      <div
        className={`grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x ${
          isDark ? 'divide-white/15' : 'divide-black/15'
        }`}
      >
        {THREE_STEP_WORKFLOW.map((item) => (
          <div key={item.step} className="p-6 sm:p-8 flex flex-col justify-between gap-5">
            <div>
              <span className="font-mono text-xs tracking-[0.2em] text-[var(--page-accent)] tabular-nums">
                {item.step}.
              </span>
              <h3
                className={`mt-2.5 font-display font-bold text-xl tracking-tight ${
                  isDark ? 'text-white' : 'text-[#0B0B0B]'
                }`}
              >
                {item.title}
              </h3>
              <p
                className={`mt-2.5 text-sm leading-relaxed ${
                  isDark ? 'text-white/70' : 'text-[#0B0B0B]/75'
                }`}
              >
                {item.summary}
              </p>
            </div>
            <p
              className={`text-[11px] font-mono uppercase tracking-[0.14em] pt-4 border-t ${
                isDark
                  ? 'border-white/10 text-white/55'
                  : 'border-black/10 text-[#0B0B0B]/60'
              }`}
            >
              {item.deliverable}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

interface StudioFaqAccordionProps {
  theme?: 'light' | 'dark';
}

export const StudioFaqAccordion: React.FC<StudioFaqAccordionProps> = ({ theme = 'dark' }) => {
  const [openId, setOpenId] = useState<string | null>(STUDIO_FAQ_ITEMS[0]?.id ?? null);
  const isDark = theme === 'dark';

  return (
    <div
      className={`divide-y border-y ${
        isDark ? 'divide-white/15 border-white/15' : 'divide-black/15 border-black/15'
      }`}
      data-testid="studio-faq-accordion"
    >
      {STUDIO_FAQ_ITEMS.map((faq) => {
        const isOpen = openId === faq.id;
        return (
          <div key={faq.id}>
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : faq.id)}
              aria-expanded={isOpen}
              aria-controls={`faq-panel-${faq.id}`}
              className={`w-full py-5 sm:py-6 flex items-center justify-between gap-4 text-left cursor-pointer transition-colors ${
                isDark
                  ? 'text-white hover:text-[var(--page-accent)]'
                  : 'text-[#0B0B0B] hover:text-[var(--page-accent)]'
              }`}
            >
              <span className="font-display font-semibold text-base sm:text-lg leading-snug">
                {faq.question}
              </span>
              <ChevronDown
                className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
                  isOpen ? 'rotate-180 text-[var(--page-accent)]' : ''
                }`}
              />
            </button>

            <div
              id={`faq-panel-${faq.id}`}
              role="region"
              aria-hidden={!isOpen}
              className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden">
                <p
                  className={`pb-6 text-sm sm:text-base leading-relaxed max-w-3xl ${
                    isDark ? 'text-white/75' : 'text-[#0B0B0B]/75'
                  }`}
                >
                  {faq.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
