import { HeroTitle } from './hero/hero-title';
import { HeroCTA } from './hero/hero-cta';
import { HeroStats } from './hero/hero-stats';

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <div className="relative z-10 container mx-auto px-4 py-20">
        <HeroTitle />
        <HeroCTA />
        <HeroStats />
      </div>
    </section>
  );
}
