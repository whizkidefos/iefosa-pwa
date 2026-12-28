import type { Metadata } from 'next';
import { BlogPost } from '@/components/sections/blog-post';
import Footer from '@/components/sections/footer';
import { getPostBySlug } from '@/lib/firebase/admin-services';
import { notFound } from 'next/navigation';
import { renderContent } from '@/lib/content';
import { pageMetadata, serializeJsonLd, siteName, siteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: 'Article not found', robots: { index: false, follow: false } };
  const metadata = pageMetadata(post.title, post.excerpt, `/blog/${post.slug}`);
  return {
    ...metadata,
    authors: [{ name: siteName, url: `${siteUrl}/about` }],
    openGraph: { ...metadata.openGraph, type: 'article', publishedTime: post.date, modifiedTime: post.updatedAt || post.date, tags: post.tags, images: [{ url: new URL(post.image, siteUrl).href, alt: post.title }] },
    twitter: { ...metadata.twitter, images: [new URL(post.image, siteUrl).href] },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) notFound();
  const post = await getPostBySlug(slug);
  if (!post) notFound();
  const url = `${siteUrl}/blog/${post.slug}`;
  const schema = [
    { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: post.title, description: post.excerpt, image: new URL(post.image, siteUrl).href, datePublished: post.date, dateModified: post.updatedAt || post.date, mainEntityOfPage: url, author: { '@type': 'Person', '@id': `${siteUrl}/#person`, name: siteName, url: `${siteUrl}/about` }, publisher: { '@type': 'Person', name: siteName, url: siteUrl } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl }, { '@type': 'ListItem', position: 2, name: 'Blog', item: `${siteUrl}/blog` }, { '@type': 'ListItem', position: 3, name: post.title, item: url }] },
  ];
  return (
    <main id="main-content" className="min-h-screen pt-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }} />
      <BlogPost post={{ ...post, content: renderContent(post.content, post.contentType) }} url={url} />
      <Footer />
    </main>
  );
}
