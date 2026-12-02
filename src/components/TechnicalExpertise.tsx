import { motion, useReducedMotion } from 'motion/react';
import { usePortfolio } from '../context/PortfolioContext';
import { ScrollKineticHeading } from './KineticText';
import { soundEngine } from '../utils/soundEngine';

export default function TechnicalExpertise() {
  const { skillGroups } = usePortfolio();
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="stack"
      className="mx-auto max-w-[1440px] px-6 py-16 sm:py-20 md:px-12 md:py-28 border-t border-[var(--border-hairline)] overflow-x-clip"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-12 md:pb-16">
        <div>
          <p className="text-xs font-mono-tech text-[#5C5C58] dark:text-[#9C9C95]">
            03. Technical Expertise
          </p>
          <ScrollKineticHeading
            text="Languages, frameworks & foundations."
            accentWord="foundations"
            className="mt-3 font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-[#111111] dark:text-[#EAE9E3] headline-balance"
          />
        </div>

        <p className="text-sm text-[#5C5C58] dark:text-[#9C9C95] max-w-md leading-relaxed">
          An engineering toolkit shaped through production full-stack projects, algorithmic study, and AI/ML exploration.
        </p>
      </div>

      {/* Pure Typography Showcase Rows with Staggered Skill Motion */}
      <div className="divide-y divide-[var(--border-hairline)] border-t border-b border-[var(--border-hairline)]">
        {skillGroups.map((group, idx) => (
          <motion.div
            key={group.id ?? group.category}
            initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{
              duration: 0.5,
              delay: prefersReduced ? 0 : idx * 0.05,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="group grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 py-8 md:py-10 items-baseline transition-colors hover:bg-[#F2F1EC]/70 dark:hover:bg-[#151518]/70 px-2 sm:px-4 -mx-2 sm:-mx-4"
          >
            <div className="lg:col-span-3 flex items-baseline gap-4">
              <span className="font-mono-tech text-xs text-[#345CFF] dark:text-[#5778FF]">
                {group.index}
              </span>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] dark:text-[#EAE9E3] transition-transform duration-200 group-hover:translate-x-2">
                {group.category}
              </h3>
            </div>

            <div className="lg:col-span-6">
              <p className="font-display text-lg sm:text-2xl font-medium text-[#111111] dark:text-[#EAE9E3] leading-snug">
                {group.items.map((skill, sIdx) => (
                  <span key={skill} className="inline-block">
                    <motion.span
                      data-sound-word={idx * 10 + sIdx}
                      onMouseEnter={() => soundEngine.playWordHover(idx * 10 + sIdx)}
                      onTouchStart={() => {
                        soundEngine.unlock();
                        soundEngine.playWordHover(idx * 10 + sIdx);
                      }}
                      onClick={() => {
                        soundEngine.unlock();
                        soundEngine.playClick();
                      }}
                      initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.3 }}
                      transition={{
                        duration: 0.35,
                        delay: prefersReduced ? 0 : idx * 0.04 + sIdx * 0.035,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      whileHover={
                        prefersReduced
                          ? undefined
                          : { y: -4, scale: 1.18, transition: { duration: 0.15 } }
                      }
                      className="inline-block origin-center cursor-pointer transition-colors duration-150 hover:text-[#345CFF] dark:hover:text-[#5778FF]"
                    >
                      {skill}
                    </motion.span>
                    {sIdx < group.items.length - 1 && (
                      <span
                        aria-hidden="true"
                        className="mx-1.5 sm:mx-2.5 text-[#5C5C58]/50 dark:text-[#9C9C95]/50 font-normal"
                      >
                        /
                      </span>
                    )}
                  </span>
                ))}
              </p>
            </div>

            <div className="lg:col-span-3">
              <p className="text-xs sm:text-sm text-[#5C5C58] dark:text-[#9C9C95] leading-relaxed">
                {group.description}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
