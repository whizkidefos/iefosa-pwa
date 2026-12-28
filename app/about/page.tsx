import type { Metadata } from 'next';
import { TechStack } from '@/components/sections/tech-stack';
import { AboutHero } from '@/components/sections/about-hero';
import { Journey } from '@/components/sections/journey';
import { DecorativeScene } from '@/components/three/decorative-scene';
import Footer from '@/components/sections/footer';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata('About Efosa — AI & Software Engineer', 'Meet Efosa Igbinehi, a Manchester-based AI and software engineer. Explore my experience, technical skills and approach to building useful software.', '/about');

export default function AboutPage() {
  return (
    <main id="main-content" className="min-h-screen pt-16">
      <section className="min-h-[calc(100vh-4rem)] relative overflow-hidden">
        <DecorativeScene variant="molecule" />
        <AboutHero />
      </section>
      <TechStack />
      <Journey />
      <Footer />
    </main>
  );
}
