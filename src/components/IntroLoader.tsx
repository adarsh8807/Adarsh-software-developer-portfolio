import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface IntroLoaderProps {
  onComplete: () => void;
}

export default function IntroLoader({ onComplete }: IntroLoaderProps) {
  const [progress, setProgress] = useState(0);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      onComplete();
      return;
    }

    let rafId = 0;
    const duration = 950;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(eased * 100);
      setProgress(val);

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          setClosing(true);
          setTimeout(onComplete, 480);
        }, 120);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onComplete]);

  const handleSkip = () => {
    setClosing(true);
    setTimeout(onComplete, 260);
  };

  return (
    <AnimatePresence>
      {!closing && (
        <motion.div
          initial={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[100] flex flex-col justify-between bg-[#111111] text-[#EAE9E3] px-6 py-8 md:px-12 md:py-10"
          role="dialog"
          aria-label="Portfolio loading screen"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono-tech text-xs tracking-wider text-[#9C9C95]">
              ADARSH PANDEY · PORTFOLIO
            </span>
            <button
              type="button"
              onClick={handleSkip}
              className="text-xs font-medium tracking-wide text-[#EAE9E3]/70 hover:text-white underline underline-offset-4 transition-colors min-h-[40px] px-2"
            >
              Skip Intro
            </button>
          </div>

          <div className="my-auto">
            <div className="overflow-hidden">
              <motion.p
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="font-display text-4xl sm:text-7xl md:text-8xl font-bold tracking-tight"
              >
                ADARSH.DEV<sup className="text-xl sm:text-2xl font-medium ml-1 text-[#345CFF]">®</sup>
              </motion.p>
            </div>
            <div className="mt-6 h-[1px] w-full bg-white/15 overflow-hidden">
              <div
                className="h-full bg-[#345CFF] transition-transform duration-75 ease-out origin-left"
                style={{ transform: `scaleX(${progress / 100})` }}
              />
            </div>
          </div>

          <div className="flex items-end justify-between">
            <span className="text-xs text-[#9C9C95]">
              Software · Full Stack · AI / ML
            </span>
            <span className="font-mono-tech text-4xl sm:text-6xl font-medium tabular-nums tracking-tight">
              {String(progress).padStart(3, '0')}%
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
