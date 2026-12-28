import { getPublishedPosts } from '@/lib/firebase/admin-services';
import { siteName, siteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';
const xml = (value: string) => value.replace(/[<>&"']/g, (character) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[character]!);

export async function GET() {
  const posts = await getPublishedPosts();
  const items = posts.slice(0, 50).map((post) => `<item><title>${xml(post.title)}</title><link>${xml(`${siteUrl}/blog/${post.slug}`)}</link><guid isPermaLink="true">${xml(`${siteUrl}/blog/${post.slug}`)}</guid><description>${xml(post.excerpt)}</description><pubDate>${new Date(post.date).toUTCString()}</pubDate></item>`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${siteName} — Engineering Blog</title><link>${xml(`${siteUrl}/blog`)}</link><description>AI, software and cloud engineering articles by ${siteName}.</description><language>en-gb</language>${items}</channel></rss>`, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'no-cache' } });
}
