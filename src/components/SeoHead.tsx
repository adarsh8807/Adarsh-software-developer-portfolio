import { useEffect } from 'react';
import { type ProjectItem } from '../data/portfolioData';
import { HOME_SEO_META, PROJECT_SEO_MAP } from '../data/seoProjects';

interface SeoHeadProps {
  activeProject: ProjectItem | null;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function upsertJsonLd(data: Record<string, unknown>) {
  const id = 'dynamic-seo-jsonld';
  let script = document.getElementById(id) as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

export default function SeoHead({ activeProject }: SeoHeadProps) {
  useEffect(() => {
    const origin = window.location.origin;
    const currentUrl = `${origin}${window.location.pathname}`;

    if (activeProject) {
      const seo = PROJECT_SEO_MAP[activeProject.slug];
      const title = seo?.title ?? `${activeProject.title} | ADARSH.DEV`;
      const description = seo?.description ?? activeProject.summary;
      const imagePath = seo?.image ?? activeProject.image;
      const absoluteImage = imagePath.startsWith('http') ? imagePath : `${origin}${imagePath}`;

      document.title = title;
      upsertCanonical(currentUrl);

      upsertMeta('name', 'description', description);
      upsertMeta('name', 'keywords', (seo?.keywords ?? activeProject.stack).join(', '));

      upsertMeta('property', 'og:type', 'article');
      upsertMeta('property', 'og:site_name', 'ADARSH.DEV');
      upsertMeta('property', 'og:title', title);
      upsertMeta('property', 'og:description', description);
      upsertMeta('property', 'og:url', currentUrl);
      upsertMeta('property', 'og:image', absoluteImage);
      upsertMeta('property', 'og:image:alt', activeProject.imageAlt);

      upsertMeta('name', 'twitter:card', 'summary_large_image');
      upsertMeta('name', 'twitter:title', title);
      upsertMeta('name', 'twitter:description', description);
      upsertMeta('name', 'twitter:image', absoluteImage);

      upsertJsonLd({
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: activeProject.title,
        applicationCategory: activeProject.category,
        operatingSystem: 'Web / Cross-Platform',
        description,
        url: currentUrl,
        image: absoluteImage,
        datePublished: activeProject.year,
        author: {
          '@type': 'Person',
          name: 'Adarsh Pandey',
          url: origin,
        },
        keywords: activeProject.stack.join(', '),
      });
    } else {
      const absoluteImage = `${origin}${HOME_SEO_META.ogImage}`;
      document.title = HOME_SEO_META.title;
      upsertCanonical(currentUrl);

      upsertMeta('name', 'description', HOME_SEO_META.description);
      upsertMeta(
        'name',
        'keywords',
        'Adarsh Pandey, ADARSH.DEV, Full Stack Developer, Software Developer, Machine Learning, React, TypeScript, Three.js Portfolio',
      );

      upsertMeta('property', 'og:type', 'website');
      upsertMeta('property', 'og:site_name', 'ADARSH.DEV');
      upsertMeta('property', 'og:title', HOME_SEO_META.title);
      upsertMeta('property', 'og:description', HOME_SEO_META.description);
      upsertMeta('property', 'og:url', currentUrl);
      upsertMeta('property', 'og:image', absoluteImage);
      upsertMeta('property', 'og:image:alt', HOME_SEO_META.ogImageAlt);

      upsertMeta('name', 'twitter:card', 'summary_large_image');
      upsertMeta('name', 'twitter:title', HOME_SEO_META.title);
      upsertMeta('name', 'twitter:description', HOME_SEO_META.description);
      upsertMeta('name', 'twitter:image', absoluteImage);

      upsertJsonLd({
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: 'Adarsh Pandey',
        alternateName: 'ADARSH.DEV',
        url: origin,
        image: `${origin}/assets/aistudio/adarsh_image_-50kb_d69c22f3.jpeg`,
        jobTitle: 'Software Developer & Full Stack Engineer',
        description: HOME_SEO_META.description,
        email: 'mailto:a8807p@gmail.com',
        address: {
          '@type': 'PostalAddress',
          addressCountry: 'IN',
        },
        alumniOf: {
          '@type': 'CollegeOrUniversity',
          name: 'Chandrabhan Sharma College of Art, Science & Commerce',
        },
      });
    }
  }, [activeProject]);

  return null;
}
