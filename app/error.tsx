'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main id="main-content" className="min-h-screen pt-32 px-4 text-center space-y-6"><h1 className="text-3xl font-bold">This page is temporarily unavailable</h1><p>Please try again, or email <a href="mailto:me@iefosa.me" className="underline">me@iefosa.me</a> to discuss your project.</p><Button onClick={reset}>Try again</Button><p><Link href="/contact" className="underline">Contact Efosa</Link></p></main>;
}
