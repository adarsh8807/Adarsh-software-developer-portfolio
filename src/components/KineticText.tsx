import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react';
import { soundEngine } from '../utils/soundEngine';

interface CharPhysics {
  x: number;
  y: number;
  vx: number;
  vy: number;
  scale: number;
  rot: number;
  baseX: number;
  baseY: number;
}

interface WaveClickPulse {
  x: number;
  y: number;
  radius: number;
  strength: number;
}

interface WaveSpiderHeadlineProps {
  lines: string[];
  introReady?: boolean;
  className?: string;
  accentLastLine?: boolean;
  align?: 'center' | 'left';
  as?: 'h1' | 'p' | 'div';
}

/**
 * Interactive Display Typography with continuous harmonic wave motion,
 * pointer spider-web magnetic attraction, click shockwave ripples,
 * and per-character tactile audio feedback. Pauses RAF when off-screen.
 */
export function WaveSpiderHeadline({
  lines,
  introReady = true,
  className = '',
  accentLastLine = true,
  align = 'center',
  as = 'h1',
}: WaveSpiderHeadlineProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced) return;
    const container = containerRef.current;
    if (!container) return;

    const chars = charRefs.current;
    const states: CharPhysics[] = chars.map(() => ({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      scale: 1,
      rot: 0,
      baseX: 0,
      baseY: 0,
    }));

    const pointer = { x: -9999, y: -9999, active: false };
    const pulses: WaveClickPulse[] = [];
    let lastScrollY = window.scrollY;
    let scrollEnergy = 0;
    let isVisible = true;
    let rafId = 0;

    const measureCenters = () => {
      for (let i = 0; i < chars.length; i++) {
        const el = chars[i];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        states[i].baseX = rect.left + rect.width * 0.5 - states[i].x;
        states[i].baseY = rect.top + rect.height * 0.5 - states[i].y;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isVisible) return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      measureCenters();
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!isVisible) return;
      const touch = e.touches[0];
      if (!touch) return;
      pointer.x = touch.clientX;
      pointer.y = touch.clientY;
      pointer.active = true;
      measureCenters();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!isVisible) return;
      const rect = container.getBoundingClientRect();
      if (
        e.clientX >= rect.left - 80 &&
        e.clientX <= rect.right + 80 &&
        e.clientY >= rect.top - 80 &&
        e.clientY <= rect.bottom + 80
      ) {
        measureCenters();
        pulses.push({ x: e.clientX, y: e.clientY, radius: 0, strength: 1 });
      }
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onScroll = () => {
      if (!isVisible) return;
      const dy = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      scrollEnergy = Math.max(-18, Math.min(18, scrollEnergy + dy * 0.12));
    };

    const tick = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }

      const t = now * 0.0022;
      scrollEnergy *= 0.9;
      const magnetRadius = 200;
      const scrollZoomBoost = Math.min(0.16, Math.abs(scrollEnergy) * 0.014);

      for (let i = 0; i < chars.length; i++) {
        const el = chars[i];
        const st = states[i];
        if (!el || !st) continue;

        let targetX = Math.cos(t * 0.75 + i * 0.32) * 1.4;
        let targetY =
          Math.sin(t * 1.25 + i * 0.42) * 3.8 +
          Math.sin(i * 0.55 + t * 1.6) * scrollEnergy * 0.45;
        let targetScale =
          1 +
          Math.sin(t * 1.1 + i * 0.35) * 0.015 +
          Math.max(0, Math.sin(t * 1.8 + i * 0.48)) * scrollZoomBoost;
        let targetRot = Math.sin(t * 0.95 + i * 0.4) * 0.9;

        if (pointer.active) {
          const dx = pointer.x - st.baseX;
          const dy = pointer.y - st.baseY;
          const dist = Math.hypot(dx, dy);

          if (dist < magnetRadius) {
            const norm = 1 - dist / magnetRadius;
            const eased = norm * norm;
            const ripple = Math.sin(dist * 0.06 - t * 3.2) * 5.5 * norm;
            targetX += dx * 0.22 * eased;
            targetY += dy * 0.22 * eased - 10 * eased + ripple;
            targetScale += 0.34 * eased;
            targetRot += (dx / magnetRadius) * 8 * norm;
          }
        }

        for (let p = 0; p < pulses.length; p++) {
          const pulse = pulses[p];
          const pdx = st.baseX - pulse.x;
          const pdy = st.baseY - pulse.y;
          const pdist = Math.hypot(pdx, pdy);
          const diff = Math.abs(pdist - pulse.radius);
          if (diff < 85 && pdist > 1) {
            const waveForce = (1 - diff / 85) * 18 * pulse.strength;
            targetX += (pdx / pdist) * waveForce * 0.55;
            targetY -= waveForce;
            targetScale += 0.1 * (1 - diff / 85) * pulse.strength;
          }
        }

        st.vx = (st.vx + (targetX - st.x) * 0.16) * 0.74;
        st.vy = (st.vy + (targetY - st.y) * 0.16) * 0.74;
        st.x += st.vx;
        st.y += st.vy;
        st.scale += (targetScale - st.scale) * 0.18;
        st.rot += (targetRot - st.rot) * 0.18;

        el.style.transform = `translate3d(${st.x.toFixed(2)}px, ${st.y.toFixed(2)}px, 0) scale(${st.scale.toFixed(3)}) rotate(${st.rot.toFixed(2)}deg)`;
      }

      for (let p = pulses.length - 1; p >= 0; p--) {
        pulses[p].radius += 14;
        pulses[p].strength *= 0.94;
        if (pulses[p].strength < 0.03) {
          pulses.splice(p, 1);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? true;
        isVisible = visible;
        if (visible && !rafId) {
          measureCenters();
          rafId = requestAnimationFrame(tick);
        }
      },
      { threshold: 0.01 },
    );
    observer.observe(container);

    measureCenters();
    window.addEventListener('resize', measureCenters);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);

    rafId = requestAnimationFrame(tick);

    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', measureCenters);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('mouseleave', onPointerLeave);
    };
  }, [prefersReduced]);

  let globalCharCursor = 0;
  const Tag = as;

  return (
    <div ref={containerRef} className="w-full">
      <Tag className={className}>
        {lines.map((line, lineIdx) => {
          const words = line.split(' ');
          const isBlueLine = accentLastLine && lineIdx === lines.length - 1;
          return (
            <span
              key={line}
              className={`flex flex-wrap ${
                align === 'left' ? 'justify-start' : 'justify-center'
              } gap-x-[0.26em] overflow-visible py-[0.03em]`}
            >
              {words.map((word, wordIdx) => {
                const wordChars = word.split('');
                return (
                  <motion.span
                    key={`${word}-${wordIdx}`}
                    initial={
                      prefersReduced ? { y: 0, opacity: 1 } : { y: 36, opacity: 0 }
                    }
                    animate={
                      introReady || prefersReduced
                        ? { y: 0, opacity: 1 }
                        : { y: 36, opacity: 0 }
                    }
                    transition={{
                      duration: 0.65,
                      delay: prefersReduced ? 0 : 0.055 * lineIdx + 0.04 * wordIdx,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className={`inline-flex whitespace-nowrap ${
                      isBlueLine ? 'text-[#345CFF] dark:text-[#5778FF]' : ''
                    }`}
                  >
                    {wordChars.map((char, cIdx) => {
                      const charIndex = globalCharCursor++;
                      return (
                        <span
                          key={`${char}-${cIdx}`}
                          ref={(el) => {
                            charRefs.current[charIndex] = el;
                          }}
                          data-sound-word={charIndex}
                          onMouseEnter={() => soundEngine.playWordHover(charIndex)}
                          onTouchStart={() => {
                            soundEngine.unlock();
                            soundEngine.playWordHover(charIndex);
                          }}
                          onClick={() => {
                            soundEngine.unlock();
                            soundEngine.playClick();
                          }}
                          className={`inline-block cursor-pointer will-change-transform transition-colors duration-150 ${
                            isBlueLine
                              ? 'hover:text-[#111111] dark:hover:text-[#EAE9E3]'
                              : 'hover:text-[#345CFF] dark:hover:text-[#5778FF]'
                          }`}
                        >
                          {char}
                        </span>
                      );
                    })}
                  </motion.span>
                );
              })}
            </span>
          );
        })}
      </Tag>
    </div>
  );
}

interface ScrollKineticHeadingProps {
  text: string;
  accentWord?: string;
  className?: string;
  as?: 'h1' | 'h2' | 'h3';
}

/**
 * Section heading with scroll-linked kinetic drift, wave oscillation,
 * magnetic spider-hover spring response, and tactile word sounds.
 * Pauses RAF automatically when off-screen.
 */
export function ScrollKineticHeading({
  text,
  accentWord,
  className = '',
  as = 'h2',
}: ScrollKineticHeadingProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 95%', 'end 10%'],
  });

  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    stiffness: 180,
    damping: 30,
    mass: 0.4,
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 24,
    mass: 0.35,
  });

  const shiftEven = useTransform(smoothProgress, [0, 1], [-10, 10]);
  const shiftOdd = useTransform(smoothProgress, [0, 1], [10, -10]);
  const velocitySkew = useTransform(smoothVelocity, [-1800, 0, 1800], [-3.8, 0, 3.8]);

  const words = text.split(' ');
  const HeadingTag = as;

  useEffect(() => {
    if (prefersReduced) return;
    const container = containerRef.current;
    if (!container) return;

    const states = words.map(() => ({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      rot: 0,
      scale: 1,
      bx: 0,
      by: 0,
    }));
    const pointer = { x: -9999, y: -9999, active: false };
    let rafId = 0;
    let isHovered = false;
    let isVisible = false;
    let lastScrollY = window.scrollY;
    let scrollPulse = 0;

    const measure = () => {
      for (let i = 0; i < words.length; i++) {
        const el = wordRefs.current[i];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        states[i].bx = rect.left + rect.width * 0.5 - states[i].x;
        states[i].by = rect.top + rect.height * 0.5 - states[i].y;
      }
    };

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      isHovered = true;
      measure();
    };

    const onLeave = () => {
      pointer.active = false;
      isHovered = false;
    };

    const onScroll = () => {
      if (!isVisible) return;
      const dy = Math.abs(window.scrollY - lastScrollY);
      lastScrollY = window.scrollY;
      scrollPulse = Math.min(0.16, scrollPulse + dy * 0.0018);
    };

    const loop = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      const t = now * 0.0025;
      scrollPulse *= 0.91;

      for (let i = 0; i < words.length; i++) {
        const el = wordRefs.current[i];
        const st = states[i];
        if (!el || !st) continue;

        let tx = 0;
        let ty = Math.sin(t + i * 0.65) * 2.5;
        let trot = Math.cos(t * 0.8 + i * 0.5) * 0.6;
        let tscale = 1 + Math.max(0, Math.sin(t * 1.4 + i * 0.7)) * scrollPulse;

        if (isHovered && pointer.active) {
          const dx = pointer.x - st.bx;
          const dy = pointer.y - st.by;
          const dist = Math.hypot(dx, dy);
          if (dist < 195) {
            const norm = 1 - dist / 195;
            const eased = norm * norm;
            tx += dx * 0.12 * eased;
            ty += dy * 0.12 * eased - 5 * eased;
            trot += (dx / 195) * 3.5 * norm;
            tscale += 0.24 * eased;
          }
        }

        st.vx = (st.vx + (tx - st.x) * 0.18) * 0.72;
        st.vy = (st.vy + (ty - st.y) * 0.18) * 0.72;
        st.x += st.vx;
        st.y += st.vy;
        st.rot += (trot - st.rot) * 0.2;
        st.scale += (tscale - st.scale) * 0.22;

        el.style.transform = `translate3d(${st.x.toFixed(2)}px, ${st.y.toFixed(2)}px, 0) scale(${st.scale.toFixed(3)}) rotate(${st.rot.toFixed(2)}deg)`;
      }

      rafId = requestAnimationFrame(loop);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? false;
        isVisible = visible;
        if (visible && !rafId) {
          measure();
          rafId = requestAnimationFrame(loop);
        }
      },
      { threshold: 0.01 },
    );
    observer.observe(container);

    container.addEventListener('pointermove', onMove, { passive: true });
    container.addEventListener('pointerleave', onLeave);
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
      container.removeEventListener('pointermove', onMove);
      container.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('scroll', onScroll);
    };
  }, [prefersReduced, words.length]);

  return (
    <div ref={containerRef} className="overflow-visible">
      <HeadingTag className={className}>
        <motion.span
          style={{ skewX: prefersReduced ? 0 : velocitySkew }}
          className="inline-flex flex-wrap gap-x-[0.26em] gap-y-[0.06em] will-change-transform"
        >
          {words.map((word, index) => {
            const isAccent =
              accentWord &&
              word.toLowerCase().replace(/[^a-z0-9]/g, '') ===
                accentWord.toLowerCase().replace(/[^a-z0-9]/g, '');

            return (
              <span
                key={`${word}-${index}`}
                className="inline-block overflow-visible px-[0.04em] py-[0.04em]"
              >
                <motion.span
                  style={{
                    x: prefersReduced ? 0 : index % 2 === 0 ? shiftEven : shiftOdd,
                  }}
                  className="inline-block will-change-transform"
                >
                  <motion.span
                    ref={(el) => {
                      wordRefs.current[index] = el;
                    }}
                    data-sound-word={index}
                    onMouseEnter={() => soundEngine.playWordHover(index)}
                    onTouchStart={() => {
                      soundEngine.unlock();
                      soundEngine.playWordHover(index);
                    }}
                    onClick={() => {
                      soundEngine.unlock();
                      soundEngine.playClick();
                    }}
                    initial={
                      prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }
                    }
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.35 }}
                    transition={{
                      duration: 0.55,
                      delay: prefersReduced ? 0 : index * 0.045,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className={`inline-block cursor-pointer will-change-transform transition-colors duration-150 hover:text-[#345CFF] dark:hover:text-[#5778FF] ${
                      isAccent ? 'text-[#345CFF] dark:text-[#5778FF]' : ''
                    }`}
                  >
                    {word}
                  </motion.span>
                </motion.span>
              </span>
            );
          })}
        </motion.span>
      </HeadingTag>
    </div>
  );
}

interface WaveWordLineProps {
  text: string;
  className?: string;
}

/**
 * Lightweight interactive wave-words line for card titles, subheadings, and editorial paragraphs.
 * Triggers word-by-word wave entrance + hover lift & tactile audio per word.
 */
export function WaveWordLine({ text, className = '' }: WaveWordLineProps) {
  const prefersReduced = useReducedMotion();
  const words = text.split(' ');

  return (
    <span className={`inline-flex flex-wrap gap-x-[0.26em] ${className}`}>
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          data-sound-word={200 + idx}
          onMouseEnter={() => soundEngine.playWordHover(idx)}
          onTouchStart={() => {
            soundEngine.unlock();
            soundEngine.playWordHover(idx);
          }}
          onClick={() => {
            soundEngine.unlock();
            soundEngine.playClick();
          }}
          initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{
            duration: 0.42,
            delay: prefersReduced ? 0 : Math.min(idx * 0.025, 0.35),
            ease: [0.16, 1, 0.3, 1],
          }}
          whileHover={
            prefersReduced
              ? undefined
              : {
                  y: -4,
                  scale: 1.18,
                  transition: { duration: 0.16, ease: [0.16, 1, 0.3, 1] },
                }
          }
          whileTap={prefersReduced ? undefined : { scale: 1.08 }}
          className="inline-block origin-center cursor-pointer transition-colors duration-150 hover:text-[#345CFF] dark:hover:text-[#5778FF]"
        >
          {word}
        </motion.span>
      ))}
    </span>
  );
}

interface TypingLineProps {
  phrases: string[];
  className?: string;
}

/**
 * Clean editorial typing line cycling smoothly through developer capabilities.
 */
export function TypingLine({ phrases, className = '' }: TypingLineProps) {
  const prefersReduced = useReducedMotion();
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [charCount, setCharCount] = useState(phrases[0]?.length ?? 0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (prefersReduced || phrases.length === 0) return;

    const currentPhrase = phrases[phraseIdx];
    let timeoutId: number;

    if (!deleting && charCount < currentPhrase.length) {
      timeoutId = window.setTimeout(() => setCharCount((c) => c + 1), 42);
    } else if (!deleting && charCount === currentPhrase.length) {
      timeoutId = window.setTimeout(() => setDeleting(true), 2100);
    } else if (deleting && charCount > 0) {
      timeoutId = window.setTimeout(() => setCharCount((c) => c - 1), 22);
    } else {
      setDeleting(false);
      setPhraseIdx((idx) => (idx + 1) % phrases.length);
    }

    return () => window.clearTimeout(timeoutId);
  }, [charCount, deleting, phraseIdx, phrases, prefersReduced]);

  const displayText = prefersReduced
    ? phrases[0]
    : phrases[phraseIdx].slice(0, charCount);

  return (
    <span className={`inline-flex items-center ${className}`}>
      <span>{displayText}</span>
      {!prefersReduced && (
        <span
          aria-hidden="true"
          className="ml-1 inline-block h-[1.05em] w-[2px] bg-[#345CFF] dark:bg-[#5778FF]"
        />
      )}
    </span>
  );
}
