import Link from 'next/link';

export default function NotFound() {
  return <main id="main-content" className="min-h-screen pt-32 px-4 text-center space-y-6"><h1 className="text-3xl font-bold">Page not found</h1><p>The page may have moved or is no longer available.</p><p><Link href="/" className="underline">Return home</Link> · <Link href="/blog" className="underline">Read the blog</Link></p></main>;
}
