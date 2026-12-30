import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, Code2 } from 'lucide-react';
import Footer from '@/components/sections/footer';
import { getProjectBySlug, getAllProjects } from '@/lib/firebase/admin-services';
import { renderContent } from '@/lib/content';
import { pageMetadata, serializeJsonLd, siteName, siteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: 'Project not found', robots: { index: false, follow: false } };
  const metadata = pageMetadata(`${project.title} — Project`, project.description, `/projects/${project.slug}`);
  return {
    ...metadata,
    openGraph: { ...metadata.openGraph, images: [{ url: new URL(project.image, siteUrl).href, alt: project.title }] },
    twitter: { ...metadata.twitter, images: [new URL(project.image, siteUrl).href] },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) notFound();
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const others = (await getAllProjects()).filter((item) => item.slug !== project.slug).slice(0, 3);
  const url = `${siteUrl}/projects/${project.slug}`;
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    description: project.description,
    image: new URL(project.image, siteUrl).href,
    url,
    keywords: project.tags.join(', '),
    creator: { '@type': 'Person', '@id': `${siteUrl}/#person`, name: siteName },
    ...(project.link ? { sameAs: project.link } : {}),
  };

  return (
    <main id="main-content" className="min-h-screen pt-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }} />
      <article className="mx-auto max-w-6xl px-4 py-16 md:px-8">
        <Link href="/projects" className="font-display inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-primary">
          <ArrowLeft className="h-4 w-4" /> All work
        </Link>

        <header className="mt-10 flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="eyebrow mb-5">
              <span className="h-2 w-2 rounded-full bg-primary" />
              {project.year ? `Case study · ${project.year}` : 'Case study'}
            </p>
            <h1 className="display-2">{project.title}</h1>
            <p className="mt-6 max-w-2xl text-lg text-muted-foreground md:text-xl">{project.description}</p>
          </div>
          <div className="flex shrink-0 gap-3">
            {project.link && (
              <a
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
                className="font-display inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold uppercase tracking-[0.12em] text-primary-foreground transition-transform hover:scale-[1.03]"
              >
                Visit site <ArrowUpRight className="h-4 w-4" />
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-display inline-flex items-center gap-2 rounded-full border border-border px-6 py-3 text-sm font-bold uppercase tracking-[0.12em] transition-colors hover:border-primary hover:text-primary"
              >
                <Code2 className="h-4 w-4" /> Code
              </a>
            )}
          </div>
        </header>

        <div className="relative mt-12 aspect-[16/9] overflow-hidden rounded-2xl border border-border">
          <Image
            src={project.image}
            alt={project.title}
            fill
            sizes="(max-width: 1152px) 100vw, 1152px"
            priority
            className="object-cover"
          />
        </div>

        <div className="mt-14 grid gap-12 lg:grid-cols-[1fr_280px]">
          <div>
            {project.details ? (
              <div
                className="prose prose-lg dark:prose-invert max-w-none"
                dangerouslySetInnerHTML={{ __html: renderContent(project.details, project.contentType || 'markdown') }}
              />
            ) : (
              <p className="text-lg leading-relaxed text-muted-foreground">{project.description}</p>
            )}
          </div>
          <aside className="space-y-8">
            <div>
              <h2 className="font-display mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">Tech stack</h2>
              <ul className="flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <li key={tag} className="rounded-full border border-border px-3 py-1.5 text-xs font-medium">
                    {tag}
                  </li>
                ))}
              </ul>
            </div>
            {project.year && (
              <div>
                <h2 className="font-display mb-2 text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">Year</h2>
                <p className="font-display text-2xl font-bold">{project.year}</p>
              </div>
            )}
          </aside>
        </div>

        {others.length > 0 && (
          <section className="mt-24 border-t border-border pt-14">
            <h2 className="display-3 mb-10">More work</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((item) => (
                <Link key={item.id} href={`/projects/${item.slug}`} className="group">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border">
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      sizes="(max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <p className="font-display mt-4 text-sm font-bold uppercase tracking-[0.1em] transition-colors group-hover:text-primary">
                    {item.title}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
      <Footer />
    </main>
  );
}
