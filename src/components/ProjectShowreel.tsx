import { useRef, useState, useEffect, type MouseEvent as ReactMouseEvent } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { type ProjectItem } from '../data/portfolioData';
import { isSafeAssetOrHttpUrl, isSafeHttpUrl } from '../firebase';
import { ScrollKineticHeading, WaveWordLine } from './KineticText';

interface ProjectShowreelProps {
  onSelectProject: (slug: string) => void;
}

export default function ProjectShowreel({ onSelectProject }: ProjectShowreelProps) {
  const { projects } = usePortfolio();
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress: sectionScroll } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const smoothSectionScroll = useSpring(sectionScroll, {
    stiffness: 120,
    damping: 26,
    mass: 0.35,
  });
  const cardWaveEven = useTransform(smoothSectionScroll, [0, 0.5, 1], [18, -8, 14]);
  const cardWaveOdd = useTransform(smoothSectionScroll, [0, 0.5, 1], [-14, 12, -18]);
  const [isDragging, setIsDragging] = useState(false);
  const [dragMoved, setDragMoved] = useState(false);
  const dragStartX = useRef(0);
  const scrollStartLeft = useRef(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const [floatingLabel, setFloatingLabel] = useState<{
    visible: boolean;
    x: number;
    y: number;
    title: string;
  }>({ visible: false, x: 0, y: 0, title: '' });

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    const onScroll = () => {
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 0) {
        setScrollProgress(0);
        return;
      }
      const ratio = el.scrollLeft / maxScroll;
      setScrollProgress(ratio);
      const approxIdx = Math.min(
        Math.max(0, projects.length - 1),
        Math.max(0, Math.round(ratio * Math.max(0, projects.length - 1))),
      );
      setActiveIndex(approxIdx);
    };

    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, [projects.length]);

  const handleMouseDown = (e: ReactMouseEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el) return;
    setIsDragging(true);
    setDragMoved(false);
    dragStartX.current = e.pageX - el.offsetLeft;
    scrollStartLeft.current = el.scrollLeft;
  };

  const handleMouseMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const el = trackRef.current;
    if (!el) return;
    const x = e.pageX - el.offsetLeft;
    const walk = x - dragStartX.current;
    if (Math.abs(walk) > 6) {
      setDragMoved(true);
    }
    el.scrollLeft = scrollStartLeft.current - walk * 1.25;
  };

  const stopDragging = () => {
    setIsDragging(false);
  };

  const scrollByCard = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const cardStep = Math.min(el.clientWidth * 0.72, 760);
    el.scrollBy({ left: direction * cardStep, behavior: 'smooth' });
  };

  const handleCardClick = (project: ProjectItem) => {
    if (dragMoved) return;
    onSelectProject(project.slug);
  };

  return (
    <section
      ref={sectionRef}
      id="work"
      className="border-t border-[var(--border-hairline)] py-16 sm:py-20 md:py-28 overflow-x-clip"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-12">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 md:pb-14">
          <div>
            <p className="text-xs font-medium tracking-wide text-[#5C5C58] dark:text-[#9C9C95]">
              01. Selected Works · 2024 — 2026
            </p>
            <ScrollKineticHeading
              text="Projects built for clarity, scale & craft."
              accentWord="craft"
              className="mt-3 font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-[#111111] dark:text-[#EAE9E3] headline-balance"
            />
          </div>

          {/* Desktop Gallery Controls */}
          <div className="hidden lg:flex items-center gap-4 shrink-0">
            <span className="font-mono-tech text-xs text-[#5C5C58] dark:text-[#9C9C95] tabular-nums mr-2">
              {String(Math.min(activeIndex + 1, Math.max(1, projects.length))).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
            </span>
            <motion.button
              type="button"
              whileTap={prefersReduced ? undefined : { scale: 0.94 }}
              onClick={() => scrollByCard(-1)}
              aria-label="Previous project"
              className="inline-flex items-center justify-center h-11 w-11 border border-[var(--border-hairline)] text-[#111111] dark:text-[#EAE9E3] hover:border-[#345CFF] hover:text-[#345CFF] transition-colors"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </motion.button>
            <motion.button
              type="button"
              whileTap={prefersReduced ? undefined : { scale: 0.94 }}
              onClick={() => scrollByCard(1)}
              aria-label="Next project"
              className="inline-flex items-center justify-center h-11 w-11 border border-[var(--border-hairline)] text-[#111111] dark:text-[#EAE9E3] hover:border-[#345CFF] hover:text-[#345CFF] transition-colors"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </motion.button>
          </div>
        </div>
      </div>

      {/* Desktop Horizontal Drag-to-Scroll Showreel */}
      <div className="relative hidden lg:block">
        <div
          ref={trackRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={stopDragging}
          onMouseLeave={() => {
            stopDragging();
            setFloatingLabel((prev) => ({ ...prev, visible: false }));
          }}
          data-cursor="Drag"
          className={`flex gap-10 overflow-x-auto px-12 pb-8 select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {projects.map((project, idx) => {
            const imgFailed = failedImages[project.id];
            const safeImg = isSafeAssetOrHttpUrl(project.image) ? project.image : '';
            const safeLive = isSafeHttpUrl(project.liveUrl) ? project.liveUrl : undefined;
            return (
              <motion.article
                key={project.id}
                style={{
                  y: prefersReduced ? 0 : idx % 2 === 0 ? cardWaveEven : cardWaveOdd,
                }}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.55,
                  delay: prefersReduced ? 0 : idx * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileHover={prefersReduced ? undefined : { y: -8 }}
                onClick={() => handleCardClick(project)}
                onMouseMove={(e) => {
                  setFloatingLabel({
                    visible: true,
                    x: e.clientX,
                    y: e.clientY,
                    title: `View ${project.shortTitle}`,
                  });
                }}
                onMouseLeave={() =>
                  setFloatingLabel((prev) => ({ ...prev, visible: false }))
                }
                data-cursor="View"
                className="group w-[68vw] max-w-[820px] shrink-0 flex flex-col"
              >
                {/* Project Metadata Row */}
                <div className="flex items-center justify-between gap-4 pb-3 border-b border-[var(--border-hairline)] text-xs text-[#5C5C58] dark:text-[#9C9C95]">
                  <div className="flex items-center gap-3">
                    <span className="font-mono-tech font-medium text-[#111111] dark:text-[#EAE9E3]">
                      {project.index}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{project.category}</span>
                  </div>
                  <span className="font-mono-tech tabular-nums">{project.year}</span>
                </div>

                {/* Large 16:9 Editorial Visual */}
                <div className="relative mt-4 aspect-[16/9] w-full overflow-hidden bg-[#1A1A1D]">
                  {!imgFailed && safeImg ? (
                    <img
                      src={safeImg}
                      alt={project.imageAlt}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      draggable={false}
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [project.id]: true }))
                      }
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col justify-between bg-[#141417] p-8 text-[#EAE9E3]">
                      <span className="font-mono-tech text-xs text-[#345CFF]">
                        {project.index} · {project.category}
                      </span>
                      <span className="font-display text-3xl font-bold">{project.title}</span>
                    </div>
                  )}
                </div>

                {/* Bottom Title & Stack */}
                <div className="mt-5 flex items-start justify-between gap-6">
                  <div>
                    <h3 className="font-display text-2xl xl:text-3xl font-bold tracking-tight text-[#111111] dark:text-[#EAE9E3] group-hover:text-[#345CFF] dark:group-hover:text-[#5778FF] transition-all duration-200">
                      <WaveWordLine text={project.title} />
                    </h3>
                    <p className="mt-2 text-sm text-[#5C5C58] dark:text-[#9C9C95] max-w-xl leading-relaxed">
                      {project.summary}
                    </p>
                    <p className="mt-3 font-mono-tech text-xs text-[#5C5C58] dark:text-[#9C9C95]">
                      {project.stack.join(' · ')}
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectProject(project.slug);
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#111111] dark:text-[#EAE9E3] group-hover:text-[#345CFF] transition-colors whitespace-nowrap py-1.5"
                    >
                      <span>View Case Study</span>
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                    </button>
                    {safeLive && (
                      <a
                        href={safeLive}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-[11px] font-mono-tech text-[#345CFF] dark:text-[#5778FF] hover:underline underline-offset-4 whitespace-nowrap"
                      >
                        Live Site ↗
                      </a>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Floating Project Label (Desktop Hover) */}
        {floatingLabel.visible && !isDragging && (
          <div
            aria-hidden="true"
            className="fixed z-50 pointer-events-none hidden xl:flex items-center gap-2 bg-[#111111] text-[#EAE9E3] px-3.5 py-1.5 text-[11px] font-medium tracking-wide shadow-md"
            style={{
              left: floatingLabel.x + 18,
              top: floatingLabel.y + 18,
            }}
          >
            <span>{floatingLabel.title}</span>
            <span>↗</span>
          </div>
        )}

        {/* Horizontal Progress Indicator */}
        <div className="mx-auto max-w-[1440px] px-12 mt-4 flex items-center justify-between gap-6">
          <div className="h-[1.5px] flex-1 bg-[var(--border-hairline)] overflow-hidden">
            <div
              className="h-full bg-[#345CFF] transition-transform duration-150 ease-out origin-left"
              style={{
                transform: `scaleX(${Math.max(0.15, scrollProgress)})`,
              }}
            />
          </div>
          <span className="text-xs text-[#5C5C58] dark:text-[#9C9C95] whitespace-nowrap">
            Drag horizontally or use arrows to browse
          </span>
        </div>
      </div>

      {/* Mobile & Tablet Vertical Editorial Stack */}
      <div className="lg:hidden mx-auto max-w-[1440px] px-6 md:px-12 space-y-12 sm:space-y-14">
        {projects.map((project, idx) => {
          const imgFailed = failedImages[project.id];
          const safeImg = isSafeAssetOrHttpUrl(project.image) ? project.image : '';
          const safeLive = isSafeHttpUrl(project.liveUrl) ? project.liveUrl : undefined;
          return (
            <motion.article
              key={project.id}
              initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="group flex flex-col"
            >
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--border-hairline)] text-xs text-[#5C5C58] dark:text-[#9C9C95]">
                <div className="flex items-center gap-2">
                  <span className="font-mono-tech font-medium text-[#111111] dark:text-[#EAE9E3]">
                    {project.index}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{project.category}</span>
                </div>
                <span className="font-mono-tech tabular-nums">{project.year}</span>
              </div>

              <button
                type="button"
                onClick={() => onSelectProject(project.slug)}
                className="mt-4 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#345CFF]"
              >
                <div className="aspect-[16/9] w-full overflow-hidden bg-[#1A1A1D]">
                  {!imgFailed && safeImg ? (
                    <img
                      src={safeImg}
                      alt={project.imageAlt}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [project.id]: true }))
                      }
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-end bg-[#141417] p-6 text-[#EAE9E3]">
                      <span className="font-display text-2xl font-bold">{project.title}</span>
                    </div>
                  )}
                </div>

                <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-[#111111] dark:text-[#EAE9E3]">
                  <WaveWordLine text={project.title} />
                </h3>
                <p className="mt-2 text-sm text-[#5C5C58] dark:text-[#9C9C95] leading-relaxed">
                  {project.summary}
                </p>
                <p className="mt-3 font-mono-tech text-xs text-[#5C5C58] dark:text-[#9C9C95]">
                  {project.stack.join(' · ')}
                </p>
              </button>

              <div className="mt-4 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={() => onSelectProject(project.slug)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#345CFF] dark:text-[#5778FF]"
                >
                  <span>Open Case Study</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
                {safeLive && (
                  <a
                    href={safeLive}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-mono-tech text-[#111111] dark:text-[#EAE9E3] underline underline-offset-4"
                  >
                    Visit Live Site ↗
                  </a>
                )}
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
