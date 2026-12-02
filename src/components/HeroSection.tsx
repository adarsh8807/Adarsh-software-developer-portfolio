import { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react';
import { ArrowDown, ArrowUpRight, Moon, Sun, Volume2, VolumeX } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { TypingLine, WaveSpiderHeadline, WaveWordLine } from './KineticText';

interface HeroSectionProps {
  introReady: boolean;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onExploreWork: () => void;
  onContact: () => void;
}

const TYPING_SPECIALTIES = [
  'Building scalable full-stack platforms.',
  'Engineering intelligent ML systems.',
  'Crafting interactive digital experiences.',
];

export default function HeroSection({
  introReady,
  theme,
  onToggleTheme,
  soundEnabled,
  onToggleSound,
  onExploreWork,
  onContact,
}: HeroSectionProps) {
  const { profile } = usePortfolio();
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    stiffness: 190,
    damping: 30,
    mass: 0.35,
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 145,
    damping: 25,
    mass: 0.35,
  });

  const scrollScale = useTransform(smoothProgress, [0, 1], [1, 1.04]);
  const scrollOpacity = useTransform(smoothProgress, [0, 0.85, 1], [1, 0.9, 0.68]);
  const velocitySkew = useTransform(smoothVelocity, [-1800, 0, 1800], [-4, 0, 4]);
  const lowerRowY = useTransform(smoothProgress, [0, 1], [0, -28]);

  const headlineLines =
    profile.heroLines && profile.heroLines.length > 0
      ? profile.heroLines
      : ['DESIGNING', 'AND BUILDING', 'THE DIGITAL', 'FUTURE.'];

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative mx-auto max-w-[1440px] px-6 pt-10 pb-16 md:px-12 md:pt-16 md:pb-24 overflow-x-clip"
    >
      {/* Editorial Utility Sub-bar */}
      <motion.div
        initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }}
        animate={introReady || prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex flex-wrap items-center justify-between gap-3 sm:gap-4 pb-6 sm:pb-10 md:pb-14 border-b border-[var(--border-hairline)]"
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#5C5C58] dark:text-[#9C9C95]">
          <span className="font-medium text-[#111111] dark:text-[#EAE9E3]">
            {profile.fullName}
          </span>
          <span aria-hidden="true">·</span>
          <span>{profile.availability}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <motion.button
            type="button"
            whileTap={prefersReduced ? undefined : { scale: 0.96 }}
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            className="inline-flex items-center gap-2 border border-[var(--border-hairline)] bg-[#F2F1EC] dark:bg-[#151518] px-3.5 py-2 text-xs font-medium text-[#111111] dark:text-[#EAE9E3] hover:border-[#345CFF] transition-colors min-h-[40px] whitespace-nowrap shrink-0"
            data-cursor="Sound"
          >
            {soundEnabled ? (
              <>
                <Volume2 className="h-3.5 w-3.5 text-[#345CFF] dark:text-[#5778FF]" aria-hidden="true" />
                <span>Sound: On</span>
              </>
            ) : (
              <>
                <VolumeX className="h-3.5 w-3.5 text-[#5C5C58] dark:text-[#9C9C95]" aria-hidden="true" />
                <span>Sound: Off</span>
              </>
            )}
          </motion.button>

          <motion.button
            type="button"
            whileTap={prefersReduced ? undefined : { scale: 0.96 }}
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            className="inline-flex items-center gap-2 border border-[var(--border-hairline)] bg-[#F2F1EC] dark:bg-[#151518] px-3.5 py-2 text-xs font-medium text-[#111111] dark:text-[#EAE9E3] hover:border-[#345CFF] transition-colors min-h-[40px] whitespace-nowrap shrink-0"
            data-cursor="Theme"
          >
            {theme === 'light' ? (
              <>
                <Moon className="h-3.5 w-3.5 text-[#345CFF]" aria-hidden="true" />
                <span>Dark Mode</span>
              </>
            ) : (
              <>
                <Sun className="h-3.5 w-3.5 text-[#5778FF]" aria-hidden="true" />
                <span>Light Mode</span>
              </>
            )}
          </motion.button>
        </div>
      </motion.div>

      {/* Centered Oversized Wave & Spider-Motion Editorial Display Headline */}
      <motion.div
        style={{
          scale: prefersReduced ? 1 : scrollScale,
          opacity: prefersReduced ? 1 : scrollOpacity,
          skewX: prefersReduced ? 0 : velocitySkew,
        }}
        className="relative z-10 pt-6 sm:pt-8 md:pt-12 pb-2 flex flex-col items-center text-center origin-center will-change-transform"
      >
        <WaveSpiderHeadline
          lines={headlineLines}
          introReady={introReady}
          className="w-full flex flex-col items-center font-display font-extrabold tracking-[-0.035em] leading-[0.95] text-[clamp(2.15rem,8.5vw,7.75rem)] text-[#111111] dark:text-[#EAE9E3] select-none"
        />
      </motion.div>

      {/* Asymmetric Split Lower Row with Live Typing Tagline & Scroll Lift */}
      <motion.div
        style={{ y: prefersReduced ? 0 : lowerRowY }}
        initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        animate={introReady || prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{ duration: 0.65, delay: prefersReduced ? 0 : 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 mt-12 md:mt-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end pt-8 border-t border-[var(--border-hairline)] will-change-transform"
      >
        <div className="lg:col-span-6">
          <p className="font-mono-tech text-xs sm:text-sm text-[#345CFF] dark:text-[#5778FF] mb-3 min-h-[1.5rem]">
            <TypingLine phrases={TYPING_SPECIALTIES} />
          </p>

          <p className="text-lg sm:text-xl md:text-2xl leading-[1.45] font-normal text-[#111111] dark:text-[#EAE9E3] max-w-2xl">
            <WaveWordLine text={profile.heroSubline} />
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs sm:text-sm font-medium text-[#5C5C58] dark:text-[#9C9C95]">
            {profile.roles.map((role, index) => (
              <span key={role} className="inline-flex items-center gap-3">
                <WaveWordLine
                  text={role}
                  className="text-[#111111] dark:text-[#EAE9E3]"
                />
                {index < profile.roles.length - 1 && (
                  <span aria-hidden="true" className="text-[#345CFF]">/</span>
                )}
              </span>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-between lg:justify-end gap-3 sm:gap-4">
          <motion.button
            type="button"
            whileHover={prefersReduced ? undefined : { y: -2 }}
            whileTap={prefersReduced ? undefined : { scale: 0.97 }}
            onClick={onExploreWork}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-[#111111] dark:bg-[#EAE9E3] text-[#EAE9E3] dark:text-[#111111] hover:bg-[#345CFF] dark:hover:bg-[#345CFF] dark:hover:text-white px-6 py-3.5 text-sm font-semibold transition-colors duration-200 min-h-[44px] whitespace-nowrap shrink-0"
            data-cursor="Explore"
          >
            <span>Explore Selected Work</span>
            <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </motion.button>

          <motion.button
            type="button"
            whileHover={prefersReduced ? undefined : { y: -2 }}
            whileTap={prefersReduced ? undefined : { scale: 0.97 }}
            onClick={onContact}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border border-[var(--border-hairline)] hover:border-[#111111] dark:hover:border-[#EAE9E3] px-6 py-3.5 text-sm font-semibold text-[#111111] dark:text-[#EAE9E3] transition-colors duration-200 min-h-[44px] whitespace-nowrap shrink-0"
            data-cursor="Message"
          >
            <span>Start a Conversation</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </motion.button>
        </div>
      </motion.div>

      {/* Minimal Scroll Cue */}
      <div className="mt-12 flex items-center justify-between text-xs text-[#5C5C58] dark:text-[#9C9C95]">
        <span>Mumbai, {profile.location} · TYBSc IT</span>
        <button
          type="button"
          onClick={onExploreWork}
          className="inline-flex items-center gap-2 hover:text-[#111111] dark:hover:text-[#EAE9E3] transition-colors py-1"
        >
          <span>Scroll to explore</span>
          <motion.span
            animate={prefersReduced ? undefined : { y: [0, 5, 0] }}
            transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
            aria-hidden="true"
          >
            ↓
          </motion.span>
        </button>
      </div>
    </section>
  );
}
