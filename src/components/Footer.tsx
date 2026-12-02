import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react';
import { ArrowUp } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { isSafeHttpUrl } from '../firebase';
import { WaveSpiderHeadline, WaveWordLine } from './KineticText';

interface FooterProps {
  onNavigateSection: (sectionId: string) => void;
  onBackToTop: () => void;
  onSecretAdminTrigger?: () => void;
}

export default function Footer({
  onNavigateSection,
  onBackToTop,
  onSecretAdminTrigger,
}: FooterProps) {
  const { profile } = usePortfolio();
  const prefersReduced = useReducedMotion();
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    stiffness: 180,
    damping: 30,
    mass: 0.4,
  });
  const velocitySkew = useTransform(smoothVelocity, [-1800, 0, 1800], [-4, 0, 4]);
  const safeLinkedIn = isSafeHttpUrl(profile.linkedin)
    ? profile.linkedin
    : 'https://linkedin.com';
  const safeGithub = isSafeHttpUrl(profile.github)
    ? profile.github
    : 'https://github.com/adarshpandey-dev';

  return (
    <footer className="relative z-10 bg-[#111111] text-[#EAE9E3] border-t border-white/10 overflow-x-clip">
      <div className="mx-auto max-w-[1440px] px-6 py-14 md:px-12 md:py-20">
        {/* Top Meta & Back to Top Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-10 md:pb-12 border-b border-white/10">
          <div>
            <p className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#EAE9E3]">
              {profile.brand}
              <sup
                onDoubleClick={() => onSecretAdminTrigger?.()}
                onClick={(e) => {
                  if (e.altKey) onSecretAdminTrigger?.();
                }}
                className="text-xs font-medium ml-1 text-[#345CFF] select-none"
              >
                ®
              </sup>
            </p>
            <p className="mt-1.5 text-sm text-[#9C9C95]">
              <WaveWordLine text="Built with curiosity, creativity and code." />
            </p>
          </div>

          <button
            type="button"
            onClick={onBackToTop}
            className="inline-flex items-center gap-2 border border-white/15 hover:border-[#345CFF] px-5 py-3 text-xs font-semibold tracking-wide transition-colors self-start sm:self-auto min-h-[44px]"
            data-cursor="Top"
          >
            <span>Back to Top</span>
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Centered Oversized Wave & Spider-Motion ADARSH Wordmark */}
        <motion.div
          style={{ skewX: prefersReduced ? 0 : velocitySkew }}
          className="py-8 sm:py-10 md:py-14 flex flex-col items-center justify-center text-center border-b border-white/10 will-change-transform"
        >
          <WaveSpiderHeadline
            lines={['ADARSH']}
            accentLastLine={false}
            as="p"
            className="w-full flex flex-col items-center font-display font-extrabold tracking-[-0.04em] leading-[0.88] text-[clamp(2.85rem,16vw,13.5rem)] text-[#EAE9E3] select-none"
          />
        </motion.div>

        {/* Bottom Navigation & Socials Row */}
        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-xs text-[#9C9C95]">
          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => onNavigateSection('work')}
              className="hover:text-white transition-colors"
            >
              WORK
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('about')}
              className="hover:text-white transition-colors"
            >
              ABOUT
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('stack')}
              className="hover:text-white transition-colors"
            >
              STACK
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('contact')}
              className="hover:text-white transition-colors"
            >
              CONTACT
            </button>
          </nav>

          <div className="flex flex-wrap items-center gap-6">
            <a
              href={safeLinkedIn}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              LinkedIn
            </a>
            <a
              href={safeGithub}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              GitHub
            </a>
            <span className="font-mono-tech">© 2026 {profile.fullName}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
