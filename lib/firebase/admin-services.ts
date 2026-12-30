import { cache } from 'react';
import { getAdminDb, hasAdminConfiguration } from './admin';
import { Post, Project } from '@/lib/types';
import { slugify } from '@/lib/validation';

const withSlug = (project: Project): Project => ({ ...project, slug: project.slug || slugify(project.title) });

export const getPublishedPosts = cache(async (): Promise<Post[]> => {
  if (!hasAdminConfiguration() && process.env.NODE_ENV !== 'production') return [];
  const snap = await getAdminDb().collection('posts').where('published', '==', true).orderBy('date', 'desc').get();
  return snap.docs.map((d) => ({ ...d.data(), id: d.id } as Post));
});

export const getPostBySlug = cache(async (slug: string): Promise<Post | null> => {
  if (!hasAdminConfiguration() && process.env.NODE_ENV !== 'production') return null;
  const snap = await getAdminDb().collection('posts').where('slug', '==', slug).where('published', '==', true).limit(1).get();
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { ...d.data(), id: d.id } as Post;
});

export const getAllProjects = cache(async (): Promise<Project[]> => {
  if (!hasAdminConfiguration() && process.env.NODE_ENV !== 'production') return [];
  const snap = await getAdminDb().collection('projects').orderBy('order', 'asc').get();
  return snap.docs.map((d) => withSlug({ ...d.data(), id: d.id } as Project));
});

export const getProjectBySlug = cache(async (slug: string): Promise<Project | null> => {
  if (!hasAdminConfiguration() && process.env.NODE_ENV !== 'production') return null;
  const db = getAdminDb();
  const snap = await db.collection('projects').where('slug', '==', slug).limit(1).get();
  if (!snap.empty) {
    const d = snap.docs[0];
    return { ...d.data(), id: d.id } as Project;
  }
  // Legacy documents may predate the slug field — fall back to a derived match.
  const all = await db.collection('projects').get();
  const legacy = all.docs.find((d) => slugify(d.data().title || '') === slug);
  return legacy ? { ...legacy.data(), id: legacy.id, slug } as Project : null;
});
