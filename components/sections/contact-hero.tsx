'use client';

import { motion } from 'framer-motion';

export function ContactHero() {
  return (
    <div className="relative flex h-full items-end">
      <div className="mx-auto w-full max-w-7xl px-4 pb-16 md:px-8">
        <motion.p
          className="eyebrow mb-5"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <span className="h-2 w-2 rounded-full bg-primary" />Contact
        </motion.p>
        <motion.h1
          className="display-1"
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          Let&apos;s talk<span className="text-primary">.</span>
        </motion.h1>
        <motion.p
          className="mt-6 max-w-2xl text-lg text-muted-foreground md:text-xl"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
        >
          A project, a contract, or just a hard technical problem — send the details and I&apos;ll come back with a plan.
        </motion.p>
      </div>
    </div>
  );
}
