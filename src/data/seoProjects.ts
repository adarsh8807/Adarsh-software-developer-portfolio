export interface ProjectSeoMeta {
  slug: string;
  title: string;
  description: string;
  ogType: 'website' | 'article';
  image: string;
  imageAlt: string;
  category: string;
  keywords: string[];
  year: string;
}

export const HOME_SEO_META = {
  title: 'ADARSH.DEV — Adarsh Pandey | Software & Full Stack Developer',
  description:
    'Portfolio of Adarsh Pandey — Software Developer, Full Stack Engineer, and AI/ML Enthusiast building scalable web applications and interactive digital products.',
  ogImage: '/src/assets/images/project_clms_showcase_1796050950819.jpg',
  ogImageAlt: 'ADARSH.DEV creative developer portfolio project showcase',
};

export const PROJECT_SEO_MAP: Record<string, ProjectSeoMeta> = {
  'college-leave-management-system': {
    slug: 'college-leave-management-system',
    title: 'CLMS Case Study — College Leave Management | ADARSH.DEV',
    description:
      'Role-based college leave management platform built with React, TypeScript, Supabase, and PostgreSQL RLS for multi-tier academic approval workflows.',
    ogType: 'article',
    image: '/src/assets/images/project_clms_showcase_1796050950819.jpg',
    imageAlt: 'College Leave Management System editorial dashboard mockup on matte-black laptop',
    category: 'Full Stack Web Application',
    keywords: ['React', 'TypeScript', 'Supabase', 'PostgreSQL', 'Row Level Security', 'CLMS'],
    year: '2025',
  },
  'krishimitra-ai': {
    slug: 'krishimitra-ai',
    title: 'KrishiMitra AI — AgriTech Mobile Platform | ADARSH.DEV',
    description:
      'Intelligent Indian AgriTech app built with React Native, AI crop guidance, regional mandi pricing, and OpenStreetMap buyer discovery.',
    ogType: 'article',
    image: '/src/assets/images/project_krishimitra_showcase_1796050951477.jpg',
    imageAlt: 'KrishiMitra AI smartphone application displaying crop diagnostics on dark slate',
    category: 'AI / AgriTech',
    keywords: ['React Native', 'AgriTech', 'AI Integration', 'OpenStreetMap', 'KrishiMitra AI'],
    year: '2025',
  },
  yugnova: {
    slug: 'yugnova',
    title: 'YUGNOVA — Web & Digital Solutions Studio | ADARSH.DEV',
    description:
      'High-performance digital solutions studio platform engineered with React, Vite, and Node.js for custom web development and brand growth.',
    ogType: 'article',
    image: '/src/assets/images/project_yugnova_showcase_1796050951679.jpg',
    imageAlt: 'YUGNOVA studio desktop showcase displaying Swiss editorial web layout',
    category: 'Software & Digital Solutions',
    keywords: ['React', 'Vite', 'Node.js', 'Tailwind CSS', 'YUGNOVA', 'Web Engineering'],
    year: '2025',
  },
  'the-john-fitness': {
    slug: 'the-john-fitness',
    title: 'The John Fitness — Coaching & Gym Platform | ADARSH.DEV',
    description:
      'Modern fitness and personal training web platform featuring structured workout programs, membership plans, and trainer scheduling.',
    ogType: 'article',
    image: '/src/assets/images/project_john_fitness_showcase_1796106314896.jpg',
    imageAlt: 'The John Fitness dark-mode training platform displayed on matte-black laptop in studio gym',
    category: 'Web Application & Brand Experience',
    keywords: ['React', 'TypeScript', 'Tailwind CSS', 'Fitness Platform', 'The John Fitness'],
    year: '2025',
  },
  ecoconnect: {
    slug: 'ecoconnect',
    title: 'EcoConnect — Campus Sustainability Network | ADARSH.DEV',
    description:
      'College sustainability platform connecting students and local communities around recycling drop-offs, eco-drives, and carbon impact tracking.',
    ogType: 'article',
    image: '/src/assets/images/project_ecoconnect_showcase_1796106315641.jpg',
    imageAlt: 'EcoConnect sustainability and community recycling map interface on tablet',
    category: 'College Project · Sustainability Tech',
    keywords: ['React', 'Node.js', 'PostgreSQL', 'Maps', 'EcoConnect', 'Sustainability'],
    year: '2025',
  },
  'aqi-monitor': {
    slug: 'aqi-monitor',
    title: 'AQI Monitor — Air Quality Index Telemetry | ADARSH.DEV',
    description:
      'College environmental telemetry system tracking real-time PM2.5, PM10, AQI thresholds, historical air quality trends, and health advisories.',
    ogType: 'article',
    image: '/src/assets/images/project_aqi_showcase_1796106316865.jpg',
    imageAlt: 'AQI Monitor environmental telemetry dashboard on ultrawide monitor overlooking city',
    category: 'College Project · Data & ML Analytics',
    keywords: ['Python', 'React', 'APIs', 'Air Quality Index', 'PM2.5', 'Data Visualization'],
    year: '2025',
  },
};
