import type { Metadata } from 'next';

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://iefosa.me').replace(/\/$/, '');
export const siteName = 'Efosa Igbinehi';
export const siteDescription = 'Freelance AI and software engineer in Manchester, UK. I build web applications, AI integrations and cloud solutions for businesses. Explore my work and discuss your project.';

export function pageMetadata(title: string, description: string, path: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: `${siteUrl}${path}`, type: 'website', siteName, locale: 'en_GB', images: [{ url: `${siteUrl}/opengraph-image`, width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title, description, images: [`${siteUrl}/opengraph-image`] },
  };
}

export function serializeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

export const personSchema = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': `${siteUrl}/#person`,
  name: siteName,
  url: siteUrl,
  image: `${siteUrl}/efosa_igbinehi.webp`,
  jobTitle: 'AI and Software Engineer',
  description: siteDescription,
  email: 'me@iefosa.me',
  homeLocation: { '@type': 'Place', name: 'Manchester, UK' },
  knowsAbout: ['Artificial intelligence', 'Web application development', 'Cloud computing', 'Software engineering'],
  sameAs: ['https://github.com/whizkidefos', 'https://www.linkedin.com/in/efosaigbinehi/'],
};
