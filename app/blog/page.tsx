import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BlogHero } from '@/components/sections/blog-hero';
import { BlogGrid } from '@/components/sections/blog-grid';
import { DecorativeScene } from '@/components/three/decorative-scene';
import Footer from '@/components/sections/footer';
import { getPublishedPosts } from '@/lib/firebase/admin-services';
import { pageMetadata } from '@/lib/seo';
import { parsePage } from '@/lib/pagination';

export const dynamic = 'force-dynamic';
type Props = { searchParams: Promise<{ page?: string | string[] }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const page = parsePage((await searchParams).page);
  return pageMetadata(`AI & Software Engineering Blog${page > 1 ? ` — Page ${page}` : ''}`, 'Practical articles from Efosa on AI, web development and cloud engineering. Ideas and implementation lessons for teams building software.', page > 1 ? `/blog?page=${page}` : '/blog');
}

export default async function BlogPage({ searchParams }: Props) {
  const page = parsePage((await searchParams).page);
  const posts = await getPublishedPosts();
  if (page > Math.max(1, Math.ceil(posts.length / 6))) notFound();
  return (
    <main id="main-content" className="min-h-screen">
      <section className="min-h-[40vh] relative overflow-hidden pt-32">
        <DecorativeScene variant="particles" />
        <BlogHero />
      </section>
      <BlogGrid posts={posts} page={page} />
      <Footer />
    </main>
  );
}
