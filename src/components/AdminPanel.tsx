import { useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  Database,
  Edit3,
  Inbox,
  LogOut,
  Mail,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  usePortfolio,
  type ProjectRecord,
  type SkillGroupRecord,
  type TimelineEntryRecord,
} from '../context/PortfolioContext';
import {
  ADMIN_PRIMARY_EMAIL,
  isSafeHttpUrl,
  signInAdminWithGoogle,
  signOutAdmin,
} from '../firebase';
import { type TimelineEntry } from '../data/portfolioData';

type AdminTab = 'inquiries' | 'projects' | 'skills' | 'timeline' | 'profile';

interface AdminPanelProps {
  onExit: () => void;
}

const IMAGE_PRESETS = [
  {
    label: 'CLMS Laptop Showcase',
    url: '/src/assets/images/project_clms_showcase_1796050950819.jpg',
  },
  {
    label: 'KrishiMitra AI Mobile',
    url: '/src/assets/images/project_krishimitra_showcase_1796050951477.jpg',
  },
  {
    label: 'YUGNOVA Desktop Studio',
    url: '/src/assets/images/project_yugnova_showcase_1796050951679.jpg',
  },
  {
    label: 'John Fitness Dark UI',
    url: '/src/assets/images/project_john_fitness_showcase_1796106314896.jpg',
  },
  {
    label: 'EcoConnect Tablet Map',
    url: '/src/assets/images/project_ecoconnect_showcase_1796106315641.jpg',
  },
  {
    label: 'AQI Telemetry Monitor',
    url: '/src/assets/images/project_aqi_showcase_1796106316865.jpg',
  },
];

function splitLines(val: string): string[] {
  return val
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
}

function splitComma(val: string): string[] {
  return val
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export default function AdminPanel({ onExit }: AdminPanelProps) {
  const {
    profile,
    projects,
    skillGroups,
    timelineEntries,
    inquiries,
    dbInitialized,
    user,
    authReady,
    isAdmin,
    seeding,
    seedInitialData,
    saveSiteProfile,
    createProject,
    updateProject,
    deleteProject,
    createSkillGroup,
    updateSkillGroup,
    deleteSkillGroup,
    createTimelineEntry,
    updateTimelineEntry,
    deleteTimelineEntry,
    updateInquiryStatus,
    deleteInquiry,
  } = usePortfolio();

  const [activeTab, setActiveTab] = useState<AdminTab>('inquiries');
  const [authError, setAuthError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);

  // Project Form State
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [pIndex, setPIndex] = useState('07');
  const [pOrder, setPOrder] = useState(7);
  const [pTitle, setPTitle] = useState('');
  const [pShortTitle, setPShortTitle] = useState('');
  const [pSlug, setPSlug] = useState('');
  const [pCategory, setPCategory] = useState('Full Stack Web Application');
  const [pYear, setPYear] = useState('2026');
  const [pRole, setPRole] = useState('Full Stack Developer');
  const [pStack, setPStack] = useState('React, TypeScript, Tailwind CSS');
  const [pSummary, setPSummary] = useState('');
  const [pImage, setPImage] = useState(IMAGE_PRESETS[0].url);
  const [pImageAlt, setPImageAlt] = useState('');
  const [pIntro, setPIntro] = useState('');
  const [pProblem, setPProblem] = useState('');
  const [pSolution, setPSolution] = useState('');
  const [pArch, setPArch] = useState('');
  const [pGithub, setPGithub] = useState('https://github.com/adarshpandey-dev');
  const [pLiveUrl, setPLiveUrl] = useState('');
  const [pLiveNote, setPLiveNote] = useState(
    'Case study and architecture breakdown available.',
  );
  const [pFeatures, setPFeatures] = useState('');
  const [pChallenges, setPChallenges] = useState('');
  const [pProcess, setPProcess] = useState(
    '01. Architecture | Planned schema and modular React interfaces.\n02. Implementation | Built end-to-end features with strict TypeScript.',
  );
  const [pMetrics, setPMetrics] = useState(
    'Stack | Full Stack\nDelivery | Production',
  );

  // Skill Form State
  const [editingSkillId, setEditingSkillId] = useState<string | null>(null);
  const [showSkillForm, setShowSkillForm] = useState(false);
  const [sIndex, setSIndex] = useState('07');
  const [sOrder, setSOrder] = useState(7);
  const [sCategory, setSCategory] = useState('');
  const [sItems, setSItems] = useState('');
  const [sDescription, setSDescription] = useState('');

  // Timeline Form State
  const [editingTimelineId, setEditingTimelineId] = useState<string | null>(null);
  const [showTimelineForm, setShowTimelineForm] = useState(false);
  const [tIndex, setTIndex] = useState('08');
  const [tOrder, setTOrder] = useState(8);
  const [tPeriod, setTPeriod] = useState('2026');
  const [tType, setTType] = useState<TimelineEntry['type']>('Internship');
  const [tTitle, setTTitle] = useState('');
  const [tOrg, setTOrg] = useState('');
  const [tSummary, setTSummary] = useState('');
  const [tDetails, setTDetails] = useState('');
  const [tCredential, setTCredential] = useState('Verified Record');

  // Profile Form State
  const [profBrand, setProfBrand] = useState(profile.brand);
  const [profName, setProfName] = useState(profile.fullName);
  const [profRoles, setProfRoles] = useState(profile.roles.join(', '));
  const [profAvailability, setProfAvailability] = useState(profile.availability);
  const [profLocation, setProfLocation] = useState(profile.location);
  const [profEmail, setProfEmail] = useState(profile.email);
  const [profGithub, setProfGithub] = useState(profile.github);
  const [profLinkedin, setProfLinkedin] = useState(profile.linkedin);
  const [profPortrait, setProfPortrait] = useState(profile.portraitImage);
  const [profHeroLines, setProfHeroLines] = useState(profile.heroLines.join('\n'));
  const [profHeroSubline, setProfHeroSubline] = useState(profile.heroSubline);
  const [profTagline, setProfTagline] = useState(profile.tagline);
  const [profEduDegree, setProfEduDegree] = useState(profile.educationDegree);
  const [profEduInst, setProfEduInst] = useState(profile.educationInstitution);
  const [profEduStatus, setProfEduStatus] = useState(profile.educationStatus);
  const [profAboutBio, setProfAboutBio] = useState(profile.aboutBio);
  const [profAboutSecondary, setProfAboutSecondary] = useState(profile.aboutSecondary);
  const [profEthos, setProfEthos] = useState(
    profile.aboutEthos.map((e) => `${e.title} | ${e.detail}`).join('\n'),
  );

  useEffect(() => {
    setProfBrand(profile.brand);
    setProfName(profile.fullName);
    setProfRoles(profile.roles.join(', '));
    setProfAvailability(profile.availability);
    setProfLocation(profile.location);
    setProfEmail(profile.email);
    setProfGithub(profile.github);
    setProfLinkedin(profile.linkedin);
    setProfPortrait(profile.portraitImage);
    setProfHeroLines(profile.heroLines.join('\n'));
    setProfHeroSubline(profile.heroSubline);
    setProfTagline(profile.tagline);
    setProfEduDegree(profile.educationDegree);
    setProfEduInst(profile.educationInstitution);
    setProfEduStatus(profile.educationStatus);
    setProfAboutBio(profile.aboutBio);
    setProfAboutSecondary(profile.aboutSecondary);
    setProfEthos(
      profile.aboutEthos.map((e) => `${e.title} | ${e.detail}`).join('\n'),
    );
  }, [profile]);

  const showSuccess = (msg: string) => {
    setActionError(null);
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  };

  const runAction = async (fn: () => Promise<void>, successMsg: string) => {
    setActionError(null);
    try {
      await fn();
      showSuccess(successMsg);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Database operation failed. Please verify your admin sign-in and fields.',
      );
    }
  };

  const handleLogin = async () => {
    setAuthError(null);
    try {
      await signInAdminWithGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Google sign-in failed.',
      );
    }
  };

  const openNewProjectForm = () => {
    const nextNum = projects.length + 1;
    setEditingProjectId(null);
    setPIndex(String(nextNum).padStart(2, '0'));
    setPOrder(nextNum);
    setPTitle('');
    setPShortTitle('');
    setPSlug('');
    setPCategory('Full Stack Web Application');
    setPYear('2026');
    setPRole('Full Stack Developer');
    setPStack('React, TypeScript, Tailwind CSS');
    setPSummary('');
    setPImage(IMAGE_PRESETS[0].url);
    setPImageAlt('');
    setPIntro('');
    setPProblem('');
    setPSolution('');
    setPArch('');
    setPGithub('https://github.com/adarshpandey-dev');
    setPLiveUrl('');
    setPLiveNote('Case study and architecture breakdown available.');
    setPFeatures('Clean modular React architecture\nResponsive editorial layout');
    setPChallenges('Optimizing performance and accessibility across devices.');
    setPProcess(
      '01. Planning | Defined requirements and system architecture.\n02. Build | Implemented UI and persistent data layer.',
    );
    setPMetrics('Stack | Full Stack\nStatus | Live');
    setShowProjectForm(true);
  };

  const openEditProjectForm = (p: ProjectRecord) => {
    setEditingProjectId(p.id);
    setPIndex(p.index);
    setPOrder(p.order ?? 1);
    setPTitle(p.title);
    setPShortTitle(p.shortTitle);
    setPSlug(p.slug);
    setPCategory(p.category);
    setPYear(p.year);
    setPRole(p.role);
    setPStack(p.stack.join(', '));
    setPSummary(p.summary);
    setPImage(p.image);
    setPImageAlt(p.imageAlt);
    setPIntro(p.introduction);
    setPProblem(p.problemStatement);
    setPSolution(p.solution);
    setPArch(p.architectureHighlight);
    setPGithub(p.githubUrl);
    setPLiveUrl(p.liveUrl ?? '');
    setPLiveNote(p.liveDemoNote);
    setPFeatures(p.keyFeatures.join('\n'));
    setPChallenges(p.challengesAndLearnings.join('\n'));
    setPProcess(
      p.developmentProcess.map((s) => `${s.phase} | ${s.detail}`).join('\n'),
    );
    setPMetrics(p.metrics.map((m) => `${m.label} | ${m.value}`).join('\n'));
    setShowProjectForm(true);
  };

  const handleSaveProject = async (e: FormEvent) => {
    e.preventDefault();
    setBusyAction('project-save');
    try {
      const parsedProcess = splitLines(pProcess).map((line) => {
        const [phase, ...rest] = line.split('|');
        return {
          phase: (phase || '01. Phase').trim(),
          detail: (rest.join('|') || 'Implementation details.').trim(),
        };
      });
      const parsedMetrics = splitLines(pMetrics).map((line) => {
        const [label, ...rest] = line.split('|');
        return {
          label: (label || 'Metric').trim(),
          value: (rest.join('|') || 'Active').trim(),
        };
      });

      const payload: Omit<ProjectRecord, 'id'> = {
        index: pIndex.trim() || '01',
        order: Number(pOrder) || 1,
        title: pTitle.trim(),
        shortTitle: (pShortTitle || pTitle).trim(),
        slug: (pSlug || pTitle).trim(),
        category: pCategory.trim(),
        year: pYear.trim(),
        role: pRole.trim(),
        stack: splitComma(pStack),
        summary: pSummary.trim(),
        image: pImage.trim() || IMAGE_PRESETS[0].url,
        imageAlt: (pImageAlt || `${pTitle} showcase`).trim(),
        introduction: (pIntro || pSummary).trim(),
        problemStatement: (pProblem || pSummary).trim(),
        solution: (pSolution || pSummary).trim(),
        architectureHighlight: (pArch || pSummary).trim(),
        githubUrl: pGithub.trim(),
        liveUrl: pLiveUrl.trim(),
        liveDemoNote: pLiveNote.trim(),
        keyFeatures: splitLines(pFeatures),
        challengesAndLearnings: splitLines(pChallenges),
        developmentProcess: parsedProcess,
        metrics: parsedMetrics,
      };

      if (editingProjectId) {
        await updateProject(editingProjectId, payload);
        showSuccess('Project updated in database.');
      } else {
        await createProject(payload);
        showSuccess('New project inserted into database.');
      }
      setShowProjectForm(false);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to save project.',
      );
    } finally {
      setBusyAction(null);
    }
  };

  const openNewSkillForm = () => {
    const nextNum = skillGroups.length + 1;
    setEditingSkillId(null);
    setSIndex(String(nextNum).padStart(2, '0'));
    setSOrder(nextNum);
    setSCategory('');
    setSItems('');
    setSDescription('');
    setShowSkillForm(true);
  };

  const openEditSkillForm = (skill: SkillGroupRecord) => {
    setEditingSkillId(skill.id);
    setSIndex(skill.index);
    setSOrder(skill.order ?? 1);
    setSCategory(skill.category);
    setSItems(skill.items.join(', '));
    setSDescription(skill.description);
    setShowSkillForm(true);
  };

  const handleSaveSkill = async (e: FormEvent) => {
    e.preventDefault();
    setBusyAction('skill-save');
    try {
      const payload: Omit<SkillGroupRecord, 'id'> = {
        index: sIndex.trim() || '01',
        order: Number(sOrder) || 1,
        category: sCategory.trim(),
        items: splitComma(sItems),
        description: sDescription.trim(),
      };
      if (editingSkillId) {
        await updateSkillGroup(editingSkillId, payload);
        showSuccess('Skill category updated.');
      } else {
        await createSkillGroup(payload);
        showSuccess('New skill category added.');
      }
      setShowSkillForm(false);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to save skill category.',
      );
    } finally {
      setBusyAction(null);
    }
  };

  const openNewTimelineForm = () => {
    const nextNum = timelineEntries.length + 1;
    setEditingTimelineId(null);
    setTIndex(String(nextNum).padStart(2, '0'));
    setTOrder(nextNum);
    setTPeriod('2026');
    setTType('Internship');
    setTTitle('');
    setTOrg('');
    setTSummary('');
    setTDetails('Delivered production modules and collaborated in agile sprints.');
    setTCredential('Verified Record');
    setShowTimelineForm(true);
  };

  const openEditTimelineForm = (entry: TimelineEntryRecord) => {
    setEditingTimelineId(entry.id);
    setTIndex(entry.index);
    setTOrder(entry.order ?? 1);
    setTPeriod(entry.period);
    setTType(entry.type);
    setTTitle(entry.title);
    setTOrg(entry.organization);
    setTSummary(entry.summary);
    setTDetails(entry.details.join('\n'));
    setTCredential(entry.credentialLabel);
    setShowTimelineForm(true);
  };

  const handleSaveTimeline = async (e: FormEvent) => {
    e.preventDefault();
    setBusyAction('timeline-save');
    try {
      const payload: Omit<TimelineEntryRecord, 'id'> = {
        index: tIndex.trim() || '01',
        order: Number(tOrder) || 1,
        period: tPeriod.trim(),
        type: tType,
        title: tTitle.trim(),
        organization: tOrg.trim(),
        summary: tSummary.trim(),
        details: splitLines(tDetails),
        credentialLabel: tCredential.trim(),
      };
      if (editingTimelineId) {
        await updateTimelineEntry(editingTimelineId, payload);
        showSuccess('Timeline milestone updated.');
      } else {
        await createTimelineEntry(payload);
        showSuccess('New timeline milestone inserted.');
      }
      setShowTimelineForm(false);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to save timeline milestone.',
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setBusyAction('profile-save');
    try {
      const ethosList = splitLines(profEthos).map((line) => {
        const [title, ...rest] = line.split('|');
        return {
          title: (title || 'Engineering Craft').trim(),
          detail: (rest.join('|') || 'Focused on quality software.').trim(),
        };
      });

      await saveSiteProfile({
        brand: profBrand,
        fullName: profName,
        roles: splitComma(profRoles),
        availability: profAvailability,
        location: profLocation,
        email: profEmail,
        github: profGithub,
        linkedin: profLinkedin,
        portraitImage: profPortrait,
        heroLines: splitLines(profHeroLines),
        heroSubline: profHeroSubline,
        tagline: profTagline,
        educationDegree: profEduDegree,
        educationInstitution: profEduInst,
        educationStatus: profEduStatus,
        aboutBio: profAboutBio,
        aboutSecondary: profAboutSecondary,
        aboutEthos: ethosList,
      });
      showSuccess('Profile & site settings updated.');
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to update profile.',
      );
    } finally {
      setBusyAction(null);
    }
  };

  const newInquiriesCount = inquiries.filter((i) => i.status === 'new').length;

  // Gate 1: Auth loading
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#EAE9E3] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#EAE9E3] flex items-center justify-center p-6">
        <p className="font-mono-tech text-xs text-[#5C5C58] dark:text-[#9C9C95]">
          VERIFYING SESSION...
        </p>
      </div>
    );
  }

  // Gate 2: Not signed in or unauthorized account
  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#EAE9E3] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#EAE9E3] flex items-center justify-center p-6">
        <div className="max-w-md w-full border border-[var(--border-hairline)] bg-[#F2F1EC] dark:bg-[#151518] p-8 space-y-6">
          <div className="flex items-center justify-between">
            <span className="font-mono-tech text-xs text-[#345CFF] dark:text-[#5778FF]">
              HIDDEN CONSOLE
            </span>
            <button
              type="button"
              onClick={onExit}
              className="text-xs text-[#5C5C58] dark:text-[#9C9C95] hover:text-[#111111] dark:hover:text-white underline underline-offset-4"
            >
              Return to Portfolio
            </button>
          </div>

          {user && !isAdmin ? (
            <>
              <div className="flex items-start gap-3">
                <ShieldAlert className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <h1 className="font-display text-2xl font-bold">
                    Restricted Access
                  </h1>
                  <p className="mt-2 text-sm text-[#5C5C58] dark:text-[#9C9C95]">
                    Signed in as <span className="font-mono-tech">{user.email}</span>. Only verified admin ({ADMIN_PRIMARY_EMAIL}) can access this CMS.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void signOutAdmin()}
                className="w-full inline-flex items-center justify-center gap-2 border border-[var(--border-hairline)] hover:border-[#345CFF] px-5 py-3 text-xs font-semibold min-h-[44px]"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out & Switch Account</span>
              </button>
            </>
          ) : (
            <>
              <div>
                <h1 className="font-display text-3xl font-extrabold tracking-tight">
                  ADARSH.DEV Studio CMS
                </h1>
                <p className="mt-2 text-sm text-[#5C5C58] dark:text-[#9C9C95] leading-relaxed">
                  Private database control room to insert, update, and delete portfolio projects, skills, timeline entries, profile info, and read contact inquiries.
                </p>
              </div>

              {authError && (
                <p className="text-xs text-red-600 dark:text-red-400">
                  {authError}
                </p>
              )}

              <button
                type="button"
                onClick={() => void handleLogin()}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#111111] dark:bg-[#EAE9E3] text-[#EAE9E3] dark:text-[#111111] hover:bg-[#345CFF] dark:hover:bg-[#345CFF] dark:hover:text-white px-6 py-3.5 text-sm font-semibold transition-colors min-h-[44px]"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Sign in with Google ({ADMIN_PRIMARY_EMAIL})</span>
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="relative z-10 min-h-screen bg-[#EAE9E3] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#EAE9E3]">
      {/* Sticky Admin Header */}
      <div className="border-b border-[var(--border-hairline)] bg-[#F2F1EC] dark:bg-[#151518]">
        <div className="mx-auto max-w-[1440px] px-6 py-4 md:px-12 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-mono-tech text-xs text-[#345CFF] dark:text-[#5778FF]">
              STUDIO CMS
            </span>
            <span className="text-xs text-[#5C5C58] dark:text-[#9C9C95] hidden sm:inline">
              · {user.email}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!dbInitialized && (
              <button
                type="button"
                disabled={seeding}
                onClick={() =>
                  void runAction(
                    seedInitialData,
                    'Initial portfolio seeded to Firestore!',
                  )
                }
                className="inline-flex items-center gap-2 bg-[#345CFF] text-white px-4 py-2 text-xs font-semibold min-h-[38px] disabled:opacity-60"
              >
                <Database className="h-3.5 w-3.5" />
                <span>{seeding ? 'Syncing...' : 'Initialize Database'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onExit}
              className="border border-[var(--border-hairline)] hover:border-[#345CFF] px-4 py-2 text-xs font-semibold min-h-[38px]"
            >
              ← Live Portfolio
            </button>

            <button
              type="button"
              onClick={() => void signOutAdmin()}
              className="inline-flex items-center gap-1.5 border border-[var(--border-hairline)] hover:border-red-500 px-3.5 py-2 text-xs font-medium text-[#5C5C58] dark:text-[#9C9C95] hover:text-red-500 min-h-[38px]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#111111] dark:bg-[#EAE9E3] text-[#EAE9E3] dark:text-[#111111] px-5 py-3 text-xs font-semibold flex items-center gap-2 shadow-lg border border-[#345CFF]">
          <Check className="h-4 w-4 text-[#345CFF]" />
          <span>{toast}</span>
        </div>
      )}

      <div className="mx-auto max-w-[1440px] px-6 py-8 md:px-12 md:py-12">
        {actionError && (
          <div
            role="alert"
            className="mb-6 border border-red-500 bg-red-500/10 px-5 py-3.5 flex items-center justify-between gap-4 text-xs text-red-700 dark:text-red-300"
          >
            <span>{actionError}</span>
            <button
              type="button"
              onClick={() => setActionError(null)}
              aria-label="Dismiss error"
              className="p-1"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {!dbInitialized && (
          <div className="mb-8 p-5 border border-[#345CFF] bg-[#F2F1EC] dark:bg-[#151518] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="font-display text-lg font-bold">
                Sync Existing Portfolio to Firestore
              </p>
              <p className="text-xs text-[#5C5C58] dark:text-[#9C9C95] mt-1">
                Currently displaying default static data. Click &ldquo;Initialize Database&rdquo; to copy all 6 projects, skills, timeline milestones, and profile data into Firestore (or it auto-syncs on your first edit).
              </p>
            </div>
            <button
              type="button"
              disabled={seeding}
              onClick={() =>
                void runAction(
                  seedInitialData,
                  'All portfolio sections synced to Firestore!',
                )
              }
              className="shrink-0 inline-flex items-center gap-2 bg-[#111111] dark:bg-[#EAE9E3] text-[#EAE9E3] dark:text-[#111111] hover:bg-[#345CFF] dark:hover:bg-[#345CFF] dark:hover:text-white px-5 py-2.5 text-xs font-semibold min-h-[40px]"
            >
              <Database className="h-3.5 w-3.5" />
              <span>{seeding ? 'Syncing...' : 'Sync All Data Now'}</span>
            </button>
          </div>
        )}

        {/* Section Tabs */}
        <div className="flex flex-wrap gap-2 pb-8 border-b border-[var(--border-hairline)]">
          {(
            [
              {
                id: 'inquiries',
                label: `Inquiries (${inquiries.length})`,
                badge: newInquiriesCount,
              },
              { id: 'projects', label: `Projects (${projects.length})` },
              { id: 'skills', label: `Skills (${skillGroups.length})` },
              { id: 'timeline', label: `Timeline (${timelineEntries.length})` },
              { id: 'profile', label: 'Profile & About' },
            ] as Array<{ id: AdminTab; label: string; badge?: number }>
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setConfirmDeleteKey(null);
                }}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border transition-colors min-h-[40px] ${
                  active
                    ? 'bg-[#111111] dark:bg-[#EAE9E3] text-[#EAE9E3] dark:text-[#111111] border-[#111111] dark:border-[#EAE9E3]'
                    : 'bg-[#F2F1EC] dark:bg-[#151518] border-[var(--border-hairline)] text-[#5C5C58] dark:text-[#9C9C95] hover:border-[#345CFF]'
                }`}
              >
                <span>{tab.label}</span>
                {tab.badge && tab.badge > 0 ? (
                  <span className="px-1.5 py-0.5 text-[10px] font-mono-tech bg-[#345CFF] text-white">
                    {tab.badge} NEW
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        {/* TAB 1: INQUIRIES */}
        {activeTab === 'inquiries' && (
          <div className="pt-8 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold flex items-center gap-2">
                <Inbox className="h-5 w-5 text-[#345CFF]" />
                <span>Contact Messages</span>
              </h2>
              <span className="font-mono-tech text-xs text-[#5C5C58] dark:text-[#9C9C95]">
                {newInquiriesCount} unread
              </span>
            </div>

            {inquiries.length === 0 ? (
              <div className="border border-[var(--border-hairline)] bg-[#F2F1EC] dark:bg-[#151518] p-10 text-center">
                <p className="text-sm text-[#5C5C58] dark:text-[#9C9C95]">
                  No contact messages yet. Any inquiry submitted from the portfolio Contact section appears here immediately.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {inquiries.map((inq) => {
                  const delKey = `inq-${inq.id}`;
                  return (
                    <div
                      key={inq.id}
                      className="border border-[var(--border-hairline)] bg-[#F2F1EC] dark:bg-[#151518] p-6 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2.5 text-xs">
                            <span className="font-mono-tech text-[#345CFF] dark:text-[#5778FF]">
                              {inq.refCode}
                            </span>
                            <span className="uppercase font-mono-tech px-2 py-0.5 border border-[var(--border-hairline)] text-[10px]">
                              {inq.status}
                            </span>
                            <span className="font-mono-tech text-[#5C5C58] dark:text-[#9C9C95]">
                              {new Date(inq.createdAtIso).toLocaleString()}
                            </span>
                          </div>
                          <h3 className="mt-2 font-display text-xl font-bold">
                            {inq.subject}
                          </h3>
                          <p className="text-xs text-[#5C5C58] dark:text-[#9C9C95] mt-1">
                            From: <strong className="text-[#111111] dark:text-[#EAE9E3]">{inq.name}</strong> ({inq.email})
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <a
                            href={`mailto:${encodeURIComponent(inq.email)}?subject=${encodeURIComponent(`Re: ${inq.subject}`)}`}
                            className="inline-flex items-center gap-1.5 bg-[#111111] dark:bg-[#EAE9E3] text-[#EAE9E3] dark:text-[#111111] hover:bg-[#345CFF] px-3.5 py-2 text-xs font-semibold min-h-[36px]"
                          >
                            <Mail className="h-3.5 w-3.5" />
                            <span>Reply</span>
                          </a>

                          {inq.status !== 'read' && (
                            <button
                              type="button"
                              onClick={() =>
                                void runAction(
                                  () => updateInquiryStatus(inq.id, 'read'),
                                  'Marked as read.',
                                )
                              }
                              className="border border-[var(--border-hairline)] hover:border-[#345CFF] px-3 py-2 text-xs font-medium min-h-[36px]"
                            >
                              Mark Read
                            </button>
                          )}

                          {inq.status !== 'replied' && (
                            <button
                              type="button"
                              onClick={() =>
                                void runAction(
                                  () => updateInquiryStatus(inq.id, 'replied'),
                                  'Marked as replied.',
                                )
                              }
                              className="border border-[var(--border-hairline)] hover:border-[#345CFF] px-3 py-2 text-xs font-medium min-h-[36px]"
                            >
                              Mark Replied
                            </button>
                          )}

                          {confirmDeleteKey === delKey ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  void runAction(async () => {
                                    await deleteInquiry(inq.id);
                                    setConfirmDeleteKey(null);
                                  }, 'Inquiry deleted.')
                                }
                                className="bg-red-600 text-white px-3 py-2 text-xs font-semibold min-h-[36px]"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteKey(null)}
                                className="border border-[var(--border-hairline)] px-2.5 py-2 text-xs min-h-[36px]"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteKey(delKey)}
                              aria-label="Delete inquiry"
                              className="border border-[var(--border-hairline)] hover:border-red-500 hover:text-red-500 p-2 min-h-[36px]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <p className="text-sm leading-relaxed whitespace-pre-wrap border-t border-[var(--border-hairline)] pt-4">
                        {inq.message}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: PROJECTS CRUD */}
        {activeTab === 'projects' && (
          <div className="pt-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-display text-2xl font-bold">
                Projects ({projects.length})
              </h2>
              <button
                type="button"
                onClick={openNewProjectForm}
                className="inline-flex items-center gap-2 bg-[#111111] dark:bg-[#EAE9E3] text-[#EAE9E3] dark:text-[#111111] hover:bg-[#345CFF] dark:hover:bg-[#345CFF] dark:hover:text-white px-4 py-2.5 text-xs font-semibold min-h-[40px]"
              >
                <Plus className="h-4 w-4" />
                <span>Add Project</span>
              </button>
            </div>

            {showProjectForm && (
              <form
                onSubmit={handleSaveProject}
                className="border border-[#345CFF] bg-[#F2F1EC] dark:bg-[#151518] p-6 space-y-5"
              >
                <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-4">
                  <h3 className="font-display text-xl font-bold">
                    {editingProjectId ? 'Edit Project' : 'Insert New Project'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowProjectForm(false)}
                    className="p-1 hover:text-[#345CFF]"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Index (01)</label>
                    <input
                      value={pIndex}
                      onChange={(e) => setPIndex(e.target.value)}
                      required
                      className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Order</label>
                    <input
                      type="number"
                      value={pOrder}
                      onChange={(e) => setPOrder(Number(e.target.value))}
                      required
                      className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Year</label>
                    <input
                      value={pYear}
                      onChange={(e) => setPYear(e.target.value)}
                      required
                      className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Slug (lowercase-hyphen)</label>
                    <input
                      value={pSlug}
                      onChange={(e) => setPSlug(e.target.value)}
                      placeholder="auto-from-title"
                      className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Full Title *</label>
                    <input
                      value={pTitle}
                      onChange={(e) => setPTitle(e.target.value)}
                      required
                      className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Short Title</label>
                    <input
                      value={pShortTitle}
                      onChange={(e) => setPShortTitle(e.target.value)}
                      className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Category *</label>
                    <input
                      value={pCategory}
                      onChange={(e) => setPCategory(e.target.value)}
                      required
                      className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Role *</label>
                    <input
                      value={pRole}
                      onChange={(e) => setPRole(e.target.value)}
                      required
                      className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Stack (comma-separated) *</label>
                    <input
                      value={pStack}
                      onChange={(e) => setPStack(e.target.value)}
                      required
                      className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Image URL / Preset *</label>
                    <input
                      value={pImage}
                      onChange={(e) => setPImage(e.target.value)}
                      required
                      className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                    />
                    <select
                      aria-label="Choose image preset"
                      value=""
                      onChange={(e) => {
                        if (e.target.value) setPImage(e.target.value);
                      }}
                      className="mt-1.5 w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-2 py-1.5 text-xs"
                    >
                      <option value="">Select showcase preset...</option>
                      {IMAGE_PRESETS.map((preset) => (
                        <option key={preset.url} value={preset.url}>
                          {preset.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">GitHub URL *</label>
                    <input
                      value={pGithub}
                      onChange={(e) => setPGithub(e.target.value)}
                      required
                      className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Live Website URL (optional)</label>
                    <input
                      value={pLiveUrl}
                      onChange={(e) => setPLiveUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Short Card Summary *</label>
                  <textarea
                    rows={2}
                    value={pSummary}
                    onChange={(e) => setPSummary(e.target.value)}
                    required
                    className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Introduction</label>
                    <textarea
                      rows={3}
                      value={pIntro}
                      onChange={(e) => setPIntro(e.target.value)}
                      className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Problem Statement</label>
                    <textarea
                      rows={3}
                      value={pProblem}
                      onChange={(e) => setPProblem(e.target.value)}
                      className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Engineered Solution</label>
                    <textarea
                      rows={3}
                      value={pSolution}
                      onChange={(e) => setPSolution(e.target.value)}
                      className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Key Features (one per line)</label>
                    <textarea
                      rows={3}
                      value={pFeatures}
                      onChange={(e) => setPFeatures(e.target.value)}
                      className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Challenges & Learnings (one per line)</label>
                    <textarea
                      rows={3}
                      value={pChallenges}
                      onChange={(e) => setPChallenges(e.target.value)}
                      className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Development Process (Phase | Detail per line)</label>
                    <textarea
                      rows={3}
                      value={pProcess}
                      onChange={(e) => setPProcess(e.target.value)}
                      className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm font-mono-tech"
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Metrics (Label | Value per line)</label>
                    <textarea
                      rows={3}
                      value={pMetrics}
                      onChange={(e) => setPMetrics(e.target.value)}
                      className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm font-mono-tech"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowProjectForm(false)}
                    className="border border-[var(--border-hairline)] px-5 py-2.5 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={busyAction === 'project-save'}
                    className="bg-[#345CFF] text-white px-6 py-2.5 text-xs font-semibold disabled:opacity-60"
                  >
                    {busyAction === 'project-save'
                      ? 'Saving...'
                      : editingProjectId
                        ? 'Update Project'
                        : 'Save New Project'}
                  </button>
                </div>
              </form>
            )}

            <div className="divide-y divide-[var(--border-hairline)] border border-[var(--border-hairline)] bg-[#F2F1EC] dark:bg-[#151518]">
              {projects.map((p) => {
                const delKey = `proj-${p.id}`;
                return (
                  <div
                    key={p.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2.5 text-xs font-mono-tech text-[#5C5C58] dark:text-[#9C9C95]">
                        <span className="text-[#345CFF] dark:text-[#5778FF]">
                          {p.index}
                        </span>
                        <span>·</span>
                        <span>{p.category}</span>
                        <span>·</span>
                        <span>{p.year}</span>
                      </div>
                      <h3 className="mt-1 font-display text-lg font-bold">
                        {p.title}
                      </h3>
                      <p className="text-xs text-[#5C5C58] dark:text-[#9C9C95] mt-1">
                        {p.stack.join(' · ')}
                        {p.liveUrl && isSafeHttpUrl(p.liveUrl) && (
                          <> · {p.liveUrl}</>
                        )}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditProjectForm(p)}
                        className="inline-flex items-center gap-1.5 border border-[var(--border-hairline)] hover:border-[#345CFF] px-3.5 py-2 text-xs font-semibold min-h-[38px]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>

                      {confirmDeleteKey === delKey ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              void runAction(async () => {
                                await deleteProject(p.id);
                                setConfirmDeleteKey(null);
                              }, 'Project deleted.')
                            }
                            className="bg-red-600 text-white px-3 py-2 text-xs font-semibold min-h-[38px]"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteKey(null)}
                            className="border border-[var(--border-hairline)] px-2.5 py-2 text-xs min-h-[38px]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteKey(delKey)}
                          className="inline-flex items-center gap-1.5 border border-[var(--border-hairline)] hover:border-red-500 hover:text-red-500 px-3 py-2 text-xs font-semibold min-h-[38px]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: SKILLS CRUD */}
        {activeTab === 'skills' && (
          <div className="pt-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-display text-2xl font-bold">
                Technical Expertise ({skillGroups.length})
              </h2>
              <button
                type="button"
                onClick={openNewSkillForm}
                className="inline-flex items-center gap-2 bg-[#111111] dark:bg-[#EAE9E3] text-[#EAE9E3] dark:text-[#111111] hover:bg-[#345CFF] dark:hover:bg-[#345CFF] dark:hover:text-white px-4 py-2.5 text-xs font-semibold min-h-[40px]"
              >
                <Plus className="h-4 w-4" />
                <span>Add Skill Category</span>
              </button>
            </div>

            {showSkillForm && (
              <form
                onSubmit={handleSaveSkill}
                className="border border-[#345CFF] bg-[#F2F1EC] dark:bg-[#151518] p-6 space-y-4"
              >
                <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                  <h3 className="font-display text-xl font-bold">
                    {editingSkillId ? 'Edit Skill Category' : 'Add Skill Category'}
                  </h3>
                  <button type="button" onClick={() => setShowSkillForm(false)}>
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Index</label>
                    <input
                      value={sIndex}
                      onChange={(e) => setSIndex(e.target.value)}
                      required
                      className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Order</label>
                    <input
                      type="number"
                      value={sOrder}
                      onChange={(e) => setSOrder(Number(e.target.value))}
                      required
                      className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Category Name *</label>
                    <input
                      value={sCategory}
                      onChange={(e) => setSCategory(e.target.value)}
                      required
                      className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Skills (comma-separated) *</label>
                  <input
                    value={sItems}
                    onChange={(e) => setSItems(e.target.value)}
                    placeholder="Java, Python, TypeScript"
                    required
                    className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Description *</label>
                  <textarea
                    rows={2}
                    value={sDescription}
                    onChange={(e) => setSDescription(e.target.value)}
                    required
                    className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                  />
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowSkillForm(false)}
                    className="border border-[var(--border-hairline)] px-4 py-2 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={busyAction === 'skill-save'}
                    className="bg-[#345CFF] text-white px-5 py-2 text-xs font-semibold"
                  >
                    {busyAction === 'skill-save' ? 'Saving...' : 'Save Skill Group'}
                  </button>
                </div>
              </form>
            )}

            <div className="divide-y divide-[var(--border-hairline)] border border-[var(--border-hairline)] bg-[#F2F1EC] dark:bg-[#151518]">
              {skillGroups.map((skill) => {
                const delKey = `skill-${skill.id}`;
                return (
                  <div
                    key={skill.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-mono-tech text-xs text-[#345CFF] dark:text-[#5778FF]">
                        {skill.index} · {skill.category}
                      </p>
                      <p className="mt-1 font-display text-lg font-bold">
                        {skill.items.join(' / ')}
                      </p>
                      <p className="text-xs text-[#5C5C58] dark:text-[#9C9C95] mt-1">
                        {skill.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditSkillForm(skill)}
                        className="inline-flex items-center gap-1.5 border border-[var(--border-hairline)] hover:border-[#345CFF] px-3.5 py-2 text-xs font-semibold min-h-[38px]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>

                      {confirmDeleteKey === delKey ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              void runAction(async () => {
                                await deleteSkillGroup(skill.id);
                                setConfirmDeleteKey(null);
                              }, 'Skill group deleted.')
                            }
                            className="bg-red-600 text-white px-3 py-2 text-xs font-semibold min-h-[38px]"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteKey(null)}
                            className="border border-[var(--border-hairline)] px-2.5 py-2 text-xs min-h-[38px]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteKey(delKey)}
                          className="inline-flex items-center gap-1.5 border border-[var(--border-hairline)] hover:border-red-500 hover:text-red-500 px-3 py-2 text-xs font-semibold min-h-[38px]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: TIMELINE CRUD */}
        {activeTab === 'timeline' && (
          <div className="pt-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-display text-2xl font-bold">
                Experience & Achievements ({timelineEntries.length})
              </h2>
              <button
                type="button"
                onClick={openNewTimelineForm}
                className="inline-flex items-center gap-2 bg-[#111111] dark:bg-[#EAE9E3] text-[#EAE9E3] dark:text-[#111111] hover:bg-[#345CFF] dark:hover:bg-[#345CFF] dark:hover:text-white px-4 py-2.5 text-xs font-semibold min-h-[40px]"
              >
                <Plus className="h-4 w-4" />
                <span>Add Milestone</span>
              </button>
            </div>

            {showTimelineForm && (
              <form
                onSubmit={handleSaveTimeline}
                className="border border-[#345CFF] bg-[#F2F1EC] dark:bg-[#151518] p-6 space-y-4"
              >
                <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                  <h3 className="font-display text-xl font-bold">
                    {editingTimelineId ? 'Edit Milestone' : 'Add Milestone'}
                  </h3>
                  <button type="button" onClick={() => setShowTimelineForm(false)}>
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Index</label>
                    <input
                      value={tIndex}
                      onChange={(e) => setTIndex(e.target.value)}
                      required
                      className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Order</label>
                    <input
                      type="number"
                      value={tOrder}
                      onChange={(e) => setTOrder(Number(e.target.value))}
                      required
                      className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Period *</label>
                    <input
                      value={tPeriod}
                      onChange={(e) => setTPeriod(e.target.value)}
                      required
                      className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Type *</label>
                    <select
                      value={tType}
                      onChange={(e) => setTType(e.target.value as TimelineEntry['type'])}
                      className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                    >
                      <option value="Internship">Internship</option>
                      <option value="Freelance">Freelance</option>
                      <option value="Certification">Certification</option>
                      <option value="Leadership">Leadership</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Title *</label>
                    <input
                      value={tTitle}
                      onChange={(e) => setTTitle(e.target.value)}
                      required
                      className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Organization *</label>
                    <input
                      value={tOrg}
                      onChange={(e) => setTOrg(e.target.value)}
                      required
                      className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Summary *</label>
                  <textarea
                    rows={2}
                    value={tSummary}
                    onChange={(e) => setTSummary(e.target.value)}
                    required
                    className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Bullet Details (one per line)</label>
                    <textarea
                      rows={3}
                      value={tDetails}
                      onChange={(e) => setTDetails(e.target.value)}
                      required
                      className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Credential Label *</label>
                    <input
                      value={tCredential}
                      onChange={(e) => setTCredential(e.target.value)}
                      required
                      className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowTimelineForm(false)}
                    className="border border-[var(--border-hairline)] px-4 py-2 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={busyAction === 'timeline-save'}
                    className="bg-[#345CFF] text-white px-5 py-2 text-xs font-semibold"
                  >
                    {busyAction === 'timeline-save' ? 'Saving...' : 'Save Milestone'}
                  </button>
                </div>
              </form>
            )}

            <div className="divide-y divide-[var(--border-hairline)] border border-[var(--border-hairline)] bg-[#F2F1EC] dark:bg-[#151518]">
              {timelineEntries.map((entry) => {
                const delKey = `tl-${entry.id}`;
                return (
                  <div
                    key={entry.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-mono-tech text-xs text-[#345CFF] dark:text-[#5778FF]">
                        {entry.index} · {entry.period} · {entry.type}
                      </p>
                      <h3 className="mt-1 font-display text-lg font-bold">
                        {entry.title}
                      </h3>
                      <p className="text-xs text-[#5C5C58] dark:text-[#9C9C95] mt-1">
                        {entry.organization} — {entry.summary}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditTimelineForm(entry)}
                        className="inline-flex items-center gap-1.5 border border-[var(--border-hairline)] hover:border-[#345CFF] px-3.5 py-2 text-xs font-semibold min-h-[38px]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>

                      {confirmDeleteKey === delKey ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              void runAction(async () => {
                                await deleteTimelineEntry(entry.id);
                                setConfirmDeleteKey(null);
                              }, 'Milestone deleted.')
                            }
                            className="bg-red-600 text-white px-3 py-2 text-xs font-semibold min-h-[38px]"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteKey(null)}
                            className="border border-[var(--border-hairline)] px-2.5 py-2 text-xs min-h-[38px]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteKey(delKey)}
                          className="inline-flex items-center gap-1.5 border border-[var(--border-hairline)] hover:border-red-500 hover:text-red-500 px-3 py-2 text-xs font-semibold min-h-[38px]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 5: PROFILE & ABOUT */}
        {activeTab === 'profile' && (
          <form onSubmit={handleSaveProfile} className="pt-8 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold">
                Profile, Hero & About Settings
              </h2>
              <button
                type="submit"
                disabled={busyAction === 'profile-save'}
                className="bg-[#345CFF] text-white px-6 py-2.5 text-xs font-semibold min-h-[40px]"
              >
                {busyAction === 'profile-save' ? 'Saving...' : 'Save All Profile Changes'}
              </button>
            </div>

            <div className="border border-[var(--border-hairline)] bg-[#F2F1EC] dark:bg-[#151518] p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Brand Name</label>
                  <input
                    value={profBrand}
                    onChange={(e) => setProfBrand(e.target.value)}
                    required
                    className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Full Name</label>
                  <input
                    value={profName}
                    onChange={(e) => setProfName(e.target.value)}
                    required
                    className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Location</label>
                  <input
                    value={profLocation}
                    onChange={(e) => setProfLocation(e.target.value)}
                    required
                    className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Availability Status</label>
                  <input
                    value={profAvailability}
                    onChange={(e) => setProfAvailability(e.target.value)}
                    required
                    className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Roles (comma-separated)</label>
                  <input
                    value={profRoles}
                    onChange={(e) => setProfRoles(e.target.value)}
                    required
                    className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Contact Email</label>
                  <input
                    type="email"
                    value={profEmail}
                    onChange={(e) => setProfEmail(e.target.value)}
                    required
                    className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">GitHub URL</label>
                  <input
                    value={profGithub}
                    onChange={(e) => setProfGithub(e.target.value)}
                    className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">LinkedIn URL</label>
                  <input
                    value={profLinkedin}
                    onChange={(e) => setProfLinkedin(e.target.value)}
                    className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Hero Headline Lines (one line per row)</label>
                <textarea
                  rows={4}
                  value={profHeroLines}
                  onChange={(e) => setProfHeroLines(e.target.value)}
                  required
                  className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm font-mono-tech"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Hero Subline</label>
                  <textarea
                    rows={2}
                    value={profHeroSubline}
                    onChange={(e) => setProfHeroSubline(e.target.value)}
                    required
                    className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Portrait Image Path / URL</label>
                  <input
                    value={profPortrait}
                    onChange={(e) => setProfPortrait(e.target.value)}
                    required
                    className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Education Degree</label>
                  <input
                    value={profEduDegree}
                    onChange={(e) => setProfEduDegree(e.target.value)}
                    required
                    className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Institution</label>
                  <input
                    value={profEduInst}
                    onChange={(e) => setProfEduInst(e.target.value)}
                    required
                    className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Status</label>
                  <input
                    value={profEduStatus}
                    onChange={(e) => setProfEduStatus(e.target.value)}
                    required
                    className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">About Lead Bio</label>
                  <textarea
                    rows={3}
                    value={profAboutBio}
                    onChange={(e) => setProfAboutBio(e.target.value)}
                    required
                    className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">About Secondary Paragraph</label>
                  <textarea
                    rows={3}
                    value={profAboutSecondary}
                    onChange={(e) => setProfAboutSecondary(e.target.value)}
                    required
                    className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs mb-1.5 text-[#5C5C58] dark:text-[#9C9C95]">Engineering Ethos (Title | Detail per line)</label>
                <textarea
                  rows={4}
                  value={profEthos}
                  onChange={(e) => setProfEthos(e.target.value)}
                  required
                  className="w-full border border-[var(--border-hairline)] bg-[#EAE9E3] dark:bg-[#0D0D0F] px-3 py-2 text-sm font-mono-tech"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={busyAction === 'profile-save'}
                  className="bg-[#345CFF] text-white px-6 py-2.5 text-xs font-semibold min-h-[40px]"
                >
                  {busyAction === 'profile-save' ? 'Saving...' : 'Save All Profile Changes'}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
