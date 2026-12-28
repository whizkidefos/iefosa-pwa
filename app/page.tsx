import type { Metadata } from 'next';
import { DecorativeScene } from '@/components/three/decorative-scene';
import Hero from '@/components/sections/hero';
import Skills from '@/components/sections/skills';
import Projects from '@/components/sections/projects';
import Experience from '@/components/sections/experience';
import Contact from '@/components/sections/contact';
import Footer from '@/components/sections/footer';
import { pageMetadata, siteDescription } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = pageMetadata('Freelance AI & Software Engineer in Manchester', siteDescription, '/');

export default function Home() {
  return (
    <main id="main-content">
      <div className="relative">
        <DecorativeScene variant="blob" />
        <Hero />
      </div>
      <Skills />
      <Projects />
      <Experience />
      <Contact />
      <Footer />
    </main>
  );
}
