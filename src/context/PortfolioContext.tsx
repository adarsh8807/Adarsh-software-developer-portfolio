import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  ADMIN_PRIMARY_EMAIL,
  auth,
  db,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  DEFAULT_SITE_PROFILE,
  PROJECTS as DEFAULT_PROJECTS,
  SKILL_GROUPS as DEFAULT_SKILL_GROUPS,
  TIMELINE_ENTRIES as DEFAULT_TIMELINE_ENTRIES,
  type ContactInquiry,
  type ProjectItem,
  type SiteProfile,
  type SkillGroup,
  type TimelineEntry,
} from '../data/portfolioData';

export interface ProjectRecord extends ProjectItem {
  order: number;
}

export interface SkillGroupRecord extends SkillGroup {
  id: string;
  order: number;
}

export interface TimelineEntryRecord extends TimelineEntry {
  id: string;
  order: number;
}

interface PortfolioContextValue {
  profile: SiteProfile;
  projects: ProjectRecord[];
  skillGroups: SkillGroupRecord[];
  timelineEntries: TimelineEntryRecord[];
  inquiries: ContactInquiry[];
  dbInitialized: boolean;
  loadingData: boolean;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  seeding: boolean;
  seedInitialData: () => Promise<void>;
  saveSiteProfile: (next: Omit<SiteProfile, 'initialized'>) => Promise<void>;
  createProject: (input: Omit<ProjectRecord, 'id'> & { id?: string }) => Promise<string>;
  updateProject: (id: string, input: Omit<ProjectRecord, 'id'>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  createSkillGroup: (input: Omit<SkillGroupRecord, 'id'>) => Promise<string>;
  updateSkillGroup: (id: string, input: Omit<SkillGroupRecord, 'id'>) => Promise<void>;
  deleteSkillGroup: (id: string) => Promise<void>;
  createTimelineEntry: (input: Omit<TimelineEntryRecord, 'id'>) => Promise<string>;
  updateTimelineEntry: (id: string, input: Omit<TimelineEntryRecord, 'id'>) => Promise<void>;
  deleteTimelineEntry: (id: string) => Promise<void>;
  submitContactInquiry: (input: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }) => Promise<{ id: string; refCode: string; receivedAt: string }>;
  updateInquiryStatus: (id: string, status: ContactInquiry['status']) => Promise<void>;
  deleteInquiry: (id: string) => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

function sanitizeId(raw: string, prefix: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  if (cleaned.length >= 2) return cleaned;
  return `${prefix}-${Date.now().toString(36)}`;
}

function sanitizeSlug(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);
  return cleaned || `project-${Date.now().toString(36)}`;
}

function clip(val: string, max: number, fallback = ''): string {
  const trimmed = (val ?? '').trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, max);
}

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof (value as { toDate: () => Date }).toDate === 'function'
  ) {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  return new Date().toISOString();
}

const INITIAL_PROJECTS: ProjectRecord[] = DEFAULT_PROJECTS.map((p, idx) => ({
  ...p,
  liveUrl: p.liveUrl ?? '',
  order: idx + 1,
}));

const INITIAL_SKILLS: SkillGroupRecord[] = DEFAULT_SKILL_GROUPS.map((s, idx) => ({
  ...s,
  id: `skill-${String(idx + 1).padStart(2, '0')}`,
  order: idx + 1,
}));

const INITIAL_TIMELINE: TimelineEntryRecord[] = DEFAULT_TIMELINE_ENTRIES.map(
  (t, idx) => ({
    ...t,
    id: `timeline-${String(idx + 1).padStart(2, '0')}`,
    order: idx + 1,
  }),
);

function buildProfilePayload(next: Omit<SiteProfile, 'initialized'>) {
  return {
    brand: clip(next.brand, 40, 'ADARSH.DEV'),
    fullName: clip(next.fullName, 80, 'Adarsh Pandey'),
    roles: (next.roles.length > 0 ? next.roles : ['Software Developer'])
      .slice(0, 10)
      .map((r) => clip(r, 80, 'Developer')),
    tagline: clip(next.tagline, 300, DEFAULT_SITE_PROFILE.tagline),
    heroSubline: clip(next.heroSubline, 400, DEFAULT_SITE_PROFILE.heroSubline),
    heroLines: (
      next.heroLines.length > 0
        ? next.heroLines
        : DEFAULT_SITE_PROFILE.heroLines
    )
      .slice(0, 6)
      .map((line) => clip(line, 60, 'FUTURE.')),
    location: clip(next.location, 80, 'India'),
    availability: clip(next.availability, 160, DEFAULT_SITE_PROFILE.availability),
    email: clip(next.email, 160, 'a8807p@gmail.com'),
    github: clip(next.github, 300, DEFAULT_SITE_PROFILE.github),
    linkedin: clip(next.linkedin, 300, DEFAULT_SITE_PROFILE.linkedin),
    portraitImage: clip(
      next.portraitImage,
      500,
      DEFAULT_SITE_PROFILE.portraitImage,
    ),
    educationDegree: clip(
      next.educationDegree,
      160,
      DEFAULT_SITE_PROFILE.educationDegree,
    ),
    educationInstitution: clip(
      next.educationInstitution,
      200,
      DEFAULT_SITE_PROFILE.educationInstitution,
    ),
    educationStatus: clip(
      next.educationStatus,
      80,
      DEFAULT_SITE_PROFILE.educationStatus,
    ),
    aboutBio: clip(next.aboutBio, 1200, DEFAULT_SITE_PROFILE.aboutBio),
    aboutSecondary: clip(
      next.aboutSecondary,
      1200,
      DEFAULT_SITE_PROFILE.aboutSecondary,
    ),
    aboutEthos: (
      next.aboutEthos.length > 0
        ? next.aboutEthos
        : DEFAULT_SITE_PROFILE.aboutEthos
    )
      .slice(0, 8)
      .map((item) => ({
        title: clip(item.title, 120, 'Engineering Craft'),
        detail: clip(item.detail, 400, 'Focused on quality software.'),
      })),
    initialized: true,
    updatedAt: serverTimestamp(),
  };
}

function buildProjectPayload(id: string, input: Omit<ProjectRecord, 'id'>) {
  const safeStack =
    input.stack.length > 0 ? input.stack.slice(0, 20) : ['TypeScript', 'React'];
  const safeFeatures =
    input.keyFeatures.length > 0
      ? input.keyFeatures.slice(0, 15)
      : ['Production-ready engineering architecture'];
  const safeProcess =
    input.developmentProcess.length > 0
      ? input.developmentProcess.slice(0, 10)
      : [{ phase: '01. Architecture', detail: 'End-to-end engineering delivery.' }];
  const safeChallenges =
    input.challengesAndLearnings.length > 0
      ? input.challengesAndLearnings.slice(0, 15)
      : ['Balanced performance, reliability, and clear UX.'];
  const safeMetrics =
    input.metrics.length > 0
      ? input.metrics.slice(0, 6)
      : [{ label: 'Stack', value: 'Full Stack' }];

  return {
    id,
    index: clip(input.index, 10, '01'),
    slug: sanitizeSlug(input.slug || input.title),
    title: clip(input.title, 140, 'Untitled Project'),
    shortTitle: clip(input.shortTitle || input.title, 60, 'Project'),
    category: clip(input.category, 100, 'Full Stack Web Application'),
    year: clip(input.year, 20, '2026'),
    role: clip(input.role, 100, 'Full Stack Developer'),
    stack: safeStack.map((s) => clip(s, 60, 'React')),
    summary: clip(input.summary, 600, 'Custom full-stack digital solution.'),
    image: clip(
      input.image,
      600,
      '/src/assets/images/project_clms_showcase_1796050950819.jpg',
    ),
    imageAlt: clip(
      input.imageAlt || `${input.title} showcase`,
      300,
      'Project showcase preview',
    ),
    introduction: clip(
      input.introduction || input.summary,
      2000,
      'Project overview and system design.',
    ),
    problemStatement: clip(
      input.problemStatement || input.summary,
      2000,
      'Solving real-world workflow challenges.',
    ),
    solution: clip(
      input.solution || input.summary,
      2000,
      'Engineered a scalable modern architecture.',
    ),
    keyFeatures: safeFeatures.map((f) => clip(f, 300, 'Core feature')),
    developmentProcess: safeProcess.map((step) => ({
      phase: clip(step.phase, 80, '01. Build'),
      detail: clip(step.detail, 500, 'Implementation phase.'),
    })),
    challengesAndLearnings: safeChallenges.map((c) => clip(c, 400, 'Learning')),
    architectureHighlight: clip(
      input.architectureHighlight || input.summary,
      500,
      'Clean modular architecture.',
    ),
    githubUrl: clip(
      input.githubUrl,
      400,
      'https://github.com/adarshpandey-dev',
    ),
    liveUrl: (input.liveUrl ?? '').trim().slice(0, 400),
    liveDemoNote: clip(
      input.liveDemoNote,
      400,
      'Architecture breakdown documented.',
    ),
    metrics: safeMetrics.map((m) => ({
      label: clip(m.label, 40, 'Scope'),
      value: clip(m.value, 60, 'Production'),
    })),
    order: Number.isFinite(Number(input.order)) ? Number(input.order) : 99,
  };
}

function buildSkillPayload(input: Omit<SkillGroupRecord, 'id'>) {
  return {
    index: clip(input.index, 10, '01'),
    category: clip(input.category, 60, 'Engineering'),
    items: (input.items.length > 0 ? input.items : ['TypeScript'])
      .slice(0, 25)
      .map((s) => clip(s, 60, 'Skill')),
    description: clip(
      input.description,
      400,
      'Core technologies and engineering tools.',
    ),
    order: Number.isFinite(Number(input.order)) ? Number(input.order) : 99,
  };
}

function buildTimelinePayload(input: Omit<TimelineEntryRecord, 'id'>) {
  const allowedTypes: TimelineEntry['type'][] = [
    'Internship',
    'Freelance',
    'Certification',
    'Leadership',
  ];
  const validType = allowedTypes.includes(input.type)
    ? input.type
    : 'Internship';

  return {
    index: clip(input.index, 10, '01'),
    period: clip(input.period, 60, '2026'),
    type: validType,
    title: clip(input.title, 160, 'Milestone'),
    organization: clip(input.organization, 160, 'Organization'),
    summary: clip(input.summary, 600, 'Key experience milestone.'),
    details: (input.details.length > 0 ? input.details : ['Delivered key outcomes.'])
      .slice(0, 15)
      .map((d) => clip(d, 400, 'Detail')),
    credentialLabel: clip(input.credentialLabel, 120, 'Verified Record'),
    order: Number.isFinite(Number(input.order)) ? Number(input.order) : 99,
  };
}

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<SiteProfile>(DEFAULT_SITE_PROFILE);
  const [remoteProjects, setRemoteProjects] = useState<ProjectRecord[] | null>(
    null,
  );
  const [remoteSkills, setRemoteSkills] = useState<SkillGroupRecord[] | null>(
    null,
  );
  const [remoteTimeline, setRemoteTimeline] = useState<
    TimelineEntryRecord[] | null
  >(null);
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdminDoc, setIsAdminDoc] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const isAdmin = Boolean(
    user &&
      user.emailVerified &&
      (user.email === ADMIN_PRIMARY_EMAIL || isAdminDoc),
  );

  // Track Firebase Auth user + admin registry check
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser && nextUser.emailVerified && nextUser.email !== ADMIN_PRIMARY_EMAIL) {
        try {
          const snap = await getDoc(doc(db, 'admins', nextUser.uid));
          setIsAdminDoc(snap.exists() && snap.data()?.role === 'admin');
        } catch {
          setIsAdminDoc(false);
        }
      } else {
        setIsAdminDoc(false);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Subscribe to public portfolio collections
  useEffect(() => {
    const unsubProfile = onSnapshot(
      doc(db, 'site_config', 'main'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as Partial<SiteProfile>;
          setProfile({
            ...DEFAULT_SITE_PROFILE,
            ...data,
            roles: Array.isArray(data.roles) ? data.roles : DEFAULT_SITE_PROFILE.roles,
            heroLines: Array.isArray(data.heroLines)
              ? data.heroLines
              : DEFAULT_SITE_PROFILE.heroLines,
            aboutEthos: Array.isArray(data.aboutEthos)
              ? data.aboutEthos
              : DEFAULT_SITE_PROFILE.aboutEthos,
            initialized: Boolean(data.initialized),
          });
        } else {
          setProfile(DEFAULT_SITE_PROFILE);
        }
        setLoadingData(false);
      },
      (err) => {
        console.error('site_config listener error:', err);
        setLoadingData(false);
      },
    );

    const unsubProjects = onSnapshot(
      query(collection(db, 'projects'), orderBy('order', 'asc')),
      (snap) => {
        const docs = snap.docs.map((d) => {
          const data = d.data() as ProjectRecord;
          return {
            ...data,
            id: d.id,
            liveUrl: data.liveUrl || undefined,
          };
        });
        setRemoteProjects(docs);
      },
      (err) => {
        console.error('projects listener error:', err);
      },
    );

    const unsubSkills = onSnapshot(
      query(collection(db, 'skills'), orderBy('order', 'asc')),
      (snap) => {
        const docs = snap.docs.map((d) => ({
          ...(d.data() as SkillGroupRecord),
          id: d.id,
        }));
        setRemoteSkills(docs);
      },
      (err) => {
        console.error('skills listener error:', err);
      },
    );

    const unsubTimeline = onSnapshot(
      query(collection(db, 'timeline'), orderBy('order', 'asc')),
      (snap) => {
        const docs = snap.docs.map((d) => ({
          ...(d.data() as TimelineEntryRecord),
          id: d.id,
        }));
        setRemoteTimeline(docs);
      },
      (err) => {
        console.error('timeline listener error:', err);
      },
    );

    return () => {
      unsubProfile();
      unsubProjects();
      unsubSkills();
      unsubTimeline();
    };
  }, []);

  // Subscribe to private inquiries ONLY when authenticated as verified Admin
  useEffect(() => {
    if (!authReady || !isAdmin) {
      setInquiries([]);
      return;
    }

    const q = query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: ContactInquiry[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            refCode: String(data.refCode ?? d.id),
            name: String(data.name ?? ''),
            email: String(data.email ?? ''),
            subject: String(data.subject ?? ''),
            message: String(data.message ?? ''),
            status: (data.status as ContactInquiry['status']) ?? 'new',
            createdAtIso: timestampToIso(data.createdAt),
          };
        });
        setInquiries(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'inquiries');
      },
    );

    return () => unsub();
  }, [authReady, isAdmin]);

  const dbInitialized = Boolean(
    profile.initialized ||
      (remoteProjects && remoteProjects.length > 0) ||
      (remoteSkills && remoteSkills.length > 0) ||
      (remoteTimeline && remoteTimeline.length > 0),
  );

  const projects: ProjectRecord[] = dbInitialized
    ? remoteProjects ?? INITIAL_PROJECTS
    : INITIAL_PROJECTS;

  const skillGroups: SkillGroupRecord[] = dbInitialized
    ? remoteSkills ?? INITIAL_SKILLS
    : INITIAL_SKILLS;

  const timelineEntries: TimelineEntryRecord[] = dbInitialized
    ? remoteTimeline ?? INITIAL_TIMELINE
    : INITIAL_TIMELINE;

  const seedInitialData = useCallback(async () => {
    setSeeding(true);
    try {
      const batch = writeBatch(db);
      batch.set(
        doc(db, 'site_config', 'main'),
        buildProfilePayload(DEFAULT_SITE_PROFILE),
      );

      INITIAL_PROJECTS.forEach((p) => {
        batch.set(doc(db, 'projects', p.id), {
          ...buildProjectPayload(p.id, p),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });

      INITIAL_SKILLS.forEach((s) => {
        batch.set(doc(db, 'skills', s.id), {
          ...buildSkillPayload(s),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });

      INITIAL_TIMELINE.forEach((t) => {
        batch.set(doc(db, 'timeline', t.id), {
          ...buildTimelinePayload(t),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });

      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'batch_seed');
    } finally {
      setSeeding(false);
    }
  }, []);

  const ensureSeededBeforeMutation = useCallback(async () => {
    if (!dbInitialized) {
      await seedInitialData();
    }
  }, [dbInitialized, seedInitialData]);

  const saveSiteProfile = useCallback(
    async (next: Omit<SiteProfile, 'initialized'>) => {
      try {
        await setDoc(doc(db, 'site_config', 'main'), buildProfilePayload(next));
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'site_config/main');
      }
    },
    [],
  );

  const createProject = useCallback(
    async (input: Omit<ProjectRecord, 'id'> & { id?: string }) => {
      await ensureSeededBeforeMutation();
      const id = sanitizeId(input.id || input.slug || input.title, 'proj');
      try {
        await setDoc(doc(db, 'projects', id), {
          ...buildProjectPayload(id, input),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return id;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `projects/${id}`);
      }
    },
    [ensureSeededBeforeMutation],
  );

  const updateProject = useCallback(
    async (id: string, input: Omit<ProjectRecord, 'id'>) => {
      await ensureSeededBeforeMutation();
      try {
        await updateDoc(doc(db, 'projects', id), {
          ...buildProjectPayload(id, input),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `projects/${id}`);
      }
    },
    [ensureSeededBeforeMutation],
  );

  const deleteProject = useCallback(
    async (id: string) => {
      await ensureSeededBeforeMutation();
      try {
        await deleteDoc(doc(db, 'projects', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `projects/${id}`);
      }
    },
    [ensureSeededBeforeMutation],
  );

  const createSkillGroup = useCallback(
    async (input: Omit<SkillGroupRecord, 'id'>) => {
      await ensureSeededBeforeMutation();
      const id = sanitizeId(input.category, 'skill');
      try {
        await setDoc(doc(db, 'skills', id), {
          ...buildSkillPayload(input),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return id;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `skills/${id}`);
      }
    },
    [ensureSeededBeforeMutation],
  );

  const updateSkillGroup = useCallback(
    async (id: string, input: Omit<SkillGroupRecord, 'id'>) => {
      await ensureSeededBeforeMutation();
      try {
        await updateDoc(doc(db, 'skills', id), {
          ...buildSkillPayload(input),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `skills/${id}`);
      }
    },
    [ensureSeededBeforeMutation],
  );

  const deleteSkillGroup = useCallback(
    async (id: string) => {
      await ensureSeededBeforeMutation();
      try {
        await deleteDoc(doc(db, 'skills', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `skills/${id}`);
      }
    },
    [ensureSeededBeforeMutation],
  );

  const createTimelineEntry = useCallback(
    async (input: Omit<TimelineEntryRecord, 'id'>) => {
      await ensureSeededBeforeMutation();
      const id = sanitizeId(`${input.type}-${input.title}`, 'timeline');
      try {
        await setDoc(doc(db, 'timeline', id), {
          ...buildTimelinePayload(input),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return id;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `timeline/${id}`);
      }
    },
    [ensureSeededBeforeMutation],
  );

  const updateTimelineEntry = useCallback(
    async (id: string, input: Omit<TimelineEntryRecord, 'id'>) => {
      await ensureSeededBeforeMutation();
      try {
        await updateDoc(doc(db, 'timeline', id), {
          ...buildTimelinePayload(input),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `timeline/${id}`);
      }
    },
    [ensureSeededBeforeMutation],
  );

  const deleteTimelineEntry = useCallback(
    async (id: string) => {
      await ensureSeededBeforeMutation();
      try {
        await deleteDoc(doc(db, 'timeline', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `timeline/${id}`);
      }
    },
    [ensureSeededBeforeMutation],
  );

  const submitContactInquiry = useCallback(
    async (input: {
      name: string;
      email: string;
      subject: string;
      message: string;
    }) => {
      const randHex = Math.random().toString(16).slice(2, 10).toUpperCase().padEnd(8, '0');
      const id = `inq-${Date.now().toString(36)}-${randHex.toLowerCase()}`;
      const refCode = `INQ-${randHex}`;

      const payload = {
        refCode,
        name: clip(input.name, 80),
        email: clip(input.email, 160),
        subject: clip(input.subject, 140),
        message: clip(input.message, 3000),
        status: 'new' as const,
        createdAt: serverTimestamp(),
      };

      try {
        await setDoc(doc(db, 'inquiries', id), payload);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `inquiries/${id}`);
      }

      // Best-effort parallel sync to backend API if available (non-blocking)
      void fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: payload.name,
          email: payload.email,
          subject: payload.subject,
          message: payload.message,
        }),
      }).catch(() => {});

      return {
        id: refCode,
        refCode,
        receivedAt: new Date().toISOString(),
      };
    },
    [],
  );

  const updateInquiryStatus = useCallback(
    async (id: string, status: ContactInquiry['status']) => {
      try {
        await updateDoc(doc(db, 'inquiries', id), { status });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `inquiries/${id}`);
      }
    },
    [],
  );

  const deleteInquiry = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'inquiries', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `inquiries/${id}`);
    }
  }, []);

  return (
    <PortfolioContext.Provider
      value={{
        profile,
        projects,
        skillGroups,
        timelineEntries,
        inquiries,
        dbInitialized,
        loadingData,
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
        submitContactInquiry,
        updateInquiryStatus,
        deleteInquiry,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used inside PortfolioProvider');
  }
  return ctx;
}
