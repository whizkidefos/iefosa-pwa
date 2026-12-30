import { cn } from '@/lib/utils';

export function Marquee({ items, className }: { items: string[]; className?: string }) {
  const row = [...items, ...items];
  return (
    <div className={cn('marquee-mask overflow-hidden border-y border-border/70 py-3', className)} aria-hidden="true">
      <div className="animate-marquee flex w-max items-center gap-8 whitespace-nowrap">
        {row.map((item, index) => (
          <span key={index} className="font-display flex items-center gap-8 text-sm font-semibold uppercase tracking-[0.25em] text-muted-foreground">
            {item}
            <span className="text-primary">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
