import { HeroTitle } from './hero/hero-title';
import { HeroCTA } from './hero/hero-cta';
import { HeroStats } from './hero/hero-stats';
import { HeroMeta } from './hero/hero-meta';
import { Marquee } from '@/components/ui/marquee';

const services = [
  'AI Integration',
  'Web Applications',
  'Cloud Architecture',
  'Automation',
  'API Engineering',
  'Technical Consulting',
];

export default function Hero() {
  return (
    <section className="relative flex min-h-screen flex-col justify-end overflow-hidden pt-16">
      <div className="container relative z-10 mx-auto px-4 pb-10 pt-24">
        <HeroMeta />
        <HeroTitle />
        <HeroCTA />
        <HeroStats />
      </div>
      <Marquee items={services} className="relative z-10" />
    </section>
  );
}
