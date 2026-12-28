import { BlogCard } from '@/components/ui/blog-card';
import { Pagination, PaginationContent, PaginationItem, PaginationLink } from '@/components/ui/pagination';
import type { Post } from '@/lib/types';

export function BlogGrid({ posts, page = 1 }: { posts: Post[]; page?: number }) {
  const totalPages = Math.ceil(posts.length / 6);
  return (
    <section className="py-20 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts.slice((page - 1) * 6, page * 6).map((post) => <BlogCard key={post.slug} {...post} />)}
        </div>
        {!posts.length && <p className="text-center text-muted-foreground">Articles are coming soon. Check back for practical engineering insights.</p>}
        {totalPages > 1 && (
          <Pagination className="mt-12"><PaginationContent className="flex-wrap">
            {Array.from({ length: totalPages }, (_, i) => <PaginationItem key={i}><PaginationLink href={i === 0 ? '/blog' : `/blog?page=${i + 1}`} isActive={page === i + 1} aria-label={`Page ${i + 1}`}>{i + 1}</PaginationLink></PaginationItem>)}
          </PaginationContent></Pagination>
        )}
      </div>
    </section>
  );
}
