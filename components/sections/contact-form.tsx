"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { contactSchema } from '@/lib/validation';
import { Turnstile } from '@/components/turnstile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

type FormData = z.infer<typeof contactSchema>;

export function ContactForm() {
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaKey, setCaptchaKey] = useState(0);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(contactSchema),
  });
  const requiresCaptcha = !!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  const onSubmit = async (data: FormData) => {
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, captchaToken, website: (document.getElementById('contact-website') as HTMLInputElement)?.value || '' }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Failed to send message');
      toast.success('Message sent successfully!');
      reset();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to send message. Please try again.');
    } finally {
      setCaptchaToken('');
      setCaptchaKey((key) => key + 1);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <Label htmlFor="contact-name">Name</Label>
        <Input id="contact-name" autoComplete="name" maxLength={100} {...register('name')} aria-invalid={!!errors.name} aria-describedby={errors.name ? 'contact-name-error' : undefined} />
        {errors.name && <p id="contact-name-error" role="alert" className="text-sm text-destructive mt-1">{errors.name.message}</p>}
      </div>
      <div>
        <Label htmlFor="contact-email">Email</Label>
        <Input id="contact-email" type="email" autoComplete="email" maxLength={254} {...register('email')} aria-invalid={!!errors.email} aria-describedby={errors.email ? 'contact-email-error' : undefined} />
        {errors.email && <p id="contact-email-error" role="alert" className="text-sm text-destructive mt-1">{errors.email.message}</p>}
      </div>
      <div>
        <Label htmlFor="contact-message">Tell me about your project</Label>
        <Textarea id="contact-message" maxLength={5000} {...register('message')} className="min-h-[150px]" aria-invalid={!!errors.message} aria-describedby={errors.message ? 'contact-message-error' : undefined} />
        {errors.message && <p id="contact-message-error" role="alert" className="text-sm text-destructive mt-1">{errors.message.message}</p>}
      </div>
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <Turnstile key={captchaKey} onToken={setCaptchaToken} />
      <p className="text-xs text-muted-foreground">Your details are used only to respond to your enquiry. Prefer email? <a href="mailto:me@iefosa.me" className="underline">me@iefosa.me</a></p>
      <Button type="submit" className="w-full" disabled={isSubmitting || (requiresCaptcha && !captchaToken)}>
        {isSubmitting ? 'Sending...' : 'Discuss Your Project'}
      </Button>
    </form>
  );
}
