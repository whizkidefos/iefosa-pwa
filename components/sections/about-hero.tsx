'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';

export function AboutHero() {
  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] items-center py-20">
      <div className="z-10 mx-auto grid w-full max-w-7xl items-center gap-14 px-4 md:px-8 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <motion.p
            className="eyebrow mb-5"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="h-2 w-2 rounded-full bg-primary" />About
          </motion.p>
          <motion.h1
            className="display-1"
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            Engineer,<br />problem-solver<span className="text-primary">.</span>
          </motion.h1>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-8 max-w-xl space-y-5 text-lg text-muted-foreground"
          >
            <p>
              I&apos;m an AI engineer and full-stack developer with over a decade of
              experience — from agency websites in Bologna to machine-learning
              systems for UK businesses.
            </p>
            <p>
              Today I help companies ship AI-powered products and web applications
              that are fast, maintainable and built around measurable outcomes.
            </p>
          </motion.div>
        </div>
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-2xl border border-border"
        >
          <Image
            src="/efosa_igbinehi.webp"
            alt="Efosa Igbinehi"
            fill
            sizes="(max-width: 1024px) 90vw, 384px"
            priority
            className="object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 border-t border-border/70 bg-background/70 px-5 py-4 backdrop-blur-md">
            <p className="font-display text-sm font-bold uppercase tracking-[0.14em]">Efosa Igbinehi</p>
            <p className="text-xs text-muted-foreground">Manchester, UK — working worldwide</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
