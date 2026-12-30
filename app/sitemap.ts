import type { MetadataRoute } from 'next';
import { getAllProjects, getPublishedPosts } from '@/lib/firebase/admin-services';
import { siteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, projects] = await Promise.all([getPublishedPosts(), getAllProjects()]);
  const routes: MetadataRoute.Sitemap = ['', '/about', '/projects', '/blog', '/contact'].map((path) => ({ url: `${siteUrl}${path}` }));
  return [
    ...routes,
    ...posts.map((post) => ({ url: `${siteUrl}/blog/${post.slug}`, lastModified: post.updatedAt || post.date })),
    ...projects.filter((project) => project.slug).map((project) => ({ url: `${siteUrl}/projects/${project.slug}`, lastModified: project.updatedAt })),
  ];
}
