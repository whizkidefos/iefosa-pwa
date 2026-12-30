"use client";

import { ExperienceCard } from '@/components/ui/experience-card';
import { Timeline } from '@/components/ui/timeline';

const experiences = [
  {
    title: 'CEO & Founder',
    company: 'Yohanorg Technologies, UK',
    period: '2026 - Present',
    description: 'Founded a technology company delivering AI, software and cloud engineering for growing businesses',
    technologies: ['Leadership', 'AI Strategy', 'Cloud Architecture'],
  },
  {
    title: 'Fractional CTO',
    company: 'Volkmann Express Inc, Maryland',
    period: '2024 - Present',
    description: 'Leading technology strategy, systems architecture and engineering delivery',
    technologies: ['Technical Leadership', 'Systems Architecture', 'AI Integration'],
  },
  {
    title: 'Senior AI Engineer',
    company: 'Freelance',
    period: '2022 - Present',
    description: 'Leading AI initiatives and developing cutting-edge ML solutions',
    technologies: ['PyTorch', 'TensorFlow', 'AWS', 'Docker'],
  },
  {
    title: 'Software Engineer',
    company: 'Electric Circus Digital',
    period: '2020 - 2022',
    description: 'Developed and deployed production-ready ML models and backend services',
    technologies: ['Python', 'PHP', 'WordPress', 'Laravel', 'Scikit-learn', 'Kubernetes', 'MLflow'],
  },
  {
    title: 'Software Engineer',
    company: 'Makkie Communications Labs, Vignola',
    period: '2018 - 2020',
    description: 'Full-stack development with focus on AI integration and API development',
    technologies: ['React', 'Node.js', 'Node', 'PostgreSQL', 'Redis', 'Django', 'Flask', 'Scikit-learn'],
  },
  {
    'title': 'Webmaster, Graphics and Web Designer',
    'company': 'Pagine Gialle | Yellow Pages',
    'period': '2015 - 2018',
    'description': 'Designed and developed websites and graphics for over 60 clients',
    'technologies': ['HTML', 'CSS', 'JavaScript', 'Bootstrap', 'jQuery', 'Photoshop', 'Illustrator', 'InDesign'],

  }
];

export default function Experience() {
  return (
    <section className="experience-section py-20 px-4 md:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-16 text-center">
          <p className="eyebrow mb-4 justify-center"><span className="h-2 w-2 rounded-full bg-primary" />Track record</p>
          <h2 className="display-2">Experience<span className="text-primary">.</span></h2>
        </div>
        <Timeline>
          {experiences.map((experience, index) => (
            <ExperienceCard key={index} {...experience} index={index} />
          ))}
        </Timeline>
      </div>
    </section>
  );
}