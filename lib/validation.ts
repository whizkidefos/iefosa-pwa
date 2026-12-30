import { z } from 'zod';

export const imageSchema = z.string().trim().max(2048).refine((value) => {
  if (/^\/(?!\/)[^\s\\]*$/.test(value)) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password && ['images.unsplash.com', 'firebasestorage.googleapis.com', 'storage.googleapis.com'].includes(url.hostname);
  } catch {
    return false;
  }
}, 'Use a local image, Unsplash URL, or Firebase Storage upload');

const tagsSchema = z.array(z.string().trim().min(1).max(50)).max(20);
const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => {
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}, 'Enter a valid date');

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  message: z.string().trim().min(10).max(5000),
});

export const contactRequestSchema = contactSchema.extend({
  website: z.string().max(200).optional(),
  captchaToken: z.string().max(2048).optional(),
});

export const postSchema = z.object({
  slug: z.string().trim().min(1).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase words separated by hyphens'),
  title: z.string().trim().min(3).max(160),
  excerpt: z.string().trim().min(10).max(320),
  content: z.string().trim().min(1).max(200000),
  contentType: z.enum(['html', 'markdown']).default('html'),
  date: dateSchema,
  image: imageSchema,
  readTime: z.number().int().min(1).max(180),
  tags: tagsSchema,
  published: z.boolean().default(false),
});

const slugSchema = z.string().trim().min(1).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase words separated by hyphens');
const optionalUrl = z.union([z.literal(''), z.url({ protocol: /^https?$/ }).max(2048)]).default('');

export function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 120);
}

export const projectSchema = z.object({
  slug: z.union([z.literal(''), slugSchema]).optional(),
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().min(10).max(2000),
  details: z.string().trim().max(50000).optional(),
  contentType: z.enum(['html', 'markdown']).default('markdown'),
  image: imageSchema,
  tags: tagsSchema,
  link: optionalUrl,
  githubUrl: optionalUrl,
  year: z.string().trim().max(10).optional(),
  order: z.number().int().min(0).max(100000).default(0),
  featured: z.boolean().default(false),
}).transform((project) => ({ ...project, slug: project.slug || slugify(project.title) }));
