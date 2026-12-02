import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { type TimelineEntry } from '../data/portfolioData';
import { ScrollKineticHeading, WaveWordLine } from './KineticText';

type FilterType = 'All' | TimelineEntry['type'];

const FILTER_OPTIONS: FilterType[] = ['All', 'Internship', 'Freelance', 'Certification', 'Leadership'];

export default function ExperienceTimeline() {
  const { timelineEntries } = usePortfolio();
  const [filter, setFilter] = useState<FilterType>('All');
  const [expandedIndex, setExpandedIndex] = useState<string | null>('01');
  const prefersReduced = useReducedMotion();

  const visibleEntries =
    filter === 'All'
      ? timelineEntries
      : timelineEntries.filter((entry) => entry.type === filter);

  return (
    <section
      id="experience"
      className="mx-auto max-w-[1440px] px-6 py-16 sm:py-20 md:px-12 md:py-28 border-t border-[var(--border-hairline)] overflow-x-clip"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-12">
        <div>
          <p className="text-xs font-mono-tech text-[#5C5C58] dark:text-[#9C9C95]">
            04. Experience &amp; Achievements
          </p>
          <ScrollKineticHeading
            text="Milestones, internships & leadership."
            accentWord="leadership"
            className="mt-3 font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-[#111111] dark:text-[#EAE9E3] headline-balance"
          />
        </div>

        {/* Interactive Filter Controls */}
        <div
          role="tablist"
          aria-label="Filter experience and achievements"
          className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F2F1EC] dark:bg-[#151518] border border-[var(--border-hairline)] w-full sm:w-auto self-start lg:self-auto"
        >
          {FILTER_OPTIONS.map((option) => {
            const active = filter === option;
            return (
              <button
                key={option}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(option)}
                className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[38px] ${
                  active
                    ? 'bg-[#111111] dark:bg-[#EAE9E3] text-[#EAE9E3] dark:text-[#111111]'
                    : 'text-[#5C5C58] dark:text-[#9C9C95] hover:text-[#111111] dark:hover:text-[#EAE9E3]'
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
      </div>

      {/* Editorial Timeline Rows with Smooth Layout & Accordion Motion */}
      <div className="divide-y divide-[var(--border-hairline)] border-t border-b border-[var(--border-hairline)]">
        <AnimatePresence initial={false}>
          {visibleEntries.map((entry, idx) => {
            const isOpen = expandedIndex === entry.index;
            return (
              <motion.article
                key={entry.id ?? entry.index}
                layout={!prefersReduced}
                initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
                transition={{
                  duration: 0.35,
                  delay: prefersReduced ? 0 : idx * 0.03,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="py-6 md:py-8"
              >
                <button
                  type="button"
                  onClick={() => setExpandedIndex(isOpen ? null : entry.index)}
                  aria-expanded={isOpen}
                  className="w-full text-left grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-baseline group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#345CFF]"
                >
                  <div className="md:col-span-4 lg:col-span-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#5C5C58] dark:text-[#9C9C95]">
                    <span className="font-mono-tech text-[#345CFF] dark:text-[#5778FF]">
                      {entry.index}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tech tabular-nums">{entry.period}</span>
                    <span aria-hidden="true">·</span>
                    <span>{entry.type}</span>
                  </div>

                  <div className="md:col-span-4 lg:col-span-5">
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-[#111111] dark:text-[#EAE9E3] group-hover:text-[#345CFF] dark:group-hover:text-[#5778FF] transition-all duration-200">
                      <WaveWordLine text={entry.title} />
                    </h3>
                    <p className="mt-1 text-sm text-[#5C5C58] dark:text-[#9C9C95]">
                      {entry.organization}
                    </p>
                  </div>

                  <div className="md:col-span-4 flex items-center justify-between gap-4">
                    <p className="text-sm text-[#5C5C58] dark:text-[#9C9C95] line-clamp-2">
                      {entry.summary}
                    </p>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#5C5C58] dark:text-[#9C9C95] transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#345CFF]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      className="mt-5 md:grid md:grid-cols-12 gap-4"
                    >
                      <div className="md:col-start-4 md:col-span-9 pt-4 border-t border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-start justify-between gap-6">
                        <ul className="space-y-2 text-sm text-[#111111] dark:text-[#EAE9E3] max-w-2xl">
                          {entry.details.map((detail) => (
                            <li key={detail} className="leading-relaxed">
                              — {detail}
                            </li>
                          ))}
                        </ul>
                        <span className="font-mono-tech text-xs text-[#5C5C58] dark:text-[#9C9C95] shrink-0">
                          {entry.credentialLabel}
                        </span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </div>
    </section>
  );
}
