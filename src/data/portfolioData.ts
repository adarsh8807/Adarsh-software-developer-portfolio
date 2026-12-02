export interface ProjectItem {
  id: string;
  index: string;
  slug: string;
  title: string;
  shortTitle: string;
  category: string;
  year: string;
  role: string;
  stack: string[];
  summary: string;
  image: string;
  imageAlt: string;
  introduction: string;
  problemStatement: string;
  solution: string;
  keyFeatures: string[];
  developmentProcess: Array<{
    phase: string;
    detail: string;
  }>;
  challengesAndLearnings: string[];
  architectureHighlight: string;
  githubUrl: string;
  liveUrl?: string;
  liveDemoNote: string;
  metrics: Array<{ label: string; value: string }>;
}

export interface EthosItem {
  title: string;
  detail: string;
}

export interface SiteProfile {
  brand: string;
  fullName: string;
  roles: string[];
  tagline: string;
  heroSubline: string;
  heroLines: string[];
  location: string;
  availability: string;
  email: string;
  github: string;
  linkedin: string;
  portraitImage: string;
  educationDegree: string;
  educationInstitution: string;
  educationStatus: string;
  aboutBio: string;
  aboutSecondary: string;
  aboutEthos: EthosItem[];
  initialized: boolean;
}

export interface ContactInquiry {
  id: string;
  refCode: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'new' | 'read' | 'replied';
  createdAtIso: string;
}

export interface SkillGroup {
  id?: string;
  order?: number;
  index: string;
  category: string;
  items: string[];
  description: string;
}

export interface TimelineEntry {
  id?: string;
  order?: number;
  index: string;
  period: string;
  type: 'Internship' | 'Freelance' | 'Certification' | 'Leadership';
  title: string;
  organization: string;
  summary: string;
  details: string[];
  credentialLabel: string;
}

export const PERSONAL_INFO = {
  brand: 'ADARSH.DEV',
  fullName: 'Adarsh Pandey',
  roles: ['Software Developer', 'Full Stack Developer', 'AI / ML Enthusiast'],
  tagline: 'I build modern digital products by combining software engineering, creative design and intelligent technology.',
  heroSubline:
    "Hi, I'm Adarsh Pandey — a software developer passionate about building scalable applications, intelligent systems and memorable digital experiences.",
  location: 'India',
  education: {
    degree: 'TYBSc IT (Third Year B.Sc. Information Technology)',
    institution: 'Chandrabhan Sharma College of Art, Science & Commerce',
    status: 'Currently Pursuing',
  },
  availability: 'Available for Software, Full Stack & ML internships or fresher roles · 2026',
  email: 'a8807p@gmail.com',
  github: 'https://github.com/adarshpandey-dev',
  linkedin: 'https://www.linkedin.com/in/adarsh-pandey-dev/',
  portraitImage: '/src/assets/images/adarsh_bw_editorial_portrait_1796052686974.jpg',
};

export const DEFAULT_SITE_PROFILE: SiteProfile = {
  brand: PERSONAL_INFO.brand,
  fullName: PERSONAL_INFO.fullName,
  roles: [...PERSONAL_INFO.roles],
  tagline: PERSONAL_INFO.tagline,
  heroSubline: PERSONAL_INFO.heroSubline,
  heroLines: ['DESIGNING', 'AND BUILDING', 'THE DIGITAL', 'FUTURE.'],
  location: PERSONAL_INFO.location,
  availability: PERSONAL_INFO.availability,
  email: PERSONAL_INFO.email,
  github: PERSONAL_INFO.github,
  linkedin: PERSONAL_INFO.linkedin,
  portraitImage: PERSONAL_INFO.portraitImage,
  educationDegree: PERSONAL_INFO.education.degree,
  educationInstitution: PERSONAL_INFO.education.institution,
  educationStatus: PERSONAL_INFO.education.status,
  aboutBio:
    "Hey, I'm Adarsh. I enjoy turning ideas into practical digital solutions. My interests include full-stack engineering, artificial intelligence, application development and creative technology.",
  aboutSecondary:
    'I build modern digital products by combining software engineering, creative design and intelligent technology. Currently seeking Software Developer, Full Stack Developer, and Machine Learning Engineer internships or fresher opportunities where clean engineering and high product craft matter.',
  aboutEthos: [
    {
      title: 'Problem-Solving Mindset',
      detail:
        'Breaking complex requirements into clean data structures, state machines, and reliable API contracts.',
    },
    {
      title: 'Quick Learning & Adaptability',
      detail:
        'Moving seamlessly across Java, Python, TypeScript, React Native, and modern web engineering stacks.',
    },
    {
      title: 'Continuous Improvement',
      detail:
        'Refining code readability, performance, and visual polish with every iteration and engineering review.',
    },
    {
      title: 'Full-Stack & AI / ML Focus',
      detail:
        'Combining scalable software engineering with applied machine learning and thoughtful interaction design.',
    },
  ],
  initialized: false,
};

export const PROJECTS: ProjectItem[] = [
  {
    id: 'clms',
    index: '01',
    slug: 'college-leave-management-system',
    title: 'College Leave Management System (CLMS)',
    shortTitle: 'CLMS Platform',
    category: 'Full Stack Web Application',
    year: '2025',
    role: 'Lead Full Stack Architect',
    stack: ['React', 'TypeScript', 'Supabase', 'PostgreSQL', 'Tailwind CSS'],
    summary:
      'A role-based college leave management system engineered with multi-level approval workflows and strict row-level governance.',
    image: '/src/assets/images/project_clms_showcase_1796050950819.jpg',
    imageAlt: 'College Leave Management System editorial dashboard mockup on matte-black laptop',
    introduction:
      'Campus administration relies heavily on fragmented paper forms and informal email threads for student and faculty leave tracking. CLMS replaces manual routing with an auditable, role-based web platform tailored for academic hierarchies.',
    problemStatement:
      'Departments struggled with delayed approvals, lost paper slips, unclear escalation chains across mentors, HODs, and principals, and zero centralized visibility into attendance impact.',
    solution:
      'Engineered a PostgreSQL-backed workflow state machine inside Supabase with Row Level Security policies, deterministic multi-stage transitions (Student -> Class Coordinator -> HOD -> Admin), and real-time status notifications.',
    keyFeatures: [
      'Role-based access control across Student, Faculty Coordinator, HOD, and Principal portals',
      'Deterministic multi-level approval pipeline with audit timestamps and rejection reasoning',
      'PostgreSQL Row Level Security enforcing strict tenant and departmental data boundaries',
      'Instant leave balance summaries, calendar conflict checks, and printable approval records',
    ],
    developmentProcess: [
      {
        phase: '01. Domain Modeling',
        detail: 'Mapped institutional leave policies into normalized PostgreSQL schemas and finite-state approval rules.',
      },
      {
        phase: '02. Type-Safe API & Auth',
        detail: 'Built TypeScript service layers over Supabase Auth and PostgreSQL RPCs to eliminate invalid state transitions.',
      },
      {
        phase: '03. Editorial Dashboard UI',
        detail: 'Designed a high-clarity React & Tailwind interface prioritizing rapid review queues for faculty.',
      },
    ],
    challengesAndLearnings: [
      'Designing PostgreSQL RLS policies that stay performant during multi-table joins across departments.',
      'Preventing race conditions when two reviewers act on an escalated request simultaneously.',
      'Balancing strict institutional auditability with an effortless 30-second mobile submission flow for students.',
    ],
    architectureHighlight: 'Relational state machine with RLS-enforced role boundaries and zero-ambiguity audit trails.',
    githubUrl: 'https://github.com/adarshpandey-dev/clms-portal',
    liveDemoNote: 'Interactive workflow architecture & role preview available in case study.',
    metrics: [
      { label: 'Approval Stages', value: '3-Tier' },
      { label: 'Access Control', value: 'PostgreSQL RLS' },
      { label: 'Type Coverage', value: '100% TS' },
    ],
  },
  {
    id: 'krishimitra',
    index: '02',
    slug: 'krishimitra-ai',
    title: 'KrishiMitra AI',
    shortTitle: 'KrishiMitra AI',
    category: 'AI / AgriTech',
    year: '2025',
    role: 'Mobile & AI Integration Engineer',
    stack: ['React Native', 'AI Integration', 'REST APIs', 'OpenStreetMap'],
    summary:
      'An intelligent agriculture platform built to empower Indian farmers with crop guidance, disease detection, mandi prices, and local buyer discovery.',
    image: '/src/assets/images/project_krishimitra_showcase_1796050951477.jpg',
    imageAlt: 'KrishiMitra AI smartphone application displaying crop diagnostics on dark slate in agricultural field',
    introduction:
      'Smallholder farmers often make critical sowing, pesticide, and selling decisions without timely agronomic intelligence or transparent regional market pricing. KrishiMitra AI consolidates field intelligence into a fast mobile companion.',
    problemStatement:
      'Existing agri-apps are cluttered, slow on low-bandwidth rural connections, and separate disease identification from local buyer discovery and live market pricing.',
    solution:
      'Built a lightweight React Native experience integrating AI-assisted crop guidance and disease diagnostics, live commodity price feeds, and OpenStreetMap geospatial discovery for nearby mandis and verified buyers.',
    keyFeatures: [
      'AI-powered crop advisory and leaf-disease symptom guidance tailored to seasonal cycles',
      'Interactive OpenStreetMap integration locating nearby agricultural markets and procurement hubs',
      'Real-time regional mandi price lookup with historical trend indicators',
      'Low-bandwidth-friendly mobile UX designed for clarity in bright outdoor conditions',
    ],
    developmentProcess: [
      {
        phase: '01. Field Research',
        detail: 'Identified high-friction workflows around disease identification and transparent regional mandi discovery.',
      },
      {
        phase: '02. Geospatial & API Layer',
        detail: 'Integrated OpenStreetMap tile routing and structured REST adapters for crop & price data.',
      },
      {
        phase: '03. AI Advisory Pipeline',
        detail: 'Connected structured prompt pipelines for actionable, localized crop care recommendations.',
      },
    ],
    challengesAndLearnings: [
      'Optimizing map tile caching and image payloads so the app remains responsive on 3G/4G rural networks.',
      'Translating technical agronomic diagnoses into concise, actionable steps farmers can apply immediately.',
      'Designing high-contrast mobile typography readable under direct sunlight.',
    ],
    architectureHighlight: 'Offline-resilient React Native client paired with geospatial OSM discovery and AI inference APIs.',
    githubUrl: 'https://github.com/adarshpandey-dev/krishimitra-ai',
    liveDemoNote: 'Mobile architecture blueprint & field workflow preview available.',
    metrics: [
      { label: 'Core Modules', value: '4 Pillars' },
      { label: 'Mapping Engine', value: 'OpenStreetMap' },
      { label: 'Platform', value: 'React Native' },
    ],
  },
  {
    id: 'yugnova',
    index: '03',
    slug: 'yugnova',
    title: 'YUGNOVA',
    shortTitle: 'YUGNOVA',
    category: 'Software & Digital Solutions',
    year: '2025',
    role: 'Founder & Full Stack Developer',
    stack: ['React', 'Vite', 'Node.js', 'Tailwind CSS'],
    summary:
      'A digital services brand focused on modern web engineering, custom software solutions, and performance-driven digital growth.',
    image: '/src/assets/images/project_yugnova_showcase_1796050951679.jpg',
    imageAlt: 'YUGNOVA studio desktop showcase displaying Swiss editorial web layout on concrete table',
    introduction:
      'YUGNOVA was founded to deliver agency-grade software engineering and digital brand systems to emerging startups and local businesses looking to modernize their online presence.',
    problemStatement:
      'Growing businesses frequently choose between generic slow templates or expensive traditional agencies with rigid turnaround cycles.',
    solution:
      'Architected a high-speed React + Vite + Node.js web platform and modular delivery stack enabling rapid, bespoke product launches with strong Core Web Vitals and conversion clarity.',
    keyFeatures: [
      'Custom-engineered brand flagship with editorial typography and sub-second page transitions',
      'Service architecture covering custom web apps, software automation, and digital marketing',
      'Node.js backend integration for client discovery briefs and automated inquiry routing',
      'SEO-ready semantic markup and responsive fluid layouts across every screen size',
    ],
    developmentProcess: [
      {
        phase: '01. Brand & Positioning',
        detail: 'Defined a sharp Swiss-editorial visual identity separating YUGNOVA from generic agencies.',
      },
      {
        phase: '02. Performance Engineering',
        detail: 'Built with Vite code-splitting, semantic HTML, and zero-bloat CSS bundles.',
      },
      {
        phase: '03. Client Delivery Pipeline',
        detail: 'Standardized reusable component primitives and Node.js APIs for rapid client turnarounds.',
      },
    ],
    challengesAndLearnings: [
      'Translating diverse client business models into clean, cohesive digital narratives.',
      'Maintaining high visual craft without sacrificing Lighthouse performance or accessibility.',
      'Managing end-to-end scope from discovery workshops to production deployment.',
    ],
    architectureHighlight: 'Modular React + Vite frontend paired with lean Node.js service endpoints.',
    githubUrl: 'https://github.com/adarshpandey-dev/yugnova-web',
    liveUrl: 'https://yugnova-one.vercel.app/',
    liveDemoNote: 'Live production website deployed on Vercel at yugnova-one.vercel.app.',
    metrics: [
      { label: 'Focus', value: 'Web & Software' },
      { label: 'Build Tool', value: 'Vite + Node' },
      { label: 'Deployment', value: 'Vercel Live' },
    ],
  },
  {
    id: 'john-fitness',
    index: '04',
    slug: 'the-john-fitness',
    title: 'The John Fitness',
    shortTitle: 'The John Fitness',
    category: 'Web Application & Brand Experience',
    year: '2025',
    role: 'Full Stack & UI Developer',
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Node.js'],
    summary:
      'A high-impact fitness studio and personal training web platform featuring structured strength programs, coach booking, and membership tiers.',
    image: '/src/assets/images/project_john_fitness_showcase_1796106314896.jpg',
    imageAlt: 'The John Fitness dark-mode training platform displayed on matte-black laptop in studio gym',
    introduction:
      'The John Fitness needed a sharp, conversion-ready digital flagship reflecting the discipline and energy of a modern strength and conditioning studio.',
    problemStatement:
      'Local fitness studios often rely on fragmented Instagram links and static flyers, making it difficult for prospective members to compare coaching plans or book trial sessions.',
    solution:
      'Built a responsive React and TypeScript web platform showcasing daily strength and mobility programs, trainer credentials, transparent membership comparisons, and frictionless trial inquiries.',
    keyFeatures: [
      'Structured program explorer covering Strength, Mobility, and Conditioning tracks',
      'Interactive membership comparison and trial-session inquiry workflow',
      'Coach profiles with specialized training focus and weekly studio schedules',
      'Mobile-first responsive layout engineered for fast gym-floor browsing',
    ],
    developmentProcess: [
      {
        phase: '01. Visual Direction',
        detail: 'Paired high-contrast athletic typography with crisp dark surfaces and electric accents.',
      },
      {
        phase: '02. Component Architecture',
        detail: 'Created reusable program schedules, trainer cards, and validated lead-capture forms.',
      },
      {
        phase: '03. Optimization',
        detail: 'Tuned responsive breakpoints and lazy asset loading for rapid mobile performance.',
      },
    ],
    challengesAndLearnings: [
      'Structuring dense class timetables so visitors can scan daily slots in under 5 seconds.',
      'Designing bold athletic aesthetics while maintaining strong WCAG contrast across dark cards.',
      'Integrating clean lead capture without multi-step signup friction.',
    ],
    architectureHighlight: 'High-contrast athletic design system backed by modular React components and validated booking APIs.',
    githubUrl: 'https://github.com/adarshpandey-dev/the-john-fitness',
    liveDemoNote: 'Full studio program architecture and responsive UI breakdown documented below.',
    metrics: [
      { label: 'Tracks', value: '3 Programs' },
      { label: 'Interface', value: 'Responsive Web' },
      { label: 'Focus', value: 'Lead Conversion' },
    ],
  },
  {
    id: 'ecoconnect',
    index: '05',
    slug: 'ecoconnect',
    title: 'EcoConnect',
    shortTitle: 'EcoConnect',
    category: 'College Project · Sustainability Tech',
    year: '2025',
    role: 'Full Stack Developer',
    stack: ['React', 'Node.js', 'Express.js', 'PostgreSQL', 'OpenStreetMap'],
    summary:
      'A campus and community sustainability platform connecting volunteers, recycling drop-off hubs, and measurable environmental drives.',
    image: '/src/assets/images/project_ecoconnect_showcase_1796106315641.jpg',
    imageAlt: 'EcoConnect sustainability and community recycling map interface on tablet',
    introduction:
      'Developed as a flagship college project, EcoConnect bridges student communities and neighborhood sustainability initiatives by making local recycling centers and green drives visible and actionable.',
    problemStatement:
      'Students and residents want to participate in e-waste recycling and clean-up drives, but lack a centralized map of verified drop-off points and measurable community impact.',
    solution:
      'Engineered an interactive geospatial web application backed by Node.js and PostgreSQL where users locate nearby collection centers, RSVP for campus eco-drives, and log recycled weight metrics.',
    keyFeatures: [
      'Interactive map locating verified e-waste, plastic, and paper recycling hubs',
      'Campus eco-drive event scheduler with participant registration and impact tallies',
      'Personal & community sustainability ledger tracking kilograms recycled and CO2 offset',
      'Clean RESTful backend storing drive schedules, center coordinates, and participation logs',
    ],
    developmentProcess: [
      {
        phase: '01. Campus Need Discovery',
        detail: 'Surveyed student volunteers to pinpoint gaps in local recycling awareness and event coordination.',
      },
      {
        phase: '02. Geospatial Backend',
        detail: 'Modeled drop-off locations and impact records in PostgreSQL exposed via Express.js REST routes.',
      },
      {
        phase: '03. Map-First Interface',
        detail: 'Built a crisp, distraction-free React interface putting map discovery and impact stats front and center.',
      },
    ],
    challengesAndLearnings: [
      'Keeping map pin clustering clean and legible across dense urban campus neighborhoods.',
      'Designing motivating community impact metrics without resorting to cluttered gamification.',
      'Structuring relational tables to aggregate verified recycling totals accurately.',
    ],
    architectureHighlight: 'Geospatial React frontend paired with Express.js REST APIs and PostgreSQL impact aggregation.',
    githubUrl: 'https://github.com/adarshpandey-dev/ecoconnect',
    liveDemoNote: 'College sustainability project architecture and database schema documented.',
    metrics: [
      { label: 'Scope', value: 'College Project' },
      { label: 'Mapping', value: 'OpenStreetMap' },
      { label: 'Backend', value: 'Node + Postgres' },
    ],
  },
  {
    id: 'aqi-monitor',
    index: '06',
    slug: 'aqi-monitor',
    title: 'AQI Monitor',
    shortTitle: 'AQI Monitor',
    category: 'College Project · Data & ML Analytics',
    year: '2025',
    role: 'Data & Full Stack Engineer',
    stack: ['Python', 'React', 'TypeScript', 'REST APIs', 'Tailwind CSS'],
    summary:
      'A real-time Air Quality Index telemetry and analytics college project tracking PM2.5, PM10, pollutant trends, and health advisories.',
    image: '/src/assets/images/project_aqi_showcase_1796106316865.jpg',
    imageAlt: 'AQI Monitor environmental telemetry dashboard on ultrawide monitor overlooking city',
    introduction:
      'Urban air quality fluctuates rapidly across hours and localities. Built as a technical college project, AQI Monitor transforms raw particulate sensor and API feeds into clear, actionable environmental intelligence.',
    problemStatement:
      'Public environmental portals often present raw numerical tables without contextual health thresholds, historical hourly comparisons, or pollutant-by-pollutant breakdowns.',
    solution:
      'Created a Python-powered data ingestion and analytics pipeline paired with a React + TypeScript telemetry dashboard displaying live AQI gauges, PM2.5 / PM10 / NO2 time-series charts, and location comparisons.',
    keyFeatures: [
      'Real-time AQI gauge classification (Good, Moderate, Unhealthy) with explicit health guidance',
      'Time-series visualizations for PM2.5, PM10, Ozone (O3), and Nitrogen Dioxide (NO2)',
      'Multi-station comparison view highlighting hourly spikes and 24-hour rolling trends',
      'Python analytical backend computing rolling averages and short-horizon trend indicators',
    ],
    developmentProcess: [
      {
        phase: '01. Data Pipeline Setup',
        detail: 'Built Python ingestion scripts normalizing environmental API payloads and handling missing sensor intervals.',
      },
      {
        phase: '02. Index Calibration',
        detail: 'Implemented standard sub-index breakpoint calculations for PM2.5 and PM10 pollutants.',
      },
      {
        phase: '03. Telemetry Dashboard',
        detail: 'Crafted a high-contrast dark telemetry UI using tabular numerals and crisp multi-chart alignment.',
      },
    ],
    challengesAndLearnings: [
      'Normalizing inconsistent sampling intervals across multiple city monitoring stations.',
      'Designing dark-mode charts that preserve clear visual hierarchy between primary AQI and secondary pollutants.',
      'Combining Python data processing cleanly with a responsive TypeScript frontend.',
    ],
    architectureHighlight: 'Python pollutant sub-index pipeline feeding a tabular-numeral React telemetry interface.',
    githubUrl: 'https://github.com/adarshpandey-dev/aqi-monitor',
    liveDemoNote: 'Environmental telemetry architecture and pollutant calculation breakdown included.',
    metrics: [
      { label: 'Pollutants', value: 'PM2.5 · PM10 · NO2' },
      { label: 'Analytics', value: 'Python Pipeline' },
      { label: 'Frontend', value: 'React + TS' },
    ],
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    index: '01',
    category: 'Programming',
    items: ['Java', 'Python', 'JavaScript', 'TypeScript', 'C', 'C++'],
    description: 'Core languages for systems programming, algorithmic problem solving, and full-stack delivery.',
  },
  {
    index: '02',
    category: 'Frontend',
    items: ['React.js', 'React Native', 'HTML5', 'CSS3', 'Tailwind CSS', 'Material UI', 'Three.js'],
    description: 'Component architecture, mobile cross-platform UI, and interactive WebGL experiences.',
  },
  {
    index: '03',
    category: 'Backend',
    items: ['Java', 'Spring Boot', 'Node.js', 'Express.js', 'REST APIs'],
    description: 'Structured server architectures, authentication boundaries, and scalable API design.',
  },
  {
    index: '04',
    category: 'Database',
    items: ['MySQL', 'PostgreSQL', 'Supabase'],
    description: 'Relational schema modeling, query optimization, and row-level security policies.',
  },
  {
    index: '05',
    category: 'Tools',
    items: ['Git', 'GitHub', 'VS Code', 'Postman', 'Figma'],
    description: 'Version control workflows, API verification, and design-to-code handoff.',
  },
  {
    index: '06',
    category: 'Additional',
    items: ['Data Structures & Algorithms', 'DBMS', 'System Design', 'AI / ML Fundamentals'],
    description: 'Computer science foundations powering reliable software and intelligent features.',
  },
];

export const TIMELINE_ENTRIES: TimelineEntry[] = [
  {
    index: '01',
    period: '2025 — Present',
    type: 'Freelance',
    title: 'Freelance & Startup Web Development',
    organization: 'YUGNOVA & Independent Clients',
    summary:
      'Architecting custom websites, web applications, and digital growth systems for startups and emerging brands.',
    details: [
      'Delivered end-to-end React, Vite, and Node.js builds from wireframes in Figma to production deployment.',
      'Focused on fast page loads, responsive mobile ergonomics, and clear product storytelling.',
    ],
    credentialLabel: 'Client Portfolio · Available on Request',
  },
  {
    index: '02',
    period: '2025',
    type: 'Internship',
    title: 'Full Stack Development Internship',
    organization: 'Engineering & Product Team',
    summary:
      'Built production frontend modules, RESTful backend endpoints, and relational database integrations in an agile team.',
    details: [
      'Implemented reusable React & TypeScript UI workflows connected to Node.js and SQL backends.',
      'Participated in code reviews, API testing via Postman, and Git feature-branch workflows.',
    ],
    credentialLabel: 'Internship Completion · Details Editable',
  },
  {
    index: '03',
    period: '2024 — 2025',
    type: 'Internship',
    title: 'Barclays Council Maharashtra Internship',
    organization: 'Barclays Council Maharashtra',
    summary:
      'Industry training and structured professional exposure to enterprise technology standards, teamwork, and problem-solving.',
    details: [
      'Strengthened professional communication, structured analytical thinking, and workplace readiness.',
      'Applied technical foundations alongside collaborative project reviews.',
    ],
    credentialLabel: 'Program Record · Barclays Council Maharashtra',
  },
  {
    index: '04',
    period: '2026',
    type: 'Leadership',
    title: 'Tech Heist 2026 — Organizing Committee',
    organization: 'Chandrabhan Sharma College Tech Fest',
    summary:
      'Co-organized technical competitions, logistics, and participant coordination for Tech Heist 2026.',
    details: [
      'Coordinated technical challenge tracks, registration flows, and live event scheduling.',
      'Collaborated across student teams to deliver a smooth, high-energy tech event.',
    ],
    credentialLabel: 'Event Leadership · 2026',
  },
  {
    index: '05',
    period: '2025',
    type: 'Certification',
    title: 'DSA with AI / ML Certificate',
    organization: 'Technical Certification Program',
    summary:
      'Completed intensive coursework combining Data Structures & Algorithms with foundational Artificial Intelligence & Machine Learning concepts.',
    details: [
      'Covered trees, graphs, dynamic programming, algorithmic complexity, and supervised ML workflows.',
      'Applied structured problem-solving patterns in Python and Java.',
    ],
    credentialLabel: 'Verified Coursework · Certificate Slot Ready',
  },
  {
    index: '06',
    period: '2024',
    type: 'Certification',
    title: 'Advanced Excel Certificate',
    organization: 'Analytics & Productivity Certification',
    summary:
      'Mastered complex data modeling, pivot analytics, lookup formulas, and structured reporting workflows.',
    details: [
      'Built automated summary workbooks for structured academic and operational datasets.',
    ],
    credentialLabel: 'Certification · Certificate Slot Ready',
  },
  {
    index: '07',
    period: 'December 2024',
    type: 'Leadership',
    title: 'Anchored Annual College Event — Khwaish',
    organization: 'Chandrabhan Sharma College of Art, Science & Commerce',
    summary:
      'Served as stage anchor for the annual cultural & student showcase Khwaish in December 2024.',
    details: [
      'Hosted live stage segments, coordinated transitions between performers, and engaged hundreds of attendees.',
    ],
    credentialLabel: 'Stage & Communication · Dec 2024',
  },
];
