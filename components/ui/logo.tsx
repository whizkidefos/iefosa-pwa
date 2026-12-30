import { cn } from '@/lib/utils';

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('h-8 w-8', className)} aria-hidden="true">
      <rect width="32" height="32" rx="7" className="fill-foreground" />
      <path d="M8 23.5V8.5h12v3.4h-8v2.9h6.6v3.3H12v2h8.2v3.4H8Z" className="fill-background" />
      <path d="M22 5.5h2.6L14.4 27h-2.6L22 5.5Z" className="fill-primary" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark />
      <span className="font-display text-lg font-extrabold uppercase tracking-tight">
        Efosa<span className="text-primary">/</span>
      </span>
    </span>
  );
}
