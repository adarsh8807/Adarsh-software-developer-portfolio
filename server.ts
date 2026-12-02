import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { createServer as createViteServer } from 'vite';
import { PROJECT_SEO_MAP } from './src/data/seoProjects.ts';

interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  receivedAt: string;
}

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const INQUIRIES_FILE = path.resolve(DATA_DIR, 'inquiries.json');

// Sliding window rate limiter for /api/contact backup endpoint
const rateBuckets = new Map<string, number[]>();
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 20;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (rateBuckets.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (timestamps.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  rateBuckets.set(ip, timestamps);
  return false;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function injectProjectSeoHtml(html: string, rawPath: string, origin: string): string {
  const pathname = rawPath.split('?')[0];
  if (!pathname.startsWith('/projects/')) {
    return html;
  }
  const slug = pathname.replace('/projects/', '').replace(/\/$/, '');
  if (!Object.prototype.hasOwnProperty.call(PROJECT_SEO_MAP, slug)) {
    return html;
  }

  const seo = PROJECT_SEO_MAP[slug];
  const canonicalUrl = `${origin}/projects/${seo.slug}`;
  const imageUrl = `${origin}${seo.image}`;
  const safeTitle = escapeHtml(seo.title);
  const safeDesc = escapeHtml(seo.description);
  const safeKeywords = escapeHtml(seo.keywords.join(', '));
  const safeUrl = escapeHtml(canonicalUrl);
  const safeImg = escapeHtml(imageUrl);
  const safeImgAlt = escapeHtml(seo.imageAlt);

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: seo.title,
    applicationCategory: seo.category,
    operatingSystem: 'Web / Cross-Platform',
    description: seo.description,
    url: canonicalUrl,
    image: imageUrl,
    datePublished: seo.year,
    author: {
      '@type': 'Person',
      name: 'Adarsh Pandey',
      url: origin,
    },
    keywords: seo.keywords.join(', '),
  });

  return html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
      `<meta name="description" content="${safeDesc}" />`,
    )
    .replace(
      /<meta\s+name="keywords"\s+content="[^"]*"\s*\/?>/,
      `<meta name="keywords" content="${safeKeywords}" />\n    <link rel="canonical" href="${safeUrl}" />`,
    )
    .replace(
      /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/,
      `<meta property="og:type" content="${seo.ogType}" />`,
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
      `<meta property="og:title" content="${safeTitle}" />`,
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
      `<meta property="og:description" content="${safeDesc}" />`,
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
      `<meta property="og:url" content="${safeUrl}" />`,
    )
    .replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/,
      `<meta property="og:image" content="${safeImg}" />`,
    )
    .replace(
      /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/?>/,
      `<meta property="og:image:alt" content="${safeImgAlt}" />`,
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/,
      `<meta name="twitter:title" content="${safeTitle}" />`,
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/,
      `<meta name="twitter:description" content="${safeDesc}" />`,
    )
    .replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/,
      `<meta name="twitter:image" content="${safeImg}" />`,
    )
    .replace(
      /<script id="dynamic-seo-jsonld" type="application\/ld\+json">[\s\S]*?<\/script>/,
      `<script id="dynamic-seo-jsonld" type="application/ld+json">${jsonLd}</script>`,
    );
}

function escapePdfText(input: string): string {
  return input
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function buildResumePdfBuffer(): Buffer {
  const lines: Array<{ text: string; size: number; bold?: boolean; gap?: number }> = [
    { text: 'ADARSH PANDEY', size: 20, bold: true, gap: 24 },
    { text: 'Software Developer  |  Full Stack Developer  |  AI / ML Enthusiast', size: 10.5, gap: 15 },
    { text: 'India   |   a8807p@gmail.com   |   ADARSH.DEV', size: 9.5, gap: 22 },

    { text: 'PROFILE', size: 11, bold: true, gap: 14 },
    { text: 'Software developer pursuing TYBSc IT at Chandrabhan Sharma College of Art, Science & Commerce.', size: 9.5, gap: 13 },
    { text: 'Focused on scalable full-stack engineering, intelligent ML-enabled systems, and refined UI craft.', size: 9.5, gap: 20 },

    { text: 'EDUCATION', size: 11, bold: true, gap: 14 },
    { text: 'B.Sc. in Information Technology (TYBSc IT) - Pursuing', size: 10, bold: true, gap: 13 },
    { text: 'Chandrabhan Sharma College of Art, Science & Commerce, India', size: 9.5, gap: 20 },

    { text: 'EXPERIENCE & ACHIEVEMENTS', size: 11, bold: true, gap: 14 },
    { text: '- Full Stack Development Internship: End-to-end web application architecture, REST APIs, and UI delivery.', size: 9.5, gap: 13 },
    { text: '- Barclays Council Maharashtra Internship: Industry exposure to enterprise software workflows.', size: 9.5, gap: 13 },
    { text: '- Freelance & Startup Web Development: Production client interfaces, brand systems, and performance tuning.', size: 9.5, gap: 13 },
    { text: '- Certifications: Data Structures & Algorithms with AI/ML  |  Advanced Excel.', size: 9.5, gap: 13 },
    { text: '- Leadership: Tech Heist 2026 Organizer  |  Anchored Annual College Event Khwaish (Dec 2024).', size: 9.5, gap: 20 },

    { text: 'SELECTED PROJECTS', size: 11, bold: true, gap: 13 },
    { text: '1. College Leave Management System (CLMS) - React, TypeScript, Supabase, PostgreSQL', size: 9.5, gap: 11 },
    { text: '   Role-based multi-level approval workflow engine for academic leave governance.', size: 9, gap: 13 },
    { text: '2. KrishiMitra AI - React Native, AI Integration, REST APIs, OpenStreetMap', size: 9.5, gap: 11 },
    { text: '   AI-assisted AgriTech companion for crop diagnostics, mandi pricing, and buyer discovery.', size: 9, gap: 13 },
    { text: '3. YUGNOVA (yugnova-one.vercel.app) - React, Vite, Node.js', size: 9.5, gap: 11 },
    { text: '   Digital solutions studio platform for modern web engineering and digital growth.', size: 9, gap: 13 },
    { text: '4. The John Fitness - React, TypeScript, Tailwind CSS, Node.js', size: 9.5, gap: 11 },
    { text: '   Gym & coaching web platform with daily strength programs and trial bookings.', size: 9, gap: 13 },
    { text: '5. EcoConnect & AQI Monitor (College Projects) - React, Python, PostgreSQL, OpenStreetMap', size: 9.5, gap: 11 },
    { text: '   Campus sustainability hub & real-time PM2.5/PM10 Air Quality telemetry dashboard.', size: 9, gap: 17 },

    { text: 'TECHNICAL EXPERTISE', size: 11, bold: true, gap: 14 },
    { text: 'Languages: Java, Python, JavaScript, TypeScript, C, C++', size: 9.5, gap: 13 },
    { text: 'Frontend: React.js, React Native, HTML, CSS, Tailwind CSS, Material UI, Three.js', size: 9.5, gap: 13 },
    { text: 'Backend & DB: Spring Boot, Node.js, Express.js, REST APIs, MySQL, PostgreSQL, Supabase', size: 9.5, gap: 13 },
    { text: 'Foundations & Tools: DSA, DBMS, System Design, AI/ML Fundamentals, Git, GitHub, Postman, Figma', size: 9.5, gap: 14 },
  ];

  let y = 760;
  const streamChunks: string[] = ['BT'];
  for (const item of lines) {
    const font = item.bold ? '/F2' : '/F1';
    streamChunks.push(`${font} ${item.size} Tf`);
    streamChunks.push(`1 0 0 1 52 ${y} Tm`);
    streamChunks.push(`(${escapePdfText(item.text)}) Tj`);
    y -= item.gap ?? 14;
  }
  streamChunks.push('ET');
  const contentStream = streamChunks.join('\n');
  const streamByteLen = Buffer.byteLength(contentStream, 'utf8');

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${streamByteLen} >>\nstream\n${contentStream}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }
  const xrefStart = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  return Buffer.from(pdf, 'utf8');
}

async function saveInquiry(record: InquiryRecord): Promise<void> {
  if (!INQUIRIES_FILE.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid inquiry storage path');
  }
  await fs.mkdir(DATA_DIR, { recursive: true });
  let existing: InquiryRecord[] = [];
  try {
    const raw = await fs.readFile(INQUIRIES_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      existing = parsed;
    }
  } catch {
    existing = [];
  }
  existing.push(record);
  await fs.writeFile(INQUIRIES_FILE, JSON.stringify(existing, null, 2), 'utf8');
}

function getRequestOrigin(req: express.Request): string {
  if (process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL') {
    return process.env.APP_URL.replace(/\/$/, '');
  }
  const proto = req.protocol || 'http';
  const host = req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/resume', (_req, res) => {
    const pdfBuffer = buildResumePdfBuffer();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="Adarsh_Pandey_Resume_2026.pdf"');
    res.setHeader('Content-Length', String(pdfBuffer.length));
    res.send(pdfBuffer);
  });

  app.post('/api/contact', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        ok: false,
        error: 'Too many inquiries sent recently. Please wait a few minutes or email a8807p@gmail.com directly.',
      });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const email = typeof body?.email === 'string' ? body.email.trim() : '';
    const subject = typeof body?.subject === 'string' ? body.subject.trim() : '';
    const message = typeof body?.message === 'string' ? body.message.trim() : '';

    const fieldErrors: Record<string, string> = {};
    if (name.length < 2 || name.length > 80) {
      fieldErrors.name = 'Please enter your name (2–80 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 160) {
      fieldErrors.email = 'Please enter a valid email address.';
    }
    if (subject.length < 2 || subject.length > 140) {
      fieldErrors.subject = 'Please enter a subject (2–140 characters).';
    }
    if (message.length < 5 || message.length > 3000) {
      fieldErrors.message = 'Please enter a message (5–3000 characters).';
    }

    if (Object.keys(fieldErrors).length > 0) {
      res.status(400).json({
        ok: false,
        error: 'Please check the highlighted fields.',
        fieldErrors,
      });
      return;
    }

    const record: InquiryRecord = {
      id: `INQ-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      name,
      email,
      subject,
      message,
      receivedAt: new Date().toISOString(),
    };

    try {
      await saveInquiry(record);
      res.status(201).json({
        ok: true,
        id: record.id,
        receivedAt: record.receivedAt,
        recipient: 'a8807p@gmail.com',
      });
    } catch {
      res.status(500).json({
        ok: false,
        error: 'Unable to record your inquiry on the server right now. Please email a8807p@gmail.com directly.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    app.use('/projects/:slug', async (req, res, next) => {
      if (req.method !== 'GET') {
        next();
        return;
      }
      try {
        const rawHtml = await fs.readFile(path.resolve(process.cwd(), 'index.html'), 'utf8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawHtml);
        const withSeo = injectProjectSeoHtml(transformed, req.originalUrl, getRequestOrigin(req));
        res.status(200).set({ 'Content-Type': 'text/html' }).end(withSeo);
      } catch (err) {
        next(err);
      }
    });

    app.use('/admin', async (req, res, next) => {
      if (req.method !== 'GET') {
        next();
        return;
      }
      try {
        const rawHtml = await fs.readFile(path.resolve(process.cwd(), 'index.html'), 'utf8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawHtml);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(transformed);
      } catch (err) {
        next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', async (req, res) => {
      const rawHtml = await fs.readFile(path.resolve(distDir, 'index.html'), 'utf8');
      const withSeo = injectProjectSeoHtml(rawHtml, req.originalUrl, getRequestOrigin(req));
      res.status(200).set({ 'Content-Type': 'text/html' }).end(withSeo);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ADARSH.DEV server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
