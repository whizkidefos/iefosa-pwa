'use client';

import { motion } from 'framer-motion';

const stats = [
  { label: 'Years shipping', value: '10+' },
  { label: 'Projects delivered', value: '100+' },
  { label: 'Technologies', value: '30+' },
];

export function HeroStats() {
  return (
    <motion.dl
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.85 }}
      className="mt-14 grid grid-cols-3 divide-x divide-border border-y border-border"
    >
      {stats.map((stat) => (
        <div key={stat.label} className="flex flex-col px-4 py-5 first:pl-0 sm:px-6">
          <dt className="order-2 font-display text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-muted-foreground sm:text-xs">
            {stat.label}
          </dt>
          <dd className="order-1 font-display text-3xl font-extrabold text-primary sm:text-4xl">
            {stat.value}
          </dd>
        </div>
      ))}
    </motion.dl>
  );
}
