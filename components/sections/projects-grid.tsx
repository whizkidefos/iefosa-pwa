import { ProjectCard } from '@/components/ui/project-card';
import { Pagination, PaginationContent, PaginationItem, PaginationLink } from '@/components/ui/pagination';
import type { Project } from '@/lib/types';

export function ProjectsGrid({ projects, page = 1 }: { projects: Project[]; page?: number }) {
  const totalPages = Math.ceil(projects.length / 6);
  return (
    <section className="py-20 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 auto-rows-fr">
          {projects.slice((page - 1) * 6, page * 6).map((project) => <ProjectCard key={project.id} {...project} />)}
        </div>
        {!projects.length && <p className="text-center text-muted-foreground">The portfolio is being updated. <a href="/contact" className="underline">Get in touch</a> to discuss relevant experience.</p>}
        {totalPages > 1 && (
          <Pagination className="mt-12"><PaginationContent className="flex-wrap">
            {Array.from({ length: totalPages }, (_, i) => <PaginationItem key={i}><PaginationLink href={i === 0 ? '/projects' : `/projects?page=${i + 1}`} isActive={page === i + 1} aria-label={`Page ${i + 1}`}>{i + 1}</PaginationLink></PaginationItem>)}
          </PaginationContent></Pagination>
        )}
      </div>
    </section>
  );
}
