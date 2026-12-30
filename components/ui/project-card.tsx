'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { Project } from '@/lib/types';

export function ProjectCard({ title, description, image, tags, slug }: Project) {
  return (
    <Link href={`/projects/${slug}`} className="group block h-full">
      <motion.article
        className="card-hover flex h-full flex-col overflow-hidden rounded-xl border bg-card"
        whileHover={{ y: -5 }}
      >
        <div className="relative h-52 overflow-hidden">
          <Image
            src={image}
            alt={title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>

        <div className="flex flex-grow flex-col p-6">
          <h3 className="font-display mb-2 flex items-start justify-between gap-3 text-xl font-bold tracking-tight transition-colors group-hover:text-primary">
            {title}
            <ArrowUpRight className="mt-1 h-5 w-5 shrink-0 text-muted-foreground transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
          </h3>

          <p className="mb-4 flex-grow text-muted-foreground line-clamp-2">
            {description}
          </p>

          <div className="flex flex-wrap gap-2">
            {tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </motion.article>
    </Link>
  );
}
