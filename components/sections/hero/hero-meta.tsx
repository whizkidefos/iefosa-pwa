'use client';

import { motion } from 'framer-motion';
import { LiveClock } from '@/components/ui/live-clock';

export function HeroMeta() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mb-10 flex flex-wrap items-center justify-between gap-4"
    >
      <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-4 py-1.5 text-xs font-medium">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
        </span>
        Available for new projects
      </span>
      <LiveClock className="text-xs uppercase tracking-[0.2em] text-muted-foreground tabular-nums" />
    </motion.div>
  );
}
