import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { SocialLinks } from '@/components/ui/social-links';
import { FooterNav } from '@/components/ui/footer-nav';
import { LogoMark } from '@/components/ui/logo';
import { LiveClock } from '@/components/ui/live-clock';

export default function Footer() {
  return (
    <footer className="border-t border-border/70 bg-background">
      <div className="mx-auto max-w-7xl px-4 py-16 md:px-8">
        <div className="mb-14 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow mb-4"><span className="h-2 w-2 rounded-full bg-primary" />Next step</p>
            <Link href="/contact" className="display-2 group block">
              Let&apos;s build<br />something<span className="text-primary">.</span>
              <ArrowUpRight className="ml-3 inline h-[0.55em] w-[0.55em] transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
            </Link>
          </div>
          <div className="text-sm text-muted-foreground">
            <p className="font-display font-semibold uppercase tracking-[0.18em] text-foreground">Efosa Igbinehi</p>
            <p>AI &amp; software engineer</p>
            <LiveClock className="tabular-nums" />
          </div>
        </div>

        <div className="flex flex-col gap-10 border-t border-border/70 pt-10 md:flex-row md:items-start md:justify-between">
          <div className="flex items-center gap-4">
            <LogoMark />
            <p className="max-w-xs text-sm text-muted-foreground">
              Web applications, AI integrations and cloud solutions for businesses that want to move faster.
            </p>
          </div>
          <FooterNav />
          <div>
            <h4 className="font-display mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">Connect</h4>
            <SocialLinks />
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-border/70 pt-8 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} Efosa Igbinehi. All rights reserved.</p>
          <p className="font-display font-semibold uppercase tracking-[0.2em] text-primary">Code n Jazz is poetry</p>
        </div>
      </div>
    </footer>
  );
}
