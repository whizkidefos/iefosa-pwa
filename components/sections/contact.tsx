import { ContactForm } from '@/components/sections/contact-form';

export default function Contact() {
  return (
    <section id="contact" className="contact-section py-20 px-4 md:px-8 bg-muted/50">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">Let&apos;s Work Together</h2>
        <p className="text-muted-foreground text-center mb-12">Have a project in mind? Let&apos;s discuss how we can bring your ideas to life.</p>
        <ContactForm />
      </div>
    </section>
  );
}
