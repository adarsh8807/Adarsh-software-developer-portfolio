import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight, ExternalLink } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { type ProjectItem } from '../data/portfolioData';
import { isSafeAssetOrHttpUrl, isSafeHttpUrl } from '../firebase';
import { ScrollKineticHeading, WaveSpiderHeadline, WaveWordLine } from './KineticText';

interface ProjectDetailViewProps {
  project: ProjectItem;
  onBack: () => void;
  onSelectProject: (slug: string) => void;
}

export default function ProjectDetailView({
  project,
  onBack,
  onSelectProject,
}: ProjectDetailViewProps) {
  const { projects } = usePortfolio();
  const [imgFailed, setImgFailed] = useState(false);
  const currentIdx = Math.max(
    0,
    projects.findIndex((p) => p.slug === project.slug),
  );
  const prevProject = projects[(currentIdx - 1 + projects.length) % projects.length] ?? project;
  const nextProject = projects[(currentIdx + 1) % projects.length] ?? project;
  const safeGithub = isSafeHttpUrl(project.githubUrl)
    ? project.githubUrl
    : 'https://github.com/adarshpandey-dev';
  const safeLive = isSafeHttpUrl(project.liveUrl) ? project.liveUrl : undefined;
  const safeImg = isSafeAssetOrHttpUrl(project.image) ? project.image : '';

  return (
    <motion.main
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 mx-auto max-w-[1440px] px-6 py-12 md:px-12 md:py-20"
    >
      {/* Top Breadcrumb Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-[var(--border-hairline)]">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#111111] dark:text-[#EAE9E3] hover:text-[#345CFF] transition-colors min-h-[40px]"
          data-cursor="Back"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to All Work</span>
        </button>

        <div className="flex items-center gap-3 text-xs font-mono-tech text-[#5C5C58] dark:text-[#9C9C95]">
          <span>CASE STUDY {project.index}</span>
          <span aria-hidden="true">·</span>
          <span>{project.year}</span>
        </div>
      </div>

      {/* Hero Title & Metadata */}
      <header className="pt-10 md:pt-14 pb-12">
        <p className="text-xs font-medium tracking-wide text-[#345CFF] dark:text-[#5778FF]">
          {project.category} · {project.role}
        </p>
        <div className="mt-4">
          <WaveSpiderHeadline
            lines={[project.title]}
            accentLastLine={false}
            align="left"
            className="font-display text-3xl sm:text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.02] text-[#111111] dark:text-[#EAE9E3] headline-balance"
          />
        </div>
        <p className="mt-6 text-lg sm:text-xl text-[#5C5C58] dark:text-[#9C9C95] max-w-3xl leading-relaxed">
          {project.introduction}
        </p>

        {/* Action Links & Metrics Strip */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8 border-t border-[var(--border-hairline)] items-center">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6">
            {project.metrics.map((metric) => (
              <div key={metric.label}>
                <p className="text-xs text-[#5C5C58] dark:text-[#9C9C95]">{metric.label}</p>
                <p className="mt-1 font-display text-lg sm:text-2xl font-bold text-[#111111] dark:text-[#EAE9E3] tabular-nums">
                  {metric.value}
                </p>
              </div>
            ))}
          </div>

          <div className="lg:col-span-5 flex flex-col sm:flex-row flex-wrap lg:justify-end gap-3">
            <a
              href={safeGithub}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border border-[var(--border-hairline)] hover:border-[#111111] dark:hover:border-[#EAE9E3] px-5 py-3 text-xs font-semibold text-[#111111] dark:text-[#EAE9E3] transition-colors min-h-[44px] whitespace-nowrap"
            >
              <span>GitHub Repository</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href={safeLive ?? safeGithub}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#111111] dark:bg-[#EAE9E3] text-[#EAE9E3] dark:text-[#111111] hover:bg-[#345CFF] dark:hover:bg-[#345CFF] dark:hover:text-white px-5 py-3 text-xs font-semibold transition-colors min-h-[44px] whitespace-nowrap"
            >
              <span>{safeLive ? 'Visit Live Website' : 'Live Architecture & Demo'}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      {/* Primary Visual Showcase */}
      <div className="aspect-[16/9] w-full overflow-hidden bg-[#141417]">
        {!imgFailed && safeImg ? (
          <img
            src={safeImg}
            alt={project.imageAlt}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center p-12 text-[#EAE9E3]">
            <p className="font-display text-3xl font-bold">{project.title}</p>
          </div>
        )}
      </div>

      {/* Problem & Solution Split */}
      <section className="mt-16 md:mt-24 grid grid-cols-1 lg:grid-cols-12 gap-10 pb-16 border-b border-[var(--border-hairline)]">
        <div className="lg:col-span-6">
          <p className="text-xs font-mono-tech text-[#5C5C58] dark:text-[#9C9C95]">
            01. Problem Statement
          </p>
          <ScrollKineticHeading
            text="Why this system needed to exist."
            accentWord="exist"
            as="h2"
            className="mt-3 font-display text-2xl sm:text-3xl font-bold text-[#111111] dark:text-[#EAE9E3]"
          />
          <p className="mt-4 text-base text-[#5C5C58] dark:text-[#9C9C95] leading-relaxed">
            <WaveWordLine text={project.problemStatement} />
          </p>
        </div>

        <div className="lg:col-span-6">
          <p className="text-xs font-mono-tech text-[#345CFF] dark:text-[#5778FF]">
            02. Engineered Solution
          </p>
          <ScrollKineticHeading
            text="Architectural direction & execution."
            accentWord="execution"
            as="h2"
            className="mt-3 font-display text-2xl sm:text-3xl font-bold text-[#111111] dark:text-[#EAE9E3]"
          />
          <p className="mt-4 text-base text-[#5C5C58] dark:text-[#9C9C95] leading-relaxed">
            <WaveWordLine text={project.solution} />
          </p>
        </div>
      </section>

      {/* Key Features & Tech Stack */}
      <section className="mt-16 grid grid-cols-1 lg:grid-cols-12 gap-10 pb-16 border-b border-[var(--border-hairline)]">
        <div className="lg:col-span-7">
          <p className="text-xs font-mono-tech text-[#5C5C58] dark:text-[#9C9C95]">
            03. Key Capabilities
          </p>
          <ul className="mt-6 space-y-4">
            {project.keyFeatures.map((feature, i) => (
              <li
                key={feature}
                className="flex items-start gap-4 pb-4 border-b border-[var(--border-hairline)] last:border-b-0"
              >
                <span className="font-mono-tech text-xs text-[#345CFF] dark:text-[#5778FF] pt-1">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="text-base text-[#111111] dark:text-[#EAE9E3] leading-relaxed">
                  {feature}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-5">
          <p className="text-xs font-mono-tech text-[#5C5C58] dark:text-[#9C9C95]">
            04. Technology Stack &amp; Blueprint
          </p>
          <div className="mt-6 bg-[#111111] text-[#EAE9E3] p-6 sm:p-8">
            <p className="text-xs font-mono-tech text-[#9C9C95]">Core Technologies</p>
            <p className="mt-3 font-display text-xl font-semibold leading-snug">
              {project.stack.join(' · ')}
            </p>
            <div className="mt-6 pt-6 border-t border-white/15">
              <p className="text-xs font-mono-tech text-[#5778FF]">System Note</p>
              <p className="mt-2 text-sm text-[#EAE9E3]/85 leading-relaxed">
                {project.architectureHighlight}
              </p>
              <p className="mt-4 text-xs text-[#9C9C95]">{project.liveDemoNote}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Development Process & Challenges */}
      <section className="mt-16 grid grid-cols-1 lg:grid-cols-12 gap-10 pb-16 border-b border-[var(--border-hairline)]">
        <div className="lg:col-span-6">
          <p className="text-xs font-mono-tech text-[#5C5C58] dark:text-[#9C9C95]">
            05. Development Process
          </p>
          <div className="mt-6 space-y-6">
            {project.developmentProcess.map((step) => (
              <div key={step.phase} className="pb-5 border-b border-[var(--border-hairline)]">
                <h3 className="font-display text-lg font-bold text-[#111111] dark:text-[#EAE9E3]">
                  {step.phase}
                </h3>
                <p className="mt-2 text-sm text-[#5C5C58] dark:text-[#9C9C95] leading-relaxed">
                  {step.detail}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6">
          <p className="text-xs font-mono-tech text-[#5C5C58] dark:text-[#9C9C95]">
            06. Challenges &amp; Engineering Learnings
          </p>
          <ul className="mt-6 space-y-4">
            {project.challengesAndLearnings.map((item) => (
              <li
                key={item}
                className="p-5 bg-[#F2F1EC] dark:bg-[#151518] border border-[var(--border-hairline)] text-sm text-[#111111] dark:text-[#EAE9E3] leading-relaxed"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Next / Prev Project Switcher */}
      <nav
        aria-label="Project navigation"
        className="mt-14 grid grid-cols-1 sm:grid-cols-2 gap-6"
      >
        <button
          type="button"
          onClick={() => onSelectProject(prevProject.slug)}
          className="group flex flex-col items-start p-6 border border-[var(--border-hairline)] hover:border-[#345CFF] transition-colors text-left"
        >
          <span className="inline-flex items-center gap-2 text-xs font-mono-tech text-[#5C5C58] dark:text-[#9C9C95]">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Previous Project</span>
          </span>
          <span className="mt-2 font-display text-xl font-bold text-[#111111] dark:text-[#EAE9E3] group-hover:text-[#345CFF] transition-colors">
            {prevProject.title}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectProject(nextProject.slug)}
          className="group flex flex-col items-end p-6 border border-[var(--border-hairline)] hover:border-[#345CFF] transition-colors text-right"
        >
          <span className="inline-flex items-center gap-2 text-xs font-mono-tech text-[#5C5C58] dark:text-[#9C9C95]">
            <span>Next Project</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span className="mt-2 font-display text-xl font-bold text-[#111111] dark:text-[#EAE9E3] group-hover:text-[#345CFF] transition-colors">
            {nextProject.title}
          </span>
        </button>
      </nav>
    </motion.main>
  );
}
