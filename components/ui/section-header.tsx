import { cn } from '@/lib/utils';

export function SectionHeader({ eyebrow, title, description, align = 'left', className }: { eyebrow: string; title: React.ReactNode; description?: string; align?: 'left' | 'center'; className?: string }) {
  return (
    <div className={cn('mb-14', align === 'center' && 'text-center', className)}>
      <p className={cn('eyebrow mb-4', align === 'center' && 'justify-center')}>
        <span className="h-2 w-2 rounded-full bg-primary" />
        {eyebrow}
      </p>
      <h2 className="display-2">{title}</h2>
      {description && <p className={cn('mt-5 max-w-2xl text-lg text-muted-foreground', align === 'center' && 'mx-auto')}>{description}</p>}
    </div>
  );
}
