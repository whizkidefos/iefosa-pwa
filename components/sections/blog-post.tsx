import Image from 'next/image';
import Link from 'next/link';
import { format } from 'date-fns';
import type { Post } from '@/lib/types';
import { SocialShare } from '@/components/blog/social-share';
import { ReactionButtons } from '@/components/blog/reaction-buttons';

export function BlogPost({ post, url }: { post: Post; url: string }) {
  return (
    <article className="max-w-4xl mx-auto px-4 py-20">
      <Link href="/blog" className="text-primary underline">Back to articles</Link>
      <div className="relative w-full h-[400px] rounded-xl overflow-hidden my-8">
        <Image src={post.image} alt={post.title} fill sizes="(max-width: 896px) 100vw, 896px" priority className="object-cover" />
      </div>
      <div className="space-y-4">
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <time dateTime={post.date}>{format(new Date(post.date), 'MMMM d, yyyy')}</time>
          <span>·</span><span>{post.readTime} min read</span>
          <Link href="/about">By Efosa Igbinehi</Link>
        </div>
        <h1 className="font-display text-4xl md:text-5xl font-extrabold tracking-tight">{post.title}</h1>
        <p className="text-lg text-muted-foreground">{post.excerpt}</p>
        <div className="flex gap-2 flex-wrap">{post.tags.map((tag) => <span key={tag} className="text-xs px-2 py-1 rounded-full border border-border text-muted-foreground">{tag}</span>)}</div>
      </div>
      <div className="mt-4"><ReactionButtons postId={post.slug} /></div>
      <div className="mt-8 mb-12"><SocialShare title={post.title} url={url} /></div>
      <div className="mt-12 prose prose-lg dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: post.content }} />
      <aside className="mt-12 rounded-xl border p-6"><h2 className="text-xl font-semibold">Need help applying this to your project?</h2><p className="mt-2">I build web applications, AI integrations and cloud solutions. <Link href="/contact" className="text-primary underline">Discuss your project</Link>.</p></aside>
    </article>
  );
}
