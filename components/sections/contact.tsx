import { ContactForm } from '@/components/sections/contact-form';
import { SectionHeader } from '@/components/ui/section-header';

export default function Contact() {
  return (
    <section id="contact" className="border-t border-border/70 px-4 py-24 md:px-8">
      <div className="mx-auto max-w-3xl">
        <SectionHeader
          eyebrow="Contact"
          title={<>Let&apos;s work together<span className="text-primary">.</span></>}
          description="Tell me about your project — scope, timeline and what success looks like. I reply within one working day."
        />
        <ContactForm />
      </div>
    </section>
  );
}
