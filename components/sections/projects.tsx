import Link from 'next/link';
import { ProjectCard } from '@/components/ui/project-card';
import { getAllProjects } from '@/lib/firebase/admin-services';

export default async function Projects() {
  const projects = (await getAllProjects()).filter((project) => project.featured).slice(0, 3);
  return (
    <section className="projects-section py-20 px-4 md:px-8 bg-muted/50">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">Featured Projects</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project) => <ProjectCard key={project.id} {...project} />)}
        </div>
        {!projects.length && <p className="text-center text-muted-foreground">Project highlights are being updated.</p>}
        <div className="mt-8 text-center"><Link href="/projects" className="text-primary underline">Explore all projects</Link></div>
      </div>
    </section>
  );
}
