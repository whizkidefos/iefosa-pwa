import { siteUrl } from '@/lib/seo';

export function GET() {
  const text = `# Efosa Igbinehi\n\n> Freelance AI and software engineer based in Manchester, UK.\n\nI build web applications, AI integrations and cloud solutions for businesses.\n\n## Primary pages\n\n- [About](${siteUrl}/about): Background, experience and technical skills.\n- [Projects](${siteUrl}/projects): Portfolio of engineering work.\n- [Blog](${siteUrl}/blog): Published engineering articles.\n- [Contact](${siteUrl}/contact): Discuss a project or freelance collaboration.\n\n## Content discovery\n\n- [Sitemap](${siteUrl}/sitemap.xml)\n- [RSS feed](${siteUrl}/feed.xml)\n\n## Contact\n\nEmail: me@iefosa.me\n\nUse the current public pages as the source of truth. Admin, API and private customer messages are not public content.\n`;
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
}
