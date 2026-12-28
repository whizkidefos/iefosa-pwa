import { config } from 'dotenv';
import { renderToString } from 'react-dom/server';
import { blogPosts } from '../lib/seed/blog-posts';
import { projects } from '../lib/seed/projects';
import { getAdminDb } from '../lib/firebase/admin';

config({ path: ['.env.local', '.env'] });

async function seed() {
  const adminDb = getAdminDb();
  const postsCol = adminDb.collection('posts');
  const projectsCol = adminDb.collection('projects');
  const [existingPosts, existingProjects] = await Promise.all([postsCol.select('slug').get(), projectsCol.select('title').get()]);
  const slugs = new Set(existingPosts.docs.map((doc) => doc.get('slug')));
  const titles = new Set(existingProjects.docs.map((doc) => doc.get('title')));
  const batch = adminDb.batch();
  const now = new Date().toISOString();
  let postCount = 0;
  let projectCount = 0;
  blogPosts.forEach((post) => {
    if (slugs.has(post.slug)) return;
    batch.create(postsCol.doc(post.slug), { ...post, content: renderToString(post.content), contentType: 'html', published: false, createdAt: now, updatedAt: now });
    postCount++;
  });
  projects.forEach((project, index) => {
    if (titles.has(project.title)) return;
    const id = project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    batch.create(projectsCol.doc(id), { ...project, order: index, featured: index < 3, createdAt: now, updatedAt: now });
    projectCount++;
  });
  if (postCount || projectCount) await batch.commit();
  console.log(`Added ${postCount} draft posts and ${projectCount} projects. Existing content was not overwritten.`);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
