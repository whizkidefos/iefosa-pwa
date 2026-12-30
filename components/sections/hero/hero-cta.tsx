'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, ArrowUpRight } from 'lucide-react';

export function HeroCTA() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.7 }}
      className="mt-10 flex flex-col gap-4 sm:flex-row"
    >
      <Button size="lg" asChild className="group font-display uppercase tracking-[0.12em]">
        <Link href="/contact">
          Start a project
          <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </Button>
      <Button size="lg" variant="outline" asChild className="group font-display uppercase tracking-[0.12em]">
        <Link href="/projects">
          See the work
          <ArrowUpRight className="ml-2 h-4 w-4 opacity-0 transition-all group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </Button>
    </motion.div>
  );
}
