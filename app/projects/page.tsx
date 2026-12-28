import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProjectsGrid } from '@/components/sections/projects-grid';
import { ProjectsHero } from '@/components/sections/projects-hero';
import { DecorativeScene } from '@/components/three/decorative-scene';
import Footer from '@/components/sections/footer';
import { getAllProjects } from '@/lib/firebase/admin-services';
import { pageMetadata } from '@/lib/seo';
import { parsePage } from '@/lib/pagination';

export const dynamic = 'force-dynamic';
type Props = { searchParams: Promise<{ page?: string | string[] }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const page = parsePage((await searchParams).page);
  return pageMetadata(`AI, Web & Cloud Development Portfolio${page > 1 ? ` — Page ${page}` : ''}`, 'Explore projects by Efosa Igbinehi across AI, web applications and cloud engineering. See the technologies and solutions behind my work.', page > 1 ? `/projects?page=${page}` : '/projects');
}

export default async function ProjectsPage({ searchParams }: Props) {
  const page = parsePage((await searchParams).page);
  const projects = await getAllProjects();
  if (page > Math.max(1, Math.ceil(projects.length / 6))) notFound();
  return (
    <main id="main-content" className="min-h-screen">
      <section className="min-h-[60vh] relative overflow-hidden pt-32">
        <DecorativeScene variant="cubes" />
        <ProjectsHero />
      </section>
      <ProjectsGrid projects={projects} page={page} />
      <Footer />
    </main>
  );
}
