'use client';

import { motion } from 'framer-motion';
import { skills } from './skills/skill-data';
import { SectionHeader } from '@/components/ui/section-header';

export default function Skills() {
  return (
    <section className="px-4 py-24">
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          eyebrow="Capabilities"
          title={<>What I do<span className="text-primary">.</span></>}
          description="AI, full-stack and cloud engineering — combined to ship products that solve real business problems."
        />
        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-2 lg:grid-cols-3">
          {skills.map((skill, index) => (
            <motion.div
              key={skill.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.06 }}
              viewport={{ once: true }}
              className="group flex flex-col bg-card p-8 transition-colors hover:bg-accent/50"
            >
              <div className="mb-6 flex items-center justify-between">
                <skill.icon className="h-6 w-6 text-primary" />
                <span className="font-display text-sm font-bold text-muted-foreground/60">{String(index + 1).padStart(2, '0')}</span>
              </div>
              <h3 className="font-display mb-3 text-xl font-bold tracking-tight">{skill.title}</h3>
              <p className="mb-6 flex-grow text-sm leading-relaxed text-muted-foreground">{skill.description}</p>
              <div className="flex flex-wrap gap-2">
                {skill.technologies.slice(0, 6).map((tech) => (
                  <span key={tech} className="rounded-full border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors group-hover:border-primary/40">
                    {tech}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
