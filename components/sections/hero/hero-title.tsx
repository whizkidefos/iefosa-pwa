'use client';

import { motion } from 'framer-motion';

const lines = [
  { text: 'Software that', accent: false },
  { text: 'thinks, ships', accent: false },
  { text: '& wins work.', accent: true },
];

export function HeroTitle() {
  return (
    <div>
      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="eyebrow mb-6"
      >
        Efosa Igbinehi — AI &amp; Software Engineer
      </motion.p>
      <h1 className="display-1 max-w-5xl">
        {lines.map((line, index) => (
          <motion.span
            key={line.text}
            className="block"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 + index * 0.12, ease: [0.22, 1, 0.36, 1] }}
          >
            {line.accent ? <span className="text-primary">{line.text}</span> : line.text}
          </motion.span>
        ))}
      </h1>
      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.55 }}
        className="mt-8 max-w-2xl text-lg text-muted-foreground md:text-xl"
      >
        Freelance engineering from Manchester — web applications, AI integrations
        and cloud systems that turn ambitious ideas into revenue-ready products.
      </motion.p>
    </div>
  );
}
