import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ProjectCard } from '@/components/ui/project-card';
import { SectionHeader } from '@/components/ui/section-header';
import { getAllProjects } from '@/lib/firebase/admin-services';

export default async function Projects() {
  const projects = (await getAllProjects()).filter((project) => project.featured).slice(0, 6);
  return (
    <section className="border-t border-border/70 px-4 py-24 md:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeader
            eyebrow="Selected work"
            title={<>Featured projects<span className="text-primary">.</span></>}
            className="mb-0"
          />
          <Link
            href="/projects"
            className="font-display group mb-1 inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:text-primary"
          >
            All work
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => <ProjectCard key={project.id} {...project} />)}
        </div>
        {!projects.length && (
          <p className="mt-12 text-center text-muted-foreground">
            Selected projects are being published. <Link href="/contact" className="text-primary underline">Get in touch</Link> to hear about recent work.
          </p>
        )}
      </div>
    </section>
  );
}
