import { cache } from 'react';
import { getAdminDb, hasAdminConfiguration } from './admin';
import { Post, Project } from '@/lib/types';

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
  return snap.docs.map((d) => ({ ...d.data(), id: d.id } as Project));
});
