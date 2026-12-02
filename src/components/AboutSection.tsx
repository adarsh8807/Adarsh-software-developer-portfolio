import { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { usePortfolio } from '../context/PortfolioContext';
import { isSafeAssetOrHttpUrl } from '../firebase';
import { ScrollKineticHeading, WaveWordLine } from './KineticText';

export default function AboutSection() {
  const { profile } = usePortfolio();
  const [portraitFailed, setPortraitFailed] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();
  const safePortrait = isSafeAssetOrHttpUrl(profile.portraitImage)
    ? profile.portraitImage
    : '/assets/aistudio/adarsh_image_-50kb_d69c22f3.jpeg';

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    mass: 0.4,
  });
  const portraitY = useTransform(smoothProgress, [0, 1], [24, -24]);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="mx-auto max-w-[1440px] px-6 py-16 sm:py-20 md:px-12 md:py-28 border-t border-[var(--border-hairline)] overflow-x-clip"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* Left Column: Scroll-Kinetic Heading & Parallax Black-and-White Editorial Portrait */}
        <div className="lg:col-span-5 space-y-8">
          <div>
            <p className="text-xs font-mono-tech text-[#5C5C58] dark:text-[#9C9C95]">
              02. About Me
            </p>
            <ScrollKineticHeading
              text="THE PERSON BEHIND THE CODE."
              accentWord="CODE"
              className="mt-3 font-display text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[0.98] text-[#111111] dark:text-[#EAE9E3] headline-balance"
            />
          </div>

          <motion.figure
            style={{ y: prefersReduced ? 0 : portraitY }}
            initial={prefersReduced ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden border border-[var(--border-hairline)] bg-[#F2F1EC] dark:bg-[#151518] will-change-transform"
          >
            <div className="aspect-[3/4] w-full overflow-hidden bg-[#D9D8D2] dark:bg-[#1B1B1E]">
              {!portraitFailed ? (
                <img
                  src={safePortrait}
                  alt={`Black and white editorial studio portrait of ${profile.fullName}`}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => setPortraitFailed(true)}
                  className="h-full w-full object-cover object-top grayscale contrast-[1.06] transition-transform duration-500 hover:scale-[1.03]"
                />
              ) : (
                <div className="flex h-full w-full items-end bg-[#141417] p-8 text-[#EAE9E3]">
                  <div>
                    <p className="font-mono-tech text-xs text-[#345CFF]">{profile.fullName.toUpperCase()}</p>
                    <p className="mt-2 font-display text-2xl font-bold">{profile.roles[0] ?? 'Software Developer'}</p>
                  </div>
                </div>
              )}
            </div>
            <figcaption className="flex items-center justify-between px-4 py-3 text-xs text-[#5C5C58] dark:text-[#9C9C95] border-t border-[var(--border-hairline)]">
              <span>{profile.fullName} · {profile.location}</span>
              <span className="font-mono-tech">TYBSc IT</span>
            </figcaption>
          </motion.figure>
        </div>

        {/* Right Column: Narrative, Education, and Staggered Engineering Qualities */}
        <div className="lg:col-span-7 lg:pt-8 space-y-12">
          <motion.div
            initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="text-xl sm:text-2xl md:text-3xl font-medium leading-[1.38] text-[#111111] dark:text-[#EAE9E3]">
              <WaveWordLine text={profile.aboutBio} />
            </p>
            <p className="mt-6 text-base text-[#5C5C58] dark:text-[#9C9C95] leading-relaxed max-w-2xl">
              {profile.aboutSecondary}
            </p>
          </motion.div>

          {/* Education Block */}
          <motion.div
            initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="pt-8 border-t border-[var(--border-hairline)]"
          >
            <p className="text-xs font-mono-tech text-[#345CFF] dark:text-[#5778FF]">
              Education
            </p>
            <div className="mt-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#111111] dark:text-[#EAE9E3]">
                <WaveWordLine text={profile.educationDegree} />
              </h3>
              <span className="font-mono-tech text-xs text-[#5C5C58] dark:text-[#9C9C95]">
                {profile.educationStatus}
              </span>
            </div>
            <p className="mt-1.5 text-sm text-[#5C5C58] dark:text-[#9C9C95]">
              {profile.educationInstitution}
            </p>
          </motion.div>

          {/* Core Engineering Traits */}
          <div className="pt-8 border-t border-[var(--border-hairline)]">
            <p className="text-xs font-mono-tech text-[#5C5C58] dark:text-[#9C9C95] mb-6">
              Engineering Ethos &amp; Interests
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-8">
              {profile.aboutEthos.map((item, idx) => (
                <motion.div
                  key={item.title}
                  initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 0.45,
                    delay: prefersReduced ? 0 : idx * 0.06,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  whileHover={prefersReduced ? undefined : { y: -4 }}
                  className="space-y-2 transition-transform"
                >
                  <h3 className="font-display text-lg font-bold text-[#111111] dark:text-[#EAE9E3]">
                    <WaveWordLine text={item.title} />
                  </h3>
                  <p className="text-sm text-[#5C5C58] dark:text-[#9C9C95] leading-relaxed">
                    {item.detail}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
