"use client";

import { motion } from 'framer-motion';
import { GradientText } from '@/components/ui/gradient-text';

export function HeroTitle() {
  return (
    <motion.div
      initial={false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="text-center"
    >
      <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 mt-8">
        AI &amp; Software Engineer<br /><GradientText>Efosa Igbinehi</GradientText>
      </h1>
      <p className="text-xl md:text-2xl text-muted-foreground">
        Freelance engineering from Manchester, UK — web applications, AI integrations and cloud solutions built around your business.
      </p>
    </motion.div>
  );
}