import { useState } from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { ArrowDownToLine, Menu, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

interface HeaderProps {
  onNavigateSection: (sectionId: string) => void;
  onDownloadResume: () => void;
  isDownloadingResume: boolean;
}

const NAV_ITEMS = [
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'stack', label: 'Stack' },
  { id: 'contact', label: 'Contact' },
];

export default function Header({
  onNavigateSection,
  onDownloadResume,
  isDownloadingResume,
}: HeaderProps) {
  const { profile } = usePortfolio();
  const [mobileOpen, setMobileOpen] = useState(false);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    mass: 0.25,
  });

  const handleLinkClick = (sectionId: string) => {
    setMobileOpen(false);
    onNavigateSection(sectionId);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[#EAE9E3]/95 dark:bg-[#0D0D0F]/95 backdrop-blur-md transition-colors duration-200">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-6 py-4 md:px-12">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('top')}
          className="font-display text-lg font-bold tracking-tight text-[#111111] dark:text-[#EAE9E3] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#345CFF]"
          data-cursor="Home"
        >
          {profile.brand}
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#5C5C58] dark:text-[#9C9C95]"
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleLinkClick(item.id)}
              className="relative py-1 hover:scale-110 hover:text-[#111111] dark:hover:text-[#EAE9E3] transition-all duration-150 whitespace-nowrap shrink-0 after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-[#345CFF] after:transition-all after:duration-200 hover:after:w-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#345CFF]"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Single primary action (Resume download) + Mobile trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <motion.button
            type="button"
            whileTap={prefersReduced ? undefined : { scale: 0.97 }}
            onClick={onDownloadResume}
            disabled={isDownloadingResume}
            className="hidden sm:inline-flex items-center gap-2 bg-[#111111] dark:bg-[#EAE9E3] text-[#EAE9E3] dark:text-[#111111] hover:bg-[#345CFF] dark:hover:bg-[#345CFF] dark:hover:text-white px-5 py-2.5 text-xs font-semibold tracking-wide transition-colors duration-200 whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#345CFF] disabled:opacity-60"
            data-cursor="PDF"
          >
            <span>{isDownloadingResume ? 'Preparing PDF...' : 'Download Resume'}</span>
            <ArrowDownToLine className="h-3.5 w-3.5" aria-hidden="true" />
          </motion.button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="md:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] border border-[var(--border-hairline)] text-[#111111] dark:text-[#EAE9E3]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Live Scroll Progress Hairline */}
      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          style={{ scaleX: smoothProgress }}
          className="h-[2px] w-full origin-left bg-[#345CFF] dark:bg-[#5778FF]"
        />
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-6 py-6 space-y-2">
          <nav aria-label="Mobile navigation" className="flex flex-col">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLinkClick(item.id)}
                className="flex items-center justify-between py-3.5 text-left font-display text-2xl font-semibold text-[#111111] dark:text-[#EAE9E3] border-b border-[var(--border-hairline)]"
              >
                <span>{item.label}</span>
                <span className="text-xs font-mono-tech text-[#5C5C58] dark:text-[#9C9C95]">↗</span>
              </button>
            ))}
          </nav>
          <div className="pt-4">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onDownloadResume();
              }}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#111111] dark:bg-[#EAE9E3] text-[#EAE9E3] dark:text-[#111111] px-5 py-3.5 text-sm font-semibold min-h-[44px]"
            >
              <span>{isDownloadingResume ? 'Preparing PDF...' : 'Download Resume (PDF)'}</span>
              <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
