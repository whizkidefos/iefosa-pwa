"use client";

import { motion } from 'framer-motion';
import { JourneyItem } from '@/components/ui/journey-item';

const journeyData = [
  {
    year: "2026",
    title: "CEO & Founder",
    company: "Yohanorg Technologies, UK",
    description: "Founded a technology company delivering AI, software and cloud engineering for growing businesses"
  },
  {
    year: "2024",
    title: "Fractional CTO",
    company: "Volkmann Express Inc, Maryland",
    description: "Leading technology strategy and engineering as fractional CTO"
  },
  {
    year: "2022",
    title: "Software Engineer",
    company: "Zaizi",
    description: "Developed and deployed production-ready ML models and interactive user interfaces"
  },
  {
    year: "2020",
    title: "Senior Developer",
    company: "Electric Circus Digital",
    description: "Full-stack development with focus on AI integration"
  },
  {
    year: "2018",
    title: "Frontend Developer",
    company: "Makkie, Vignola",
    description: "Developed responsive websites and web applications"
  },
  {
    year: "2015",
    title: "Webmaster, Web Designer",
    company: "Pagine Gialle (Italiaonline), Bologna",
    description: "Managed and designed websites for local businesses"
  },
  {
    year: "2014",
    title: "Junior Developer, Intern",
    company: "Evolve Web Agency, Modena",
    description: "Started my career as a junior developer building web applications"
  }
];

export function Journey() {
  return (
    <section className="py-20 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-16 text-center">
          <p className="eyebrow mb-4 justify-center"><span className="h-2 w-2 rounded-full bg-primary" />Timeline</p>
          <motion.h2
            className="display-2"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            My journey<span className="text-primary">.</span>
          </motion.h2>
        </div>
        <div className="space-y-12">
          {journeyData.map((item, index) => (
            <JourneyItem key={item.year} {...item} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}