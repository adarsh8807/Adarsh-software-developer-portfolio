import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import Lenis from 'lenis';
import { PortfolioProvider, usePortfolio, type ProjectRecord } from './context/PortfolioContext';
import ErrorBoundary from './components/ErrorBoundary';
import CustomCursor from './components/CustomCursor';
import IntroLoader from './components/IntroLoader';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import ProjectShowreel from './components/ProjectShowreel';
import AboutSection from './components/AboutSection';
import TechnicalExpertise from './components/TechnicalExpertise';
import ExperienceTimeline from './components/ExperienceTimeline';
import ContactSection from './components/ContactSection';
import ProjectDetailView from './components/ProjectDetailView';
import AdminPanel from './components/AdminPanel';
import Footer from './components/Footer';
import SeoHead from './components/SeoHead';
import { soundEngine } from './utils/soundEngine';

function isAdminLocation(): boolean {
  const path = window.location.pathname.replace(/\/$/, '');
  return path === '/admin' || window.location.hash === '#admin';
}

function getSlugFromLocation(projects: ProjectRecord[]): string | null {
  const path = window.location.pathname;
  if (path.startsWith('/projects/')) {
    const slug = path.replace('/projects/', '').replace(/\/$/, '');
    if (projects.some((p) => p.slug === slug)) {
      return slug;
    }
  }
  return null;
}

function AppContent() {
  const { projects } = usePortfolio();
  const [adminMode, setAdminMode] = useState<boolean>(() => isAdminLocation());
  const [introDone, setIntroDone] = useState<boolean>(() => isAdminLocation());
  const [activeSlug, setActiveSlug] = useState<string | null>(() =>
    getSlugFromLocation(projects),
  );
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = window.localStorage.getItem('adarsh-theme');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore storage failure
    }
    return 'light';
  });
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => soundEngine.isEnabled());
  const [isDownloadingResume, setIsDownloadingResume] = useState(false);

  const lenisRef = useRef<Lenis | null>(null);
  const lastScrollSoundY = useRef<number>(0);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem('adarsh-theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Keep activeSlug synchronized when live Firestore projects load
  useEffect(() => {
    setActiveSlug(getSlugFromLocation(projects));
  }, [projects]);

  const openAdmin = useCallback(() => {
    setAdminMode(true);
    setIntroDone(true);
    setActiveSlug(null);
    window.history.pushState({}, '', '/admin');
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0 });
    }
  }, []);

  const closeAdmin = useCallback(() => {
    setAdminMode(false);
    window.history.pushState({}, '', '/');
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0 });
    }
  }, []);

  // Hidden keyboard shortcut: Ctrl+Shift+A / Cmd+Shift+A
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        if (adminMode) {
          closeAdmin();
        } else {
          openAdmin();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [adminMode, closeAdmin, openAdmin]);

  // Global tactile audio unlock, interactive click/touch/hover sounds, and scroll detent pulses
  useEffect(() => {
    const isTextOrInteractive = (target: HTMLElement): boolean => {
      if (target.closest('button, a, [role="button"], [role="tab"], [data-sound-word]')) {
        return true;
      }
      const textTags = new Set([
        'H1',
        'H2',
        'H3',
        'H4',
        'P',
        'SPAN',
        'LI',
        'DT',
        'DD',
        'LABEL',
        'STRONG',
        'EM',
        'SMALL',
      ]);
      if (textTags.has(target.tagName) && (target.textContent?.trim().length ?? 0) > 0) {
        return true;
      }
      return false;
    };

    const handleUnlock = () => {
      soundEngine.unlock();
    };

    const handleGlobalClick = (e: MouseEvent) => {
      soundEngine.unlock();
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('[data-sound-word]')) return;
      if (isTextOrInteractive(target)) {
        soundEngine.playClick();
      }
    };

    const handleGlobalTouchStart = (e: TouchEvent) => {
      soundEngine.unlock();
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('[data-sound-word]')) return;
      if (isTextOrInteractive(target)) {
        const seed = (target.textContent?.trim().length ?? 0) + target.tagName.charCodeAt(0);
        soundEngine.playWordHover(seed);
      }
    };

    const handleGlobalHover = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('[data-sound-word]')) return;
      if (
        target.closest(
          'header nav button, footer nav button, footer a, h1, h2, h3, [data-cursor="Case Study"], [data-cursor="Explore"]',
        )
      ) {
        const seed = (target.textContent?.trim().length ?? 0) + target.tagName.charCodeAt(0);
        soundEngine.playWordHover(seed);
      }
    };

    const handleScrollAudio = () => {
      const currentY = window.scrollY;
      const delta = Math.abs(currentY - lastScrollSoundY.current);
      if (delta >= 100) {
        lastScrollSoundY.current = currentY;
        soundEngine.playScrollTick(Math.min(1, delta / 360));
      }
    };

    window.addEventListener('pointerdown', handleUnlock, { passive: true });
    window.addEventListener('keydown', handleUnlock, { passive: true });
    window.addEventListener('touchstart', handleGlobalTouchStart, { passive: true });
    window.addEventListener('click', handleGlobalClick);
    window.addEventListener('mouseover', handleGlobalHover, { passive: true });
    window.addEventListener('scroll', handleScrollAudio, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', handleUnlock);
      window.removeEventListener('keydown', handleUnlock);
      window.removeEventListener('touchstart', handleGlobalTouchStart);
      window.removeEventListener('click', handleGlobalClick);
      window.removeEventListener('mouseover', handleGlobalHover);
      window.removeEventListener('scroll', handleScrollAudio);
    };
  }, []);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || adminMode) return;

    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [adminMode]);

  useEffect(() => {
    const onPopState = () => {
      const isAdmin = isAdminLocation();
      setAdminMode(isAdmin);
      if (isAdmin) setIntroDone(true);
      setActiveSlug(isAdmin ? null : getSlugFromLocation(projects));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [projects]);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEngine.setEnabled(next);
      return next;
    });
  }, []);

  const scrollToSection = useCallback(
    (sectionId: string) => {
      const performScroll = () => {
        if (sectionId === 'top') {
          if (lenisRef.current) {
            lenisRef.current.scrollTo(0, { duration: 1.25 });
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
          return;
        }
        const target = document.getElementById(sectionId);
        if (target) {
          if (lenisRef.current) {
            lenisRef.current.scrollTo(target, { offset: -72, duration: 1.2 });
          } else {
            target.scrollIntoView({ behavior: 'smooth' });
          }
        }
      };

      if (adminMode) {
        setAdminMode(false);
      }

      if (activeSlug !== null || adminMode) {
        setActiveSlug(null);
        window.history.pushState({}, '', '/');
        setTimeout(performScroll, 120);
      } else {
        performScroll();
      }
    },
    [activeSlug, adminMode],
  );

  const openProjectDetail = useCallback((slug: string) => {
    soundEngine.playTransition();
    setAdminMode(false);
    setActiveSlug(slug);
    window.history.pushState({}, '', `/projects/${slug}`);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0 });
    }
  }, []);

  const closeProjectDetail = useCallback(() => {
    soundEngine.playTransition();
    setActiveSlug(null);
    window.history.pushState({}, '', '/');
    setTimeout(() => {
      const workEl = document.getElementById('work');
      if (workEl) {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(workEl, { offset: -72, immediate: true });
        } else {
          workEl.scrollIntoView();
        }
      }
    }, 60);
  }, []);

  const handleDownloadResume = useCallback(async () => {
    if (isDownloadingResume) return;
    setIsDownloadingResume(true);
    try {
      const response = await fetch('/api/resume');
      if (!response.ok) throw new Error('Resume fetch failed');
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'Adarsh_Pandey_Resume_2026.pdf';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
      const link = document.createElement('a');
      link.href = '/api/resume';
      link.download = 'Adarsh_Pandey_Resume_2026.pdf';
      document.body.appendChild(link);
      link.click();
      link.remove();
    } finally {
      setIsDownloadingResume(false);
    }
  }, [isDownloadingResume]);

  const activeProject = activeSlug
    ? projects.find((p) => p.slug === activeSlug) ?? null
    : null;

  if (adminMode) {
    return (
      <div className="relative min-h-screen bg-[#EAE9E3] text-[#111111] dark:bg-[#0D0D0F] dark:text-[#EAE9E3] transition-colors duration-200">
        <AdminPanel onExit={closeAdmin} />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#EAE9E3] text-[#111111] dark:bg-[#0D0D0F] dark:text-[#EAE9E3] transition-colors duration-200">
      <SeoHead activeProject={activeProject} />
      <CustomCursor />
      {!introDone && !adminMode && <IntroLoader onComplete={() => setIntroDone(true)} />}

      <Header
        onNavigateSection={scrollToSection}
        onDownloadResume={handleDownloadResume}
        isDownloadingResume={isDownloadingResume}
      />

      <AnimatePresence mode="wait">
        {activeProject ? (
          <ProjectDetailView
            key={activeProject.slug}
            project={activeProject}
            onBack={closeProjectDetail}
            onSelectProject={openProjectDetail}
          />
        ) : (
          <main key="homepage" className="relative z-10">
            <HeroSection
              introReady={introDone}
              theme={theme}
              onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              soundEnabled={soundEnabled}
              onToggleSound={handleToggleSound}
              onExploreWork={() => scrollToSection('work')}
              onContact={() => scrollToSection('contact')}
            />
            <ProjectShowreel onSelectProject={openProjectDetail} />
            <AboutSection />
            <TechnicalExpertise />
            <ExperienceTimeline />
            <ContactSection
              onDownloadResume={handleDownloadResume}
              isDownloadingResume={isDownloadingResume}
            />
          </main>
        )}
      </AnimatePresence>

      <Footer
        onNavigateSection={scrollToSection}
        onBackToTop={() => scrollToSection('top')}
        onSecretAdminTrigger={openAdmin}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PortfolioProvider>
        <AppContent />
      </PortfolioProvider>
    </ErrorBoundary>
  );
}
