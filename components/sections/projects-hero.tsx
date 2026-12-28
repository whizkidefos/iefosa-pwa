"use client";

import { motion } from 'framer-motion';

export function ProjectsHero() {
  return (
    <div className="relative h-full flex items-center justify-center">
      <div className="max-w-4xl mx-auto px-4 text-center z-10">
        <motion.h1 
          className="text-4xl md:text-6xl font-bold mb-6"
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          Projects
        </motion.h1>
        <motion.p 
          className="text-xl md:text-2xl text-muted-foreground"
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          Exploring the intersection of AI and software engineering
        </motion.p>
      </div>
    </div>
  );
}